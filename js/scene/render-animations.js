/* ================= 1. ВСПОМОГАТЕЛЬНАЯ АНИМАЦИЯ ВЫХЛОПА, КОЛЁС И ЗВУКОВ ================= */
const soundCooldowns = {};
function triggerThrottledSound(type, now, cooldownMs) {
  if ((soundCooldowns[type] || 0) > now) return;
  soundCooldowns[type] = now + cooldownMs;
  if (typeof playFactorySound === "function") playFactorySound(type);
}

function animateTractorEngineAndWheels(trGroup, now, engineRunning, wheelAngleDeg = 0) {
  if (!trGroup) return;

  const exhaust = trGroup.querySelector(".tractor-exhaust");
  if (exhaust) {
    if (engineRunning) {
      exhaust.setAttribute("visibility", "visible");
      const puffs = exhaust.querySelectorAll(".exhaust-puff");
      puffs.forEach((puff, idx) => {
        const cycle = ((now / 650) + idx * 0.33) % 1;
        const px = -cycle * 18 - idx * 2;
        const py = -4 - cycle * 24;
        const scale = 0.7 + cycle * 0.9;
        const op = Math.max(0, (1 - cycle) * 0.72);
        puff.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${scale.toFixed(2)})`);
        puff.setAttribute("opacity", op.toFixed(2));
      });
    } else {
      exhaust.setAttribute("visibility", "hidden");
    }
  }

  const rearWheel = trGroup.querySelector(".tractor-rear-wheel");
  const frontWheel = trGroup.querySelector(".tractor-front-wheel");
  if (rearWheel) {
    const cx = rearWheel.querySelector("circle")?.getAttribute("cx") || "13";
    const cy = rearWheel.querySelector("circle")?.getAttribute("cy") || "58";
    rearWheel.setAttribute("transform", `rotate(${wheelAngleDeg.toFixed(1)} ${cx} ${cy})`);
  }
  if (frontWheel) {
    const cx = frontWheel.querySelector("circle")?.getAttribute("cx") || "101";
    const cy = frontWheel.querySelector("circle")?.getAttribute("cy") || "63";
    frontWheel.setAttribute("transform", `rotate(${(wheelAngleDeg * 1.35).toFixed(1)} ${cx} ${cy})`);
  }
}

/* ================= 2. ОБНОВЛЕНИЕ ТАЙМЕРОВ И ПЛАВНОЙ ХОДЬБЫ ПО ЦЕХУ ================= */
function updateTimers(now = performance.now()) {
  const ox = SHOP_OFFSET_X;
  const rx = SHOP_OFFSET_X + AFTER_LINE_SHIFT;

  // 1. Индикатор доставки фуры в верхнем HUD
  const hudPill = document.getElementById("deliveryHudPill");
  const hudTimer = document.getElementById("deliveryHudTimer");
  if (hudPill && hudTimer) {
    if (activeDelivery) {
      hudPill.hidden = false;
      hudTimer.textContent = formatTime(Math.max(0, activeDelivery.endsAt - now));
    } else if (truckState.phase === "entering" || truckState.phase === "parked") {
      hudPill.hidden = false;
      hudTimer.textContent = "разгрузка...";
    } else {
      hudPill.hidden = true;
    }
  }

  // 2. Режим Цеха дооснащения
  if (activeWorkshopId === "retrofit") {
    if (retrofitShop && Array.isArray(retrofitShop.bays)) {
      retrofitShop.bays.forEach((bay, idx) => {
        const timerEl = document.getElementById(`bay-timer-${idx}`);
        const statusEl = document.getElementById(`bay-status-${idx}`);
        const hookLine = document.getElementById(`retrofit-hook-line-${idx}`);
        const hookGrab = document.getElementById(`retrofit-hook-grab-${idx}`);
        const sparkEl = document.getElementById(`retrofit-spark-${idx}`);

        if (bay.status === "working") {
          const rem = Math.max(0, bay.endsAt - now);
          if (timerEl) timerEl.textContent = `Монтаж: ${formatTime(rem)}`;
          if (statusEl) statusEl.textContent = `Идёт монтаж: осталось ${formatTime(rem)}`;

          const hookY = 152 + Math.sin(now / 320) * 14;
          if (hookLine) hookLine.setAttribute("y2", hookY.toFixed(1));
          if (hookGrab) hookGrab.setAttribute("transform", `translate(0 ${(hookY - 146).toFixed(1)})`);
          if (sparkEl) {
            const showSpark = Math.floor(now / 110) % 4 === 0;
            sparkEl.setAttribute("visibility", showSpark ? "visible" : "hidden");
            if (showSpark) triggerThrottledSound("weld", now, 1600);
          }
        } else {
          if (timerEl) timerEl.textContent = "";
          if (statusEl) statusEl.textContent = "";
          if (hookLine) hookLine.setAttribute("y2", "146");
          if (hookGrab) hookGrab.setAttribute("transform", "translate(0 0)");
          if (sparkEl) sparkEl.setAttribute("visibility", "hidden");
        }
      });
    }
    return;
  }
  const line = getLine();

  // 3. Таймеры, статусы, сварка и звуки работы на 5 сборочных постах
  for (let i = 0; i < definitions.length; i++) {
    const info = workInfo(i, now, line.id);
    const timer = document.getElementById(`timer-${i}`);
    const status = document.getElementById(`status-${i}`);
    const text = info ? `${info.label}: ${formatTime(info.time)}` : "";
    if (timer) timer.textContent = text;
    if (status) status.textContent = text;

    const sparkEl = document.getElementById(`welding-spark-${i}`);
    const isAssemblyPhase = info && info.label === "Сборка";
    if (isAssemblyPhase) {
      if (i === 0 || i === 1 || i === 3) {
        triggerThrottledSound("weld", now, 2100);
      } else {
        triggerThrottledSound("wrench", now, 2300);
      }
    }
    if (sparkEl) {
      const isWeldingPost = isAssemblyPhase && (i === 0 || i === 1 || i === 3);
      const flash = isWeldingPost && (Math.floor(now / 130) + i) % 5 === 0;
      sparkEl.setAttribute("visibility", flash ? "visible" : "hidden");
    }
  }

  // 4. Плавная анимация фуры снабжения и автопогрузчика (строго вилами по направлению движения)
  const truckGroup = document.getElementById("delivery-truck");
  if (truckGroup && truckState.phase !== "absent") {
    truckGroup.setAttribute("transform", `translate(${truckState.x} 0)`);
  }

  const forkliftEl = document.getElementById("forklift-vehicle");
  if (forkliftEl) {
    const bobY = forkliftState.action !== "idle" ? Math.sin(now / 70) * 1.2 : 0;
    forkliftEl.setAttribute("transform", `translate(${forkliftState.x} ${296 + bobY})`);
    const innerDirGroup = forkliftEl.firstElementChild;
    if (innerDirGroup) {
      innerDirGroup.setAttribute("transform", `scale(${forkliftState.dir || 1} 1)`);
    }
  }

  // 5. Плавная Г-образная ходьба рабочих к стеллажу и обратно
  for (let i = 0; i < 5; i++) {
    const act = line.workerLogistics[i];
    const logWorkerEl = document.getElementById(`logistics-worker-${i}`);
    if (!act || !logWorkerEl) continue;

    const totalDur = Math.max(400, (act.endsAt || 0) - (act.startedAt || 0));
    const p = Math.max(0, Math.min(1, (now - (act.startedAt || 0)) / totalDur));
    const dxMax = -68;
    const dyMax = 46;
    let dx = 0;
    let dy = 0;

    if (p < 0.3) dx = dxMax * (p / 0.3);
    else if (p < 0.5) { dx = dxMax; dy = dyMax * ((p - 0.3) / 0.2); }
    else if (p < 0.7) { dx = dxMax; dy = dyMax * (1 - (p - 0.5) / 0.2); }
    else dx = dxMax * (1 - (p - 0.7) / 0.3);

    logWorkerEl.setAttribute("transform", `translate(${dx} ${dy})`);
  }
  // 6. Плавное пешее возвращение слесаря 5-го поста из отстойника тележек (слой за эстакадой)
  const retWorkerEl = document.getElementById("returning-worker-5");
  if (retWorkerEl && line.returningWorker) {
    const totalDur = Math.max(400, line.returningWorker.endsAt - line.returningWorker.startedAt);
    const p = Math.max(0, Math.min(1, (now - line.returningWorker.startedAt) / totalDur));
    const startX = rx + 1370;
    const endX = ox + 4 * 200 + 165;
    const bobY = Math.sin(now / 110) * 1.5;
    retWorkerEl.setAttribute("transform", `translate(${(endX - startX) * p} ${bobY})`);
  }

  // 7. Плавный обход Мастера цеха
  const masterEl = document.getElementById("master-character");
  const masterHitbox = document.getElementById("master-hitbox");
  if (masterEl && line.masterState?.hired) {
    const bobY = Math.sin(now / 110) * 1.4;
    masterEl.setAttribute("transform", `translate(${line.masterState.x} ${202 + bobY})`);
    if (masterHitbox) masterHitbox.setAttribute("x", String(line.masterState.x - 28));
  }

  // 8. Плавная экскурсионная группа строго на нижней пешеходной дорожке (y = 372)
  const excEl = document.getElementById("excursion-group");
  if (excEl && incomeState?.excursion?.active) {
    const bobY = incomeState.excursion.phase === "pause" ? 0 : Math.sin(now / 120) * 1.5;
    excEl.setAttribute("transform", `translate(${incomeState.excursion.x} ${372 + bobY})`);
  }

  // 9. Анимации ОТК и статусов платформы
  const testStatus = document.getElementById("status-test");
  const timerTest = document.getElementById("timer-test");
  const inspectionStatus = document.getElementById("inspection-status");
  if (testStatus) testStatus.textContent = statusText("test", now);
  if (timerTest) timerTest.textContent = statusText("test", now);
  if (inspectionStatus) inspectionStatus.textContent = inspectionStatusText(line.id);

  const testPlatform = document.getElementById("test-platform");
  if (testPlatform) testPlatform.classList.toggle("test-platform-active", Boolean(getInspectingTractor(line.id)));

  const paintStatus = document.getElementById("status-paint");
  const timerPaint = document.getElementById("timer-paint");
  if (paintStatus) paintStatus.textContent = statusText("paint", now);
  if (timerPaint) timerPaint.textContent = statusText("paint", now);

  // 10. Доставка и возврат тележек (подъём -> горизонтальный проезд до поста -> строго вертикальное опускание)
  const delivering = line.trolleys.find(t => t.state === "delivering");
  if (delivering) {
    triggerThrottledSound("crane", now, 1800);
    const dur = Math.max(1, delivering.endsAt - delivering.startedAt);
    const p = Math.min(1, Math.max(0, (now - delivering.startedAt) / dur));
    const maxDx = -((rx + 1400) - (ox + 235));
    const cable = document.getElementById("delivery-cable");

    let dx = 0;
    let lift = 0;
    if (p < 0.14) {
      dx = 0;
      lift = -44 * (p / 0.14);
    } else if (p < 0.86) {
      dx = maxDx * ((p - 0.14) / 0.72);
      lift = -44;
    } else {
      dx = maxDx;
      lift = -44 * (1 - (p - 0.86) / 0.14);
    }

    document.getElementById("delivery-crane")?.setAttribute("transform", `translate(${dx} 0)`);
    document.getElementById("delivery-trolley")?.setAttribute("transform", `translate(${dx} ${lift})`);
    if (cable) cable.setAttribute("y2", String(238 + lift));
  }

  const returning = line.trolleys.find(t => t.state === "returning");
  if (returning) {
    triggerThrottledSound("trolley", now, 1500);
    const dur = Math.max(1, returning.endsAt - returning.startedAt);
    const p = Math.min(1, Math.max(0, (now - returning.startedAt) / dur));
    const dx = ((rx + 1380) - (ox + 835)) * p;
    document.getElementById("returning-trolley")?.setAttribute("transform", `translate(${dx} 0)`);
  }
  // 11. Перемещение трактора между 2–5 постами
  for (const tr of line.activeTractors) {
    if (tr.stage === "departing" || tr.status !== "working") continue;
    const elapsed = Math.max(0, now - tr.startedAt);
    const moveDur = tr.transportDuration || 0;
    const trGroup = document.getElementById(`tractor-trolley-${tr.id}`);
    if (trGroup && moveDur > 0 && elapsed < moveDur) {
      triggerThrottledSound("trolley", now, 1500);
      trGroup.setAttribute("transform", `translate(${200 * (elapsed / moveDur)} 0)`);
    } else if (trGroup && moveDur > 0) {
      trGroup.setAttribute("transform", "translate(200 0)");
    }
  }

  // 12. Реалистичный пеший маршрут ремонтника ОТК строго по полу цеха и наклонному пандусу эстакады
  const inspectingTr = getInspectingTractor(line.id);
  const repairWorker = document.getElementById("inspection-repair-worker");
  if (repairWorker && inspectingTr?.inspection) {
    const ins = inspectingTr.inspection;
    const postWorkerX = ox + ins.workerPost * 200 + 165;
    const rampTopX = rx + 960;
    const rampBottomX = rx + 1160;
    const targetX = rx + 1185;
    const walkDur = Number.isInteger(ins.workerPost) ? workerWalkDuration(ins.workerPost, line.id) : REPAIR_WALK_DURATION;

    if (ins.phase === "walkingToTractor") {
      const p = Math.min(1, (now - ins.phaseStartedAt) / Math.max(1, walkDur));
      let wx = postWorkerX;
      let wy = 0;
      if (p < 0.64) {
        wx = postWorkerX + (rampTopX - postWorkerX) * (p / 0.64);
      } else if (p < 0.90) {
        const sp = (p - 0.64) / 0.26;
        wx = rampTopX + (rampBottomX - rampTopX) * sp;
        wy = 92 * sp;
      } else {
        const pp = (p - 0.90) / 0.10;
        wx = rampBottomX + (targetX - rampBottomX) * pp;
        wy = 92;
      }
      const bobY = Math.sin(now / 95) * 1.3;
      repairWorker.setAttribute("transform", `translate(${wx - postWorkerX} ${wy + bobY})`);
    } else if (ins.phase === "repairing") {
      repairWorker.setAttribute("transform", `translate(${targetX - postWorkerX} 92)`);
    } else if (ins.phase === "walkingBack") {
      const p = Math.min(1, (now - ins.phaseStartedAt) / Math.max(1, walkDur));
      let wx = targetX;
      let wy = 92;
      if (p < 0.10) {
        const pp = p / 0.10;
        wx = targetX - (targetX - rampBottomX) * pp;
        wy = 92;
      } else if (p < 0.36) {
        const sp = (p - 0.10) / 0.26;
        wx = rampBottomX - (rampBottomX - rampTopX) * sp;
        wy = 92 * (1 - sp);
      } else {
        const wp = (p - 0.36) / 0.64;
        wx = rampTopX - (rampTopX - postWorkerX) * wp;
        wy = 0;
      }
      const bobY = Math.sin(now / 95) * 1.3;
      repairWorker.setAttribute("transform", `translate(${wx - postWorkerX} ${wy + bobY})`);
    }
  }

  // 13. Движение трактора строго по полотну эстакады (с учётом AFTER_LINE_SHIFT = 420), центру ОТК и малярке
  for (const tr of getDepartingTractors(line.id)) {
    const trGroup = document.getElementById(`departing-tractor-${tr.id}`);
    if (!trGroup) continue;
    const model = TRACTOR_MODELS[tr.modelId] || TRACTOR_MODELS["chlmz-310"];
    const paintDur = model.paintDuration || FINAL_PAINT;

    const e = Math.max(0, now - tr.startedAt);
    const t1 = FINAL_DRIVE_DOWN;
    const t2 = t1 + FINAL_TEST;
    const t3 = t2 + FINAL_DRIVE_UP;
    const t4 = t3 + FINAL_GATE_OPEN;
    const t5 = t4 + FINAL_ENTER_PAINT;
    const t6 = t5 + FINAL_GATE_CLOSE;
    const t7 = t6 + paintDur;
    const t8 = t7 + FINAL_PAINT_EXIT_OPEN;
    const t9 = t8 + FINAL_EXIT_PAINT;
    const t10 = t9 + FINAL_PAINT_EXIT_CLOSE;
    const t11 = t10 + FINAL_APPROACH_EXIT;
    const t12 = t11 + FINAL_EXIT_GATE_OPEN;
    const t13 = t12 + FINAL_EXIT;

    // Точные смещения от стартовой точки ox + 835 до полотна эстакады (rx + 960 -> rx + 1160 -> rx + 1380 -> rx + 1570)
    const xRampTop = AFTER_LINE_SHIFT + 65;       // 485 (верх спуска)
    const xRampBot = AFTER_LINE_SHIFT + 265;      // 685 (низ спуска)
    const xOtkCenter = AFTER_LINE_SHIFT + 375;    // 795 (центр стенда ОТК)
    const xUpBot = AFTER_LINE_SHIFT + 485;        // 905 (начало подъёма)
    const xUpTop = AFTER_LINE_SHIFT + 675;        // 1095 (верх подъёма)
    const xPaintGate = AFTER_LINE_SHIFT + 760;    // 1180 (перед воротами малярки)
    const xPaintInside = AFTER_LINE_SHIFT + 935;  // 1355 (внутри малярки)
    const xPaintOut = AFTER_LINE_SHIFT + 1180;    // 1600 (выезд из малярки)
    const xExitGate = AFTER_LINE_SHIFT + 1310;    // 1730 (перед выездным боксом)
    const xExitDone = AFTER_LINE_SHIFT + 1560;    // 1980 (въезд в выездной бокс)

    let x = 0, y = 0, angle = 0;
    let paintGateOpen = 0, paintExitOpen = 0, finalExitOpen = 0;
    let engineRunning = true;
    const isHeldOnOtk = Boolean(tr.inspection && tr.inspection.phase !== "complete");

    if (isHeldOnOtk) {
      x = xOtkCenter;
      y = 92;
      engineRunning = tr.inspection?.phase === "inspecting";
    } else if (e < t1) {
      const p = e / t1;
      if (p < 0.62) {
        x = xRampTop * (p / 0.62);
        y = 0;
      } else {
        const rp = (p - 0.62) / 0.38;
        x = xRampTop + (xRampBot - xRampTop) * rp;
        y = 92 * rp;
        angle = Math.sin(rp * Math.PI) * 24.5;
      }
    } else if (e < t2) {
      x = xOtkCenter;
      y = 92;
    } else if (e < t3) {
      const p = (e - t2) / FINAL_DRIVE_UP;
      if (p < 0.18) {
        x = xOtkCenter + (xUpBot - xOtkCenter) * (p / 0.18);
        y = 92;
      } else if (p < 0.72) {
        const rp = (p - 0.18) / 0.54;
        x = xUpBot + (xUpTop - xUpBot) * rp;
        y = 92 * (1 - rp);
        angle = -Math.sin(rp * Math.PI) * 25.5;
      } else {
        const ep = (p - 0.72) / 0.28;
        x = xUpTop + (xPaintGate - xUpTop) * ep;
        y = 0;
      }
    } else if (e < t4) {
      x = xPaintGate; paintGateOpen = (e - t3) / FINAL_GATE_OPEN;
    } else if (e < t5) {
      x = xPaintGate + (xPaintInside - xPaintGate) * ((e - t4) / FINAL_ENTER_PAINT); paintGateOpen = 1;
    } else if (e < t6) {
      x = xPaintInside; paintGateOpen = 1 - (e - t5) / FINAL_GATE_CLOSE;
    } else if (e < t7) {
      x = xPaintInside;
    } else if (e < t8) {
      x = xPaintInside; paintExitOpen = (e - t7) / FINAL_PAINT_EXIT_OPEN;
    } else if (e < t9) {
      x = xPaintInside + (xPaintOut - xPaintInside) * ((e - t8) / FINAL_EXIT_PAINT); paintExitOpen = 1;
    } else if (e < t10) {
      x = xPaintOut; paintExitOpen = 1 - (e - t9) / FINAL_PAINT_EXIT_CLOSE;
    } else if (e < t11) {
      x = xPaintOut + (xExitGate - xPaintOut) * ((e - t10) / FINAL_APPROACH_EXIT);
    } else if (e < t12) {
      x = xExitGate; finalExitOpen = (e - t11) / FINAL_EXIT_GATE_OPEN;
    } else if (e < t13) {
      x = xExitGate + (xExitDone - xExitGate) * ((e - t12) / FINAL_EXIT); finalExitOpen = 1;
    } else {
      x = xExitDone; finalExitOpen = 1 - Math.min(1, (e - t13) / FINAL_EXIT_GATE_CLOSE);
    }

    trGroup.setAttribute("transform", `translate(${x} ${y}) rotate(${angle} ${ox + 895} 258)`);
    animateTractorEngineAndWheels(trGroup, now, engineRunning, x * 2.4);

    document.getElementById("paint-gate")?.setAttribute("transform", `translate(0 ${-118 * paintGateOpen})`);
    document.getElementById("paint-exit-gate")?.setAttribute("transform", `translate(0 ${-118 * paintExitOpen})`);
    document.getElementById("final-exit-gate")?.setAttribute("transform", `translate(0 ${-118 * finalExitOpen})`);
  }
  // 14. Анимация маляра и факела краски во время окраски трактора
  const paintWorkerGroup = document.getElementById("paint-worker-group");
  const paintSprayMist = document.getElementById("paint-spray-mist");
  if (paintWorkerGroup && paintSprayMist) {
    const activePaintTr = getDepartingTractors(line.id).find(t => {
      if (!t.inspection || t.inspection.phase !== "complete") return false;
      const m = TRACTOR_MODELS[t.modelId] || TRACTOR_MODELS["chlmz-310"];
      const pStart = FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP + FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE;
      const pEnd = pStart + (m.paintDuration || FINAL_PAINT);
      const el = Math.max(0, now - t.startedAt);
      return el >= pStart && el < pEnd;
    });

    if (activePaintTr) {
      const swayX = Math.sin(now / 280) * 26 - 18;
      const bobY = Math.sin(now / 95) * 2;
      paintWorkerGroup.setAttribute("transform", `translate(${swayX} ${bobY})`);
      paintSprayMist.setAttribute("visibility", Math.floor(now / 120) % 2 === 0 ? "visible" : "hidden");
    } else {
      paintWorkerGroup.setAttribute("transform", "translate(0 0)");
      paintSprayMist.setAttribute("visibility", "hidden");
    }
  }

  // 15. Работа кранов на 1-м, 2-м и 4-м постах (включая реалистичный подъём-перенос-опускание кабины)
  if (line.post0.state === "working") {
    triggerThrottledSound("crane", now, 1800);
    const p = Math.min(1, Math.max(0, (now - line.post0.startedAt) / Math.max(1, line.post0.fetchDuration)));
    const y = -90 + 90 * p;
    const stackOffset = line.cabinsReady * 7;
    document.getElementById("first-cabin-load")?.setAttribute("transform", `translate(0 ${y})`);
    document.getElementById("first-cabin-cable")?.setAttribute("y2", String(174 - stackOffset + y));
  }

  const tr1 = getTractorAtPost(1, line.id);
  if (tr1 && tr1.status === "working") {
    const p = Math.min(1, Math.max(0, (now - tr1.startedAt) / Math.max(1, tr1.endsAt - tr1.startedAt)));
    if (p < 0.5) {
      triggerThrottledSound("crane", now, 1800);
      const ep = p / 0.5;
      const y = -90 + 90 * ep;
      document.getElementById("engine-load")?.setAttribute("transform", `translate(0 ${y})`);
      document.getElementById("engine-cable")?.setAttribute("y2", String(192 + y));
    } else {
      const tp = (p - 0.5) / 0.5;
      const y = -90 + 90 * tp;
      document.getElementById("engine-crane")?.setAttribute("visibility", "hidden");
      document.getElementById("engine-load")?.setAttribute("transform", "translate(0 0)");
      document.getElementById("transmission-crane")?.setAttribute("visibility", "visible");
      const transLoad = document.getElementById("transmission-load");
      if (transLoad) { transLoad.setAttribute("visibility", "visible"); transLoad.setAttribute("transform", `translate(0 ${y})`); }
      document.getElementById("transmission-cable")?.setAttribute("y2", String(209 + y));
    }
  }

  const tr3 = getTractorAtPost(3, line.id);
  if (tr3 && tr3.status === "working") {
    const elapsed = Math.max(0, now - tr3.startedAt);
    const transDur = tr3.transportDuration || 0;
    const cabDur = tr3.cabinTransferDuration || 0;
    if (elapsed >= transDur && elapsed < transDur + cabDur) {
      triggerThrottledSound("crane", now, 1800);
      const p = (elapsed - transDur) / Math.max(1, cabDur);
      let cx = 0;
      let cy = 0;
      // 3-фазный монтаж кабины: 1) подъём вверх (-56px), 2) перенос по балке (+559px), 3) плавное опускание на раму (-4px)
      if (p < 0.22) {
        cx = 0;
        cy = -56 * (p / 0.22);
      } else if (p < 0.78) {
        cx = 559 * ((p - 0.22) / 0.56);
        cy = -56;
      } else {
        cx = 559;
        cy = -56 + 52 * ((p - 0.78) / 0.22);
      }
      document.getElementById("crane-load")?.setAttribute("transform", `translate(${cx} ${cy})`);
    }
  }
}
