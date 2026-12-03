/* ================= 1. СОХРАНЕНИЕ ПРОГРЕССА В LOCALSTORAGE ================= */
const SAVE_KEY = "chlmz_tractor_factory_save_v7";

/* Пересчёт меток времени performance.now() при повторном открытии страницы или APK */
function rebaseTimestamp(ts, oldNow, newNow) {
  if (!ts || typeof ts !== "number") return 0;
  const remaining = Math.max(0, ts - oldNow);
  return newNow + remaining;
}

function saveGame() {
  try {
    const data = {
      money,
      activeWorkshopId,
      nextTractorId,
      lines,
      retrofitShop,
      warehouseTractors,
      warehouseParts,
      warehouseAttachments,
      playerProfile,
      stats,
      achievementsState,
      contractsState,
      incomeState,
      tutorialState,
      factoryEventState,
      soundEnabled,
      savedPerfNow: performance.now(),
      savedAt: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {}
}

/* ================= 2. ЗАГРУЗКА ПРОГРЕССА И НОРМАЛИЗАЦИЯ СОСТОЯНИЯ ================= */
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || !data.lines) return false;

    const oldNow = typeof data.savedPerfNow === "number" ? data.savedPerfNow : 0;
    const newNow = performance.now();

    if (typeof data.money === "number") money = data.money;
    if (typeof data.activeWorkshopId === "string") activeWorkshopId = data.activeWorkshopId;
    if (typeof data.nextTractorId === "number") nextTractorId = data.nextTractorId;

    // Восстановление всех 4 сборочных линий с пересчётом таймеров
    WORKSHOPS_CONFIG.forEach((ws, idx) => {
      const baseLine = makeLine(ws.id, ws.modelId, idx === 0);
      const savedLine = data.lines[ws.id];
      if (savedLine) {
        const line = Object.assign(baseLine, savedLine);
        line.inventory = Object.assign(baseLine.inventory, savedLine.inventory || {});
        line.equipment = Object.assign(baseLine.equipment, savedLine.equipment || {});
        line.masterState = Object.assign(baseLine.masterState, savedLine.masterState || {});
        line.foremanState = Object.assign(baseLine.foremanState, savedLine.foremanState || {});

        if (line.post0 && line.post0.state === "working") {
          const rem = Math.max(0, (line.post0.endsAt || 0) - oldNow);
          const total = Math.max(1000, (line.post0.endsAt || 0) - (line.post0.startedAt || 0));
          line.post0.endsAt = newNow + rem;
          line.post0.startedAt = line.post0.endsAt - total;
        }

        if (Array.isArray(line.trolleys)) {
          line.trolleys.forEach(t => {
            if (t.state === "delivering" || t.state === "returning") {
              const rem = Math.max(0, (t.endsAt || 0) - oldNow);
              const total = Math.max(1000, (t.endsAt || 0) - (t.startedAt || 0));
              t.endsAt = newNow + rem;
              t.startedAt = t.endsAt - total;
            }
          });
        }

        if (Array.isArray(line.activeTractors)) {
          line.activeTractors.forEach(tr => {
            if (tr.endsAt) {
              const rem = Math.max(0, tr.endsAt - oldNow);
              const total = Math.max(1000, tr.endsAt - (tr.startedAt || 0));
              tr.endsAt = newNow + rem;
              tr.startedAt = tr.endsAt - total;
            }
            if (tr.inspection && tr.inspection.phaseStartedAt) {
              const elapsed = Math.max(0, oldNow - tr.inspection.phaseStartedAt);
              tr.inspection.phaseStartedAt = newNow - elapsed;
            }
          });
        }

        if (Array.isArray(line.workerLogistics)) {
          line.workerLogistics = line.workerLogistics.map(act => {
            if (!act) return null;
            const rem = Math.max(0, (act.endsAt || 0) - oldNow);
            return Object.assign({}, act, { startedAt: newNow, endsAt: newNow + rem });
          });
        }

        lines[ws.id] = line;
      } else {
        lines[ws.id] = baseLine;
      }
    });
    // Восстановление Цеха дооснащения
    const baseRetrofit = makeRetrofitShop();
    if (data.retrofitShop) {
      retrofitShop = Object.assign(baseRetrofit, data.retrofitShop);
      retrofitShop.inventory = Object.assign(baseRetrofit.inventory, data.retrofitShop.inventory || {});
      if (Array.isArray(data.retrofitShop.bays)) {
        retrofitShop.bays = baseRetrofit.bays.map((b, i) => {
          const bay = Object.assign(b, data.retrofitShop.bays[i] || {});
          if (bay.status === "working" && bay.endsAt) {
            const rem = Math.max(0, bay.endsAt - oldNow);
            const total = Math.max(1000, bay.endsAt - (bay.startedAt || 0));
            bay.endsAt = newNow + rem;
            bay.startedAt = bay.endsAt - total;
          }
          return bay;
        });
      }
    } else {
      retrofitShop = baseRetrofit;
    }

    if (Array.isArray(data.warehouseTractors)) warehouseTractors = data.warehouseTractors;
    if (data.warehouseParts) Object.assign(warehouseParts, data.warehouseParts);
    if (data.warehouseAttachments) Object.assign(warehouseAttachments, data.warehouseAttachments);
    if (data.playerProfile) Object.assign(playerProfile, data.playerProfile);
    if (data.stats) Object.assign(stats, data.stats);
    if (data.achievementsState) Object.assign(achievementsState, data.achievementsState);

    if (data.contractsState) {
      Object.assign(contractsState, data.contractsState);
      if (contractsState.lastRefreshAt) {
        contractsState.lastRefreshAt = rebaseTimestamp(contractsState.lastRefreshAt, oldNow, newNow);
      }
      ["active", "available"].forEach(listKey => {
        if (Array.isArray(contractsState[listKey])) {
          contractsState[listKey].forEach(c => {
            if (c.expiresAt) c.expiresAt = rebaseTimestamp(c.expiresAt, oldNow, newNow);
          });
        }
      });
    }

    if (data.incomeState) {
      incomeState = Object.assign(incomeState, data.incomeState);
      incomeState.nextExcursionAt = rebaseTimestamp(data.incomeState.nextExcursionAt, oldNow, newNow);
      incomeState.nextServiceAt = rebaseTimestamp(data.incomeState.nextServiceAt, oldNow, newNow);
      if (data.incomeState.excursion) {
        const exc = Object.assign({ active: false, phase: "walkIn", x: 40, pauseUntil: 0, earnedTotal: 0 }, data.incomeState.excursion);
        if (exc.pauseUntil) exc.pauseUntil = rebaseTimestamp(exc.pauseUntil, oldNow, newNow);
        incomeState.excursion = exc;
      }
    }

    if (data.tutorialState) Object.assign(tutorialState, data.tutorialState);
    if (data.factoryEventState) {
      factoryEventState = Object.assign(factoryEventState, data.factoryEventState);
      factoryEventState.nextEventAt = rebaseTimestamp(data.factoryEventState.nextEventAt, oldNow, newNow);
      factoryEventState.discountEndsAt = rebaseTimestamp(data.factoryEventState.discountEndsAt, oldNow, newNow);
    }
    if (typeof data.soundEnabled === "boolean") soundEnabled = data.soundEnabled;

    if (activeWorkshopId !== "retrofit" && !lines[activeWorkshopId]?.unlocked) {
      activeWorkshopId = "line-1";
    }
    if (activeWorkshopId === "retrofit" && !retrofitShop?.unlocked) {
      activeWorkshopId = "line-1";
    }

    return true;
  } catch {
    return false;
  }
}
