/* ================= 1. ПОКАДРОВАЯ АНИМАЦИЯ HD-СПРАЙТОВ И ЗВУКОВ ================= */
const soundCooldowns = {};
let lastSpriteAnimFrame = -1;
let lastSpriteWorkshopId = "";

function triggerThrottledSound(type, now, cooldownMs) {
  if ((soundCooldowns[type] || 0) > now) return;
  soundCooldowns[type] = now + cooldownMs;
  if (typeof playFactorySound === "function") playFactorySound(type);
}

let spriteDomCache = {
  sceneVersion: -1,
  animImgs: [],
  tractorImgs: [],
  truckImg: null,
  forkImg: null,
  otkImg: null
};

function refreshSpriteDomCache() {
  const sceneEl = document.getElementById("scene");
  const domNodesCount = sceneEl ? sceneEl.getElementsByTagName("image").length : 0;
  if (spriteDomCache.sceneVersion === domNodesCount && spriteDomCache.animImgs.length > 0) return;

  spriteDomCache = {
    sceneVersion: domNodesCount,
    animImgs: Array.from(document.querySelectorAll(".sprite-anim-img")),
    tractorImgs: Array.from(document.querySelectorAll(".tractor-sprite-img")),
    truckImg: document.querySelector(".truck-sprite-img"),
    forkImg: document.querySelector(".forklift-sprite-img"),
    otkImg: document.getElementById("otk-inspector-img")
  };
}

function updateHdSpritesAnimation(now) {
  const S = window.CHTMZ_SPRITES;
  if (!S) return;
  const frame = Math.floor(now / 150) % 4;
  const rx = SHOP_OFFSET_X + AFTER_LINE_SHIFT;

  refreshSpriteDomCache();

  const otkImg = spriteDomCache.otkImg;
  if (otkImg) {
    const insTr = typeof getInspectingTractor === "function" ? getInspectingTractor(activeWorkshopId) : null;
    const isInsp = Boolean(insTr && insTr.inspection && insTr.inspection.phase === "inspecting");
    const nextOtkState = isInsp ? "inspect" : "idle";
    if (otkImg.dataset.state !== nextOtkState) {
      otkImg.dataset.state = nextOtkState;
      otkImg.parentElement?.setAttribute("transform", `translate(${rx + 1340} 272) scale(${isInsp ? -1 : 1} 1)`);
    }
  }

  if (frame === lastSpriteAnimFrame && lastSpriteWorkshopId === activeWorkshopId) return;
  lastSpriteAnimFrame = frame;
  lastSpriteWorkshopId = activeWorkshopId;

  const excActive = Boolean(incomeState?.excursion?.active);
  const excPhase = excActive ? incomeState.excursion.phase : "";

  for (let i = 0; i < spriteDomCache.animImgs.length; i++) {
    const img = spriteDomCache.animImgs[i];
    const role = img.dataset.role;
    let state = img.dataset.state || "idle";

    if ((role === "guide" || role === "tourist") && excActive) {
      state = excPhase === "pause" ? "action" : (excPhase === "walkOut" ? "walkL" : "walkR");
    }

    const r = Number(img.dataset.r) || 1;
    const b = Number(img.dataset.b) || 1;
    const m = img.dataset.m !== undefined ? Number(img.dataset.m) : 1;
    const t = Number(img.dataset.t) || 1;
    const cacheKey = `${role}|${state}|${frame}|${r}|${b}|${m}|${t}`;

    if (img._lastSpriteKey === cacheKey) continue;
    img._lastSpriteKey = cacheKey;

    const nextHref = S.getFrame(role, state, frame, { r, b, m, t });
    if (nextHref && img.getAttribute("href") !== nextHref) {
      img.setAttribute("href", nextHref);
    }
  }

  const truckImg = spriteDomCache.truckImg;
  if (truckImg) {
    const tState = truckState.phase === "parked" ? "unloading" : "parked";
    const tFrame = (truckState.phase === "entering" || truckState.phase === "leaving") ? frame : 0;
    const tKey = `truck|${tState}|${tFrame}`;
    if (truckImg._lastSpriteKey !== tKey) {
      truckImg._lastSpriteKey = tKey;
      const tHref = S.getFrame("truck", tState, tFrame, { flip: true });
      if (tHref && truckImg.getAttribute("href") !== tHref) {
        truckImg.setAttribute("href", tHref);
      }
    }
  }

  const forkImg = spriteDomCache.forkImg;
  if (forkImg) {
    const fState = forkliftState.carrying ? "load" : "empty";
    const fFrame = forkliftState.action !== "idle" ? frame : 0;
    const fKey = `forklift|${fState}|${fFrame}`;
    if (forkImg._lastSpriteKey !== fKey) {
      forkImg._lastSpriteKey = fKey;
      const fHref = S.getFrame("forklift", fState, fFrame);
      if (fHref && forkImg.getAttribute("href") !== fHref) {
        forkImg.setAttribute("href", fHref);
      }
    }
  }

  for (let i = 0; i < spriteDomCache.tractorImgs.length; i++) {
    const img = spriteDomCache.tractorImgs[i];
    const stage = img.dataset.stage || "5";
    const m = Number(img.dataset.m) || 0;
    const p = img.dataset.painted === "1";
    const a = img.dataset.addon || "none";
    const isRunning = img.dataset.running !== "0";
    const cacheStage = (stage === "5" && !isRunning) ? "5_off" : stage;
    const trFrame = (stage === "5" && activeWorkshopId !== "retrofit" && isRunning) ? frame : 0;
    const trKey = `${cacheStage}|${trFrame}|${m}|${p ? 1 : 0}|${a}|${isRunning ? 1 : 0}`;

    if (img._lastSpriteKey === trKey) continue;
    img._lastSpriteKey = trKey;

    const trHref = S.getFrame("tractor", cacheStage, trFrame, { m, p, a, run: isRunning });
    if (trHref && img.getAttribute("href") !== trHref) {
      img.setAttribute("href", trHref);
    }
  }
}

/* ================= 2. ОБНОВЛЕНИЕ ТАЙМЕРОВ И ПЛАВНОЙ ХОДЬБЫ ПО ЦЕХУ ================= */
function updateTimers(now = performance.now()) {
  const ox = SHOP_OFFSET_X;
  const rx = SHOP_OFFSET_X + AFTER_LINE_SHIFT;

  updateHdSpritesAnimation(now);

  const shopModalEl = document.getElementById("shopModal");
  if (shopModalEl && !shopModalEl.hidden && typeof updateShopDeliveryTimer === "function") {
    updateShopDeliveryTimer();
  }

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

  const truckGroup = document.getElementById("delivery-truck");
  if (truckGroup && truckState.phase !== "absent") {
    truckGroup.setAttribute("transform", `translate(${truckState.x} 0)`);
  }

  const forkliftEl = document.getElementById("forklift-vehicle");
  if (forkliftEl) {
    forkliftEl.setAttribute("transform", `translate(${forkliftState.x} 390)`);
    const innerDirGroup = forkliftEl.firstElementChild;
    if (innerDirGroup) innerDirGroup.setAttribute("transform", `scale(${forkliftState.dir || 1} 1)`);
  }

  const excEl = document.getElementById("excursion-group");
  if (excEl && incomeState?.excursion?.active) {
    excEl.setAttribute("transform", `translate(${incomeState.excursion.x} 364)`);
  }
  if (activeWorkshopId === "retrofit") {
    if (retrofitShop && Array.isArray(retrofitShop.bays)) {
      retrofitShop.bays.forEach((bay, idx) => {
        const timerEl = document.getElementById(`bay-timer-${idx}`);
        const statusEl = document.getElementById(`bay-status-${idx}`);
        const hookLine = document.getElementById(`retrofit-hook-line-${idx}`);
        const hookGrab = document.getElementById(`retrofit-hook-grab-${idx}`);

        if (bay.status === "working") {
          const rem = Math.max(0, bay.endsAt - now);
          if (timerEl) timerEl.textContent = `Монтаж: ${formatTime(rem)}`;
          if (statusEl) statusEl.textContent = `Идёт монтаж: осталось ${formatTime(rem)}`;
          const hookY = 152 + Math.sin(now / 320) * 14;
          if (hookLine) hookLine.setAttribute("y2", hookY.toFixed(1));
          if (hookGrab) hookGrab.setAttribute("transform", `translate(0 ${(hookY - 146).toFixed(1)})`);
          triggerThrottledSound("weld", now, 1600);
        } else {
          if (timerEl) timerEl.textContent = "";
          if (statusEl) statusEl.textContent = "";
          if (hookLine) hookLine.setAttribute("y2", "146");
          if (hookGrab) hookGrab.setAttribute("transform", "translate(0 0)");
        }
      });
    }
    return;
  }

  const line = getLine();

  for (let i = 0; i < definitions.length; i++) {
    const info = workInfo(i, now, line.id);
    const timer = document.getElementById(`timer-${i}`);
    const status = document.getElementById(`status-${i}`);
    const text = info ? `${info.label}: ${formatTime(info.time)}` : "";
    if (timer) timer.textContent = text;
    if (status) status.textContent = text;

    if (info && info.label === "Сборка") {
      if (i === 0 || i === 1 || i === 3) triggerThrottledSound("weld", now, 2100);
      else triggerThrottledSound("wrench", now, 2300);
    }
  }

  for (let i = 0; i < 5; i++) {
    const act = line.workerLogistics[i];
    const logWorkerEl = document.getElementById(`logistics-worker-${i}`);
    if (!act || !logWorkerEl) continue;

    const totalDur = Math.max(400, (act.endsAt || 0) - (act.startedAt || 0));
    const p = Math.max(0, Math.min(1, (now - (act.startedAt || 0)) / totalDur));
    const dxMax = -52;
    const dyMax = 44;

    let dx = 0;
    let dy = 0;

    if (p < 0.3) dx = dxMax * (p / 0.3);
    else if (p < 0.5) { dx = dxMax; dy = dyMax * ((p - 0.3) / 0.2); }
    else if (p < 0.7) { dx = dxMax; dy = dyMax * (1 - (p - 0.5) / 0.2); }
    else dx = dxMax * (1 - (p - 0.7) / 0.3);

    logWorkerEl.setAttribute("transform", `translate(${dx} ${dy})`);
  }

  const retWorkerEl = document.getElementById("returning-worker-5");
  if (retWorkerEl && line.returningWorker) {
    const totalDur = Math.max(400, line.returningWorker.endsAt - line.returningWorker.startedAt);
    const p = Math.max(0, Math.min(1, (now - line.returningWorker.startedAt) / totalDur));
    const startX = rx + 1370;
    const endX = ox + 4 * 200 + 165;
    retWorkerEl.setAttribute("transform", `translate(${(endX - startX) * p} 0)`);
  }

  const masterEl = document.getElementById("master-character");
  const masterHitbox = document.getElementById("master-hitbox");
  if (masterEl && line.masterState?.hired) {
    masterEl.setAttribute("transform", `translate(${line.masterState.x} 202)`);
    if (masterHitbox) masterHitbox.setAttribute("x", String(line.masterState.x - 28));
  }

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

  const delivering = line.trolleys.find(t => t.state === "delivering");
  if (delivering) {
    triggerThrottledSound("crane", now, 1800);
    const dur = Math.max(1, delivering.endsAt - delivering.startedAt);
    const p = Math.min(1, Math.max(0, (now - delivering.startedAt) / dur));
    const maxDx = -((rx + 1400) - (ox + 235));
    const cable = document.getElementById("delivery-cable");
    let dx = 0;
    let lift = 0;
    if (p < 0.14) lift = -44 * (p / 0.14);
    else if (p < 0.86) { dx = maxDx * ((p - 0.14) / 0.72); lift = -44; }
    else { dx = maxDx; lift = -44 * (1 - (p - 0.86) / 0.14); }
    document.getElementById("delivery-crane")?.setAttribute("transform", "translate(" + dx + " 0)");
    document.getElementById("delivery-trolley")?.setAttribute("transform", "translate(" + dx + " " + lift + ")");
    if (cable) cable.setAttribute("y2", String(238 + lift));
  }

  const returning = line.trolleys.find(t => t.state === "returning");
  if (returning) {
    triggerThrottledSound("trolley", now, 1500);
    const dur = Math.max(1, returning.endsAt - returning.startedAt);
    const p = Math.min(1, Math.max(0, (now - returning.startedAt) / dur));
    const dx = ((rx + 1380) - (ox + 835)) * p;
    document.getElementById("returning-trolley")?.setAttribute("transform", "translate(" + dx + " 0)");
  }
  for (const tr of line.activeTractors) {
    if (tr.stage === "departing" || tr.status !== "working") continue;
    const elapsed = Math.max(0, now - tr.startedAt);
    const moveDur = tr.transportDuration || 0;
    const trGroup = document.getElementById("tractor-trolley-" + tr.id);
    if (trGroup && moveDur > 0 && elapsed < moveDur) {
      triggerThrottledSound("trolley", now, 1500);
      trGroup.setAttribute("transform", "translate(" + (200 * (elapsed / moveDur)) + " 0)");
    } else if (trGroup && moveDur > 0) {
      trGroup.setAttribute("transform", "translate(200 0)");
    }
  }
  const inspectingTr = getInspectingTractor(line.id);
  const repairWorker = document.getElementById("inspection-repair-worker");
  if (repairWorker && inspectingTr && inspectingTr.inspection) {
    const ins = inspectingTr.inspection;
    const postWorkerX = ox + ins.workerPost * 200 + 165;
    const rampTopX = rx + 960;
    const rampBottomX = rx + 1160;
    const targetX = rx + 1242;
    const d1 = Math.max(1, rampTopX - postWorkerX);
    const d2 = Math.hypot(rampBottomX - rampTopX, 92);
    const d3 = Math.max(1, targetX - rampBottomX);
    const dTotal = d1 + d2 + d3;
    const walkDur = Number.isInteger(ins.workerPost) ? workerWalkDuration(ins.workerPost, line.id) : REPAIR_WALK_DURATION;

    if (ins.phase === "walkingToTractor") {
      const p = Math.min(1, (now - ins.phaseStartedAt) / Math.max(1, walkDur));
      const p1 = d1 / dTotal;
      const p2 = (d1 + d2) / dTotal;
      let wx = postWorkerX;
      let wy = 0;
      if (p < p1) { wx = postWorkerX + d1 * (p / p1); wy = 0; }
      else if (p < p2) { const sp = (p - p1) / (p2 - p1); wx = rampTopX + (rampBottomX - rampTopX) * sp; wy = 92 * sp; }
      else { wx = rampBottomX + d3 * ((p - p2) / (1 - p2)); wy = 92; }
      repairWorker.setAttribute("transform", "translate(" + (wx - postWorkerX) + " " + wy + ")");
    } else if (ins.phase === "repairing") {
      repairWorker.setAttribute("transform", "translate(" + (targetX - postWorkerX) + " 92)");
    } else if (ins.phase === "walkingBack") {
      const p = Math.min(1, (now - ins.phaseStartedAt) / Math.max(1, walkDur));
      const bp1 = d3 / dTotal;
      const bp2 = (d3 + d2) / dTotal;
      let wx = targetX;
      let wy = 92;
      if (p < bp1) { wx = targetX - d3 * (p / bp1); wy = 92; }
      else if (p < bp2) { const sp = (p - bp1) / (bp2 - bp1); wx = rampBottomX - (rampBottomX - rampTopX) * sp; wy = 92 * (1 - sp); }
      else { wx = rampTopX - d1 * ((p - bp2) / (1 - bp2)); wy = 0; }
      repairWorker.setAttribute("transform", "translate(" + (wx - postWorkerX) + " " + wy + ")");
    }
  }

  let maxPaintGateOpen = 0;
  let maxPaintExitOpen = 0;
  let maxFinalExitOpen = 0;

  for (const tr of getDepartingTractors(line.id)) {
    const trGroup = document.getElementById("departing-tractor-" + tr.id);
    if (!trGroup) continue;
    const model = TRACTOR_MODELS[tr.modelId] || TRACTOR_MODELS["chlmz-310"];
    const paintDur = typeof getModelPaintDuration === "function"
      ? getModelPaintDuration(tr.modelId)
      : (model.paintDuration || FINAL_PAINT);

    const e = Math.max(0, now - tr.startedAt);
    const t1 = FINAL_DRIVE_DOWN, t2 = t1 + FINAL_TEST, t3 = t2 + FINAL_DRIVE_UP;
    const t4 = t3 + FINAL_GATE_OPEN, t5 = t4 + FINAL_ENTER_PAINT, t6 = t5 + FINAL_GATE_CLOSE;
    const t7 = t6 + paintDur, t8 = t7 + FINAL_PAINT_EXIT_OPEN, t9 = t8 + FINAL_EXIT_PAINT;
    const t10 = t9 + FINAL_PAINT_EXIT_CLOSE, t11 = t10 + FINAL_APPROACH_EXIT;
    const t12 = t11 + FINAL_EXIT_GATE_OPEN, t13 = t12 + FINAL_EXIT;

    const xRampTop = AFTER_LINE_SHIFT + 65, xRampBot = AFTER_LINE_SHIFT + 265, xOtkCenter = AFTER_LINE_SHIFT + 375;
    const xUpBot = AFTER_LINE_SHIFT + 485, xUpTop = AFTER_LINE_SHIFT + 675, xPaintGate = AFTER_LINE_SHIFT + 760;
    const xPaintInside = AFTER_LINE_SHIFT + 935, xPaintOut = AFTER_LINE_SHIFT + 1180;
    const xExitGate = AFTER_LINE_SHIFT + 1310, xExitDone = AFTER_LINE_SHIFT + 1560;

    let x = 0, y = 0, angle = 0, paintGateOpen = 0, paintExitOpen = 0, finalExitOpen = 0, isRunning = true;

    if (tr.inspection && tr.inspection.phase !== "complete") { x = xOtkCenter; y = 92; isRunning = false; }
    else if (e < t1) {
      const p = e / t1;
      if (p < 0.62) x = xRampTop * (p / 0.62);
      else { const rp = (p - 0.62) / 0.38; x = xRampTop + (xRampBot - xRampTop) * rp; y = 92 * rp; angle = Math.sin(rp * Math.PI) * 24.5; }
    } else if (e < t2) { x = xOtkCenter; y = 92; }
    else if (e < t3) {
      const p = (e - t2) / FINAL_DRIVE_UP;
      if (p < 0.18) { x = xOtkCenter + (xUpBot - xOtkCenter) * (p / 0.18); y = 92; }
      else if (p < 0.72) { const rp = (p - 0.18) / 0.54; x = xUpBot + (xUpTop - xUpBot) * rp; y = 92 * (1 - rp); angle = -Math.sin(rp * Math.PI) * 25.5; }
      else x = xUpTop + (xPaintGate - xUpTop) * ((p - 0.72) / 0.28);
    } else if (e < t4) { x = xPaintGate; paintGateOpen = (e - t3) / FINAL_GATE_OPEN; }
    else if (e < t5) { x = xPaintGate + (xPaintInside - xPaintGate) * ((e - t4) / FINAL_ENTER_PAINT); paintGateOpen = 1; }
    else if (e < t6) { x = xPaintInside; paintGateOpen = 1 - (e - t5) / FINAL_GATE_CLOSE; }
    else if (e < t7) { x = xPaintInside; isRunning = false; }
    else if (e < t8) { x = xPaintInside; paintExitOpen = (e - t7) / FINAL_PAINT_EXIT_OPEN; }
    else if (e < t9) { x = xPaintInside + (xPaintOut - xPaintInside) * ((e - t8) / FINAL_EXIT_PAINT); paintExitOpen = 1; }
    else if (e < t10) { x = xPaintOut; paintExitOpen = 1 - (e - t9) / FINAL_PAINT_EXIT_CLOSE; }
    else if (e < t11) { x = xPaintOut + (xExitGate - xPaintOut) * ((e - t10) / FINAL_APPROACH_EXIT); }
    else if (e < t12) { x = xExitGate; finalExitOpen = (e - t11) / FINAL_EXIT_GATE_OPEN; }
    else if (e < t13) { x = xExitGate + (xExitDone - xExitGate) * ((e - t12) / FINAL_EXIT); finalExitOpen = 1; }
    else { x = xExitDone; finalExitOpen = 1 - Math.min(1, (e - t13) / FINAL_EXIT_GATE_CLOSE); }

    maxPaintGateOpen = Math.max(maxPaintGateOpen, paintGateOpen);
    maxPaintExitOpen = Math.max(maxPaintExitOpen, paintExitOpen);
    maxFinalExitOpen = Math.max(maxFinalExitOpen, finalExitOpen);
    const trImg = trGroup.querySelector(".tractor-sprite-img");
    if (trImg && trImg.dataset.running !== (isRunning ? "1" : "0")) {
      trImg.dataset.running = isRunning ? "1" : "0";
      const S = window.CHTMZ_SPRITES;
      if (S) {
        const st = trImg.dataset.stage || "5";
        const cStage = (st === "5" && !isRunning) ? "5_off" : st;
        const trHref = S.getFrame("tractor", cStage, 0, {
          m: Number(trImg.dataset.m) || 0, p: trImg.dataset.painted === "1", a: trImg.dataset.addon || "none", run: isRunning
        });
        if (trHref) trImg.setAttribute("href", trHref);
      }
    }

    trGroup.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + angle + " " + (ox + 895) + " 258)");
  }

  document.getElementById("paint-gate")?.setAttribute("transform", "translate(0 " + (-118 * maxPaintGateOpen) + ")");
  document.getElementById("paint-exit-gate")?.setAttribute("transform", "translate(0 " + (-118 * maxPaintExitOpen) + ")");
  document.getElementById("final-exit-gate")?.setAttribute("transform", "translate(0 " + (-118 * maxFinalExitOpen) + ")");

  const paintWorkerGroup = document.getElementById("paint-worker-group");
  const paintWorkerImg = document.getElementById("paint-worker-img");
  if (paintWorkerGroup && paintWorkerImg) {
    const activePaintTr = getDepartingTractors(line.id).find(t => {
      if (!t.inspection || t.inspection.phase !== "complete") return false;
      const m = TRACTOR_MODELS[t.modelId] || TRACTOR_MODELS["chlmz-310"];
      const actualPaintDur = typeof getModelPaintDuration === "function"
        ? getModelPaintDuration(t.modelId)
        : (m.paintDuration || FINAL_PAINT);
      const pStart = FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP + FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE;
      const el = Math.max(0, now - t.startedAt);
      return el >= pStart && el < pStart + actualPaintDur;
    });

    if (activePaintTr) {
      const cycle = ((now / 3200) % 1);
      if (cycle < 0.5) {
        const dx = -125 + cycle * 2 * 110;
        paintWorkerGroup.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
        paintWorkerImg.dataset.state = "paintR";
      } else {
        const dx = -15 - (cycle - 0.5) * 2 * 110;
        paintWorkerGroup.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
        paintWorkerImg.dataset.state = "paintL";
      }
    } else {
      paintWorkerGroup.setAttribute("transform", "translate(0 0)");
      paintWorkerImg.dataset.state = "idle";
    }
  }

  if (line.post0.state === "working") {
    triggerThrottledSound("crane", now, 1800);
    const y = -90 + 90 * Math.min(1, Math.max(0, (now - line.post0.startedAt) / Math.max(1, line.post0.fetchDuration)));
    document.getElementById("first-cabin-load")?.setAttribute("transform", "translate(0 " + y + ")");
    document.getElementById("first-cabin-cable")?.setAttribute("y2", String(174 - line.cabinsReady * 7 + y));
  }

  const tr1 = getTractorAtPost(1, line.id);
  if (tr1 && tr1.status === "working") {
    const p = Math.min(1, Math.max(0, (now - tr1.startedAt) / Math.max(1, tr1.endsAt - tr1.startedAt)));
    if (p < 0.5) {
      triggerThrottledSound("crane", now, 1800);
      const y = -90 + 90 * (p / 0.5);
      document.getElementById("engine-load")?.setAttribute("transform", "translate(0 " + y + ")");
      document.getElementById("engine-cable")?.setAttribute("y2", String(192 + y));
    } else {
      const y = -90 + 90 * ((p - 0.5) / 0.5);
      document.getElementById("engine-crane")?.setAttribute("visibility", "hidden");
      document.getElementById("engine-load")?.setAttribute("transform", "translate(0 0)");
      document.getElementById("transmission-crane")?.setAttribute("visibility", "visible");
      const transLoad = document.getElementById("transmission-load");
      if (transLoad) {
        transLoad.setAttribute("visibility", "visible");
        transLoad.setAttribute("transform", "translate(0 " + y + ")");
      }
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
      let cx = 0, cy = 0;
      if (p < 0.22) cy = -56 * (p / 0.22);
      else if (p < 0.78) { cx = 559 * ((p - 0.22) / 0.56); cy = -56; }
      else { cx = 559; cy = -56 + 52 * ((p - 0.78) / 0.22); }
      document.getElementById("crane-load")?.setAttribute("transform", "translate(" + cx + " " + cy + ")");
    }
  }
}
