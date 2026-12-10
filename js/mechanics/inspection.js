/* ================= 1. РАСЧЁТ ШАНСА БРАКА И ПОИСК ТРАКТОРА НА ОТК ================= */
function getPostDefectChance(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  const baseChance = w && w.hired ? (RANK_CONFIG[w.rank]?.defectChance ?? 0.24) : 0.28;
  const wearPenalty = typeof getWearDefectPenalty === "function" ? getWearDefectPenalty(lineId) : 0;
  return Math.min(0.85, baseChance + wearPenalty);
}

function getInspectingTractor(lineId = activeWorkshopId) {
  return (
    getDepartingTractors(lineId).find(
      t => t.inspection && t.inspection.phase !== "complete"
    ) || null
  );
}

function hasPendingOtkDefect(lineId = activeWorkshopId) {
  const tr = getInspectingTractor(lineId);
  const inspection = tr && tr.inspection;
  return Boolean(inspection && inspection.phase === "waiting" && inspection.defects.length > inspection.index);
}

function isWorkerAtRepair(postIndex, lineId = activeWorkshopId) {
  const tr = getInspectingTractor(lineId);
  const inspection = tr && tr.inspection;
  if (!inspection || inspection.workerPost !== postIndex) return false;

  return (
    inspection.phase === "walkingToTractor" ||
    inspection.phase === "repairing" ||
    inspection.phase === "walkingBack"
  );
}

function currentInspectionDefect(inspection, lineId = activeWorkshopId) {
  if (!inspection || !Array.isArray(inspection.defects)) return null;
  const postIndex = inspection.defects[inspection.index];
  if (!Number.isInteger(postIndex)) return null;

  const needs = getPostNeeds(postIndex, lineId);
  const partId = Object.keys(needs)[0] || "cabFrame";

  return {
    postIndex,
    name: INSPECTION_DEFECT_NAMES[postIndex] || "Дефект сборки",
    part: partId
  };
}

/* ================= 2. РУЧНОЙ ЗАПУСК РЕМОНТА ПО КНОПКЕ ================= */
function canStartInspectionRepair(lineId = activeWorkshopId) {
  const tr = getInspectingTractor(lineId);
  const inspection = tr && tr.inspection;
  if (!inspection || inspection.phase !== "waiting") return false;

  const defect = currentInspectionDefect(inspection, lineId);
  if (!defect) return false;

  const line = getLine(lineId);
  const hasRepairPart = (line.inventory[defect.part] || 0) >= 1;
  const workerBusy = isWorkerBusy(defect.postIndex, lineId);

  return hasRepairPart && !workerBusy;
}
function startInspectionRepair(lineId = activeWorkshopId) {
  if (!canStartInspectionRepair(lineId)) return;

  const line = getLine(lineId);
  const tr = getInspectingTractor(lineId);
  const inspection = tr.inspection;
  const defect = currentInspectionDefect(inspection, lineId);
  const now = performance.now();

  line.inventory[defect.part] -= 1;

  inspection.workerPost = defect.postIndex;
  inspection.phase = "walkingToTractor";
  inspection.phaseStartedAt = now;
  inspection.pauseUpdatedAt = now;

  if (typeof playFactorySound === "function") playFactorySound("wrench");
  if (lineId === activeWorkshopId) {
    showMessage(`Пост ${defect.postIndex + 1}: слесарь идёт устранять «${defect.name}».`);
    render();
  }
}

function inspectionStatusText(lineId = activeWorkshopId) {
  const tr = getInspectingTractor(lineId);
  const inspection = tr && tr.inspection;
  if (!inspection || inspection.phase === "complete") return "";

  if (inspection.phase === "inspecting") return `ОТК проверяет трактор #${tr.id}`;
  const defect = currentInspectionDefect(inspection, lineId);
  if (!defect) return "Проверка завершена";

  const postNumber = defect.postIndex + 1;
  const line = getLine(lineId);

  if (inspection.phase === "waiting") {
    if ((line.inventory[defect.part] || 0) < 1) return `Пост ${postNumber}: нужна деталь ${partsCatalog[defect.part]?.name || defect.part}`;
    if (isWorkerBusy(defect.postIndex, lineId)) return `Пост ${postNumber}: слесарь занят`;
    return `Пост ${postNumber}: готово к ремонту (откройте ОТК)`;
  }
  if (inspection.phase === "walkingToTractor") return `Пост ${postNumber}: рабочий идёт к трактору`;
  if (inspection.phase === "repairing") return `Ремонт: ${defect.name}`;
  if (inspection.phase === "walkingBack") return `Пост ${postNumber}: рабочий возвращается`;
  return "";
}

/* ================= 3. ОБНОВЛЕНИЕ ЭТАПОВ ПРОВЕРКИ И РЕМОНТА В ЦИКЛЕ ================= */
function updateFinalInspection(tr, now, lineId = activeWorkshopId) {
  const boundary = FINAL_DRIVE_DOWN + FINAL_TEST;
  const routeElapsed = now - tr.startedAt;

  // Если ОТК полностью завершена, трактор свободно движется в покрасочную камеру
  if (tr.inspection?.phase === "complete") {
    return { holding: false, changed: false };
  }

  // Пока трактор спускается с эстакады и заезжает на стенд — ОТК ещё не началась
  if (!tr.inspection && routeElapsed < boundary) {
    return { holding: false, changed: false };
  }

  const line = getLine(lineId);
  let changed = false;

  // Запуск проверки ОТК: на первом тракторе в обучении гарантированно выявляем поломку 3-го поста
  if (!tr.inspection) {
    const defects = [];
    if (tutorialState && !tutorialState.completed && !tutorialState.skipped && !tutorialState.defectTriggered) {
      tutorialState.defectTriggered = true;
      defects.push(2);
    } else {
      definitions.forEach((_, postIndex) => {
        const chance = getPostDefectChance(postIndex, lineId);
        if (Math.random() < chance) defects.push(postIndex);
      });
    }
    if (defects.length > 0) {
      tr.hadDefects = true;
    }

    tr.inspection = {
      phase: "inspecting",
      phaseStartedAt: now,
      defects,
      index: 0,
      workerPost: null,
      pauseUpdatedAt: now
    };

    stats.otkChecks = (stats.otkChecks || 0) + 1;
    if (lineId === activeWorkshopId) showMessage(`Сотрудница ОТК проверяет трактор #${tr.id}.`);
    changed = true;
  }

  const inspection = tr.inspection;

  // Пока рабочий на ремонте, таймер его поста стоит на паузе
  if (Number.isInteger(inspection.workerPost) && isWorkerAtRepair(inspection.workerPost, lineId)) {
    const previous = Number.isFinite(inspection.pauseUpdatedAt) ? inspection.pauseUpdatedAt : now;
    const delta = Math.max(0, now - previous);

    if (inspection.workerPost === 0 && line.post0.state === "working") {
      line.post0.startedAt += delta;
      line.post0.endsAt += delta;
    } else {
      const busyTr = getTractorAtPost(inspection.workerPost, lineId);
      if (busyTr && busyTr.status === "working") {
        busyTr.startedAt += delta;
        busyTr.endsAt += delta;
      }
    }
    inspection.pauseUpdatedAt = now;
  }

    // Завершение осмотра ОТК
  const inspDur = typeof getModelInspectionDuration === "function" ? getModelInspectionDuration() : INSPECTION_DURATION;
  if (inspection.phase === "inspecting" && now - inspection.phaseStartedAt >= inspDur) {
    inspection.phase = "waiting";

    inspection.phaseStartedAt = now;
    changed = true;

    if (inspection.defects.length === 0) {
      stats.otkClean = (stats.otkClean || 0) + 1;
      if (typeof checkAchievements === "function") checkAchievements();
      if (lineId === activeWorkshopId) showMessage(`ОТК завершила проверку трактора #${tr.id}: неисправностей нет.`);
    } else {
      stats.defectsFound = (stats.defectsFound || 0) + inspection.defects.length;
      if (typeof playFactorySound === "function") playFactorySound("alert");
      if (lineId === activeWorkshopId) showMessage(`⚠️ ОТК обнаружила неисправности (${inspection.defects.length}). Откройте платформу!`);
    }
  }

  // Если все дефекты устранены, переводим фазу в complete
  if (inspection.phase === "waiting" && !currentInspectionDefect(inspection, lineId)) {
    inspection.phase = "complete";
    changed = true;
  }

  const walkDuration = Number.isInteger(inspection.workerPost)
    ? workerWalkDuration(inspection.workerPost, lineId)
    : REPAIR_WALK_DURATION;

  if (inspection.phase === "walkingToTractor" && now - inspection.phaseStartedAt >= walkDuration) {
    inspection.phase = "repairing";
    inspection.phaseStartedAt = now;
    if (lineId === activeWorkshopId) showMessage("Рабочий устраняет неисправность.");
    changed = true;
  }

  if (inspection.phase === "repairing" && now - inspection.phaseStartedAt >= REPAIR_DURATION) {
    inspection.phase = "walkingBack";
    inspection.phaseStartedAt = now;
    stats.repairsDone = (stats.repairsDone || 0) + 1;
    if (lineId === activeWorkshopId) showMessage("Неисправность устранена. Рабочий возвращается.");
    changed = true;
  }

  if (inspection.phase === "walkingBack" && now - inspection.phaseStartedAt >= walkDuration) {
    inspection.workerPost = null;
    inspection.index += 1;
    inspection.phase = "waiting";
    inspection.phaseStartedAt = now;
    inspection.pauseUpdatedAt = now;
    if (!currentInspectionDefect(inspection, lineId)) {
      inspection.phase = "complete";
    }
    changed = true;
  }

  // Сдвигаем таймер маршрута ровно на длительность стоянки на ОТК, чтобы трактор плавно поехал в малярку
  if (inspection.phase === "complete") {
    const holdDuration = Math.max(0, now - (tr.startedAt + boundary));
    tr.startedAt += holdDuration;
    tr.endsAt += holdDuration;

    if (lineId === activeWorkshopId) showMessage(`Трактор #${tr.id} прошёл ОТК и едет в малярную камеру.`);
    return { holding: false, changed: true };
  }

  // Удерживаем трактор строго на платформе ОТК до окончания проверки/ремонта
  return { holding: true, changed };
}
