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
  const anims = spriteDomCache.animImgs;
  const tractors = spriteDomCache.tractorImgs;
  const allAnimsAlive = anims.length > 0 && anims.every(el => el.isConnected);
  const allTractorsAlive = tractors.length === 0 || tractors.every(el => el.isConnected);
  if (allAnimsAlive && allTractorsAlive) return;

  lastSpriteAnimFrame = -1;
  spriteDomCache = {
    sceneVersion: 1,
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
  const frame = Math.floor(now / 130) % 4;
  const rx = SHOP_OFFSET_X + AFTER_LINE_SHIFT;

  refreshSpriteDomCache();

  let forceSpriteSync = frame !== lastSpriteAnimFrame || lastSpriteWorkshopId !== activeWorkshopId;
  const otkImg = spriteDomCache.otkImg;
  if (otkImg) {
    const insTr = typeof getInspectingTractor === "function" ? getInspectingTractor(activeWorkshopId) : null;
    const isInsp = Boolean(insTr && insTr.inspection && insTr.inspection.phase === "inspecting");
    const nextOtkState = isInsp ? "inspect" : "idle";
    if (otkImg.dataset.state !== nextOtkState) {
      otkImg.dataset.state = nextOtkState;
      otkImg.parentElement?.setAttribute("transform", `translate(${rx + 1340} 272) scale(${isInsp ? -1 : 1} 1)`);
      forceSpriteSync = true;
    }
  }

  lastSpriteAnimFrame = frame;
  lastSpriteWorkshopId = activeWorkshopId;

  const excActive = Boolean(incomeState?.excursion?.active);
  const excPhase = excActive ? incomeState.excursion.phase : "";
  const excDir = (incomeState?.excursion?.dir || 1) < 0 ? "walkL" : "walkR";

  for (let i = 0; i < spriteDomCache.animImgs.length; i++) {
    const img = spriteDomCache.animImgs[i];
    const role = img.dataset.role;
    let state = img.dataset.state || "idle";
    if ((role === "guide" || role === "tourist") && excActive) {
      state = excPhase === "pause" ? "action" : (excPhase === "walkOut" ? "walkL" : excDir);
    }
    const r = Number(img.dataset.r) || 1, b = Number(img.dataset.b) || 1;
    const m = img.dataset.m !== undefined ? Number(img.dataset.m) : 1, t = Number(img.dataset.t) || 1;
    const cacheKey = `${role}|${state}|${frame}|${r}|${b}|${m}|${t}`;
    if (img._lastSpriteKey === cacheKey) continue;
    img._lastSpriteKey = cacheKey;
    const nextHref = S.getFrame(role, state, frame, { r, b, m, t });
    if (nextHref && img.getAttribute("href") !== nextHref) img.setAttribute("href", nextHref);
  }
  const truckImg = spriteDomCache.truckImg;
  if (truckImg) {
    const tState = truckState.phase === "parked" ? "unloading" : "parked";
    const tFrame = (truckState.phase === "entering" || truckState.phase === "leaving") ? frame : 0;
    const tKey = `truck|${tState}|${tFrame}`;
    if (truckImg._lastSpriteKey !== tKey) {
      truckImg._lastSpriteKey = tKey;
      const tHref = S.getFrame("truck", tState, tFrame, { flip: true });
      if (tHref && truckImg.getAttribute("href") !== tHref) truckImg.setAttribute("href", tHref);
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
      if (fHref && forkImg.getAttribute("href") !== fHref) forkImg.setAttribute("href", fHref);
    }
  }

  for (let i = 0; i < spriteDomCache.tractorImgs.length; i++) {
    const img = spriteDomCache.tractorImgs[i];
    const stage = img.dataset.stage || "5";
    const m = Number(img.dataset.m) || 0;
    const p = img.dataset.painted === "1";
    const a = img.dataset.addon || "none";
    const isRunning = img.dataset.running !== "0";
    const isMoving = isRunning && img.dataset.moving === "1";
    const cacheStage = (stage === "5" && !isRunning) ? "5_off" : stage;
    const trFrame = (stage === "5" && activeWorkshopId !== "retrofit" && isRunning) ? frame : 0;
    const trKey = `${cacheStage}|${trFrame}|${m}|${p ? 1 : 0}|${a}|${isRunning ? 1 : 0}|${isMoving ? 1 : 0}`;
    if (img._lastSpriteKey === trKey) continue;
    img._lastSpriteKey = trKey;
    const trHref = S.getFrame("tractor", cacheStage, trFrame, { m, p, a, run: isRunning, mov: isMoving });
    if (trHref && img.getAttribute("href") !== trHref) img.setAttribute("href", trHref);
  }
}


/* ================= 2. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ОБНОВЛЕНИЯ СЦЕНЫ ================= */
function updateHudAndVehicles(now) {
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
    } else hudPill.hidden = true;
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
}

function updateRetrofitAnimations(now) {
  if (!retrofitShop || !Array.isArray(retrofitShop.bays)) return;
  const ox = SHOP_OFFSET_X;
  const bayCoords = [ox + 135, ox + 735];

  retrofitShop.bays.forEach((bay, idx) => {
    const timerEl = document.getElementById(`bay-timer-${idx}`);
    const statusEl = document.getElementById(`bay-status-${idx}`);
    const hookLine = document.getElementById(`retrofit-hook-line-${idx}`);
    const hookGrab = document.getElementById(`retrofit-hook-grab-${idx}`);
    const hookLoad = document.getElementById(`retrofit-hook-load-${idx}`);

    if (bay.status === "working") {
      const rem = Math.max(0, bay.endsAt - now);
      if (timerEl) timerEl.textContent = `Монтаж: ${formatTime(rem)}`;
      if (statusEl) statusEl.textContent = `Идёт монтаж: осталось ${formatTime(rem)}`;

      const totalDur = Math.max(1, (bay.endsAt || 0) - (bay.startedAt || 0));
      const progress = Math.min(1, Math.max(0, (now - (bay.startedAt || 0)) / totalDur));
      const hookY = progress < 0.45
        ? 146 + 56 * (progress / 0.45)
        : 202 - 56 * ((progress - 0.45) / 0.55);

      if (hookLine) hookLine.setAttribute("y2", hookY.toFixed(1));
      if (hookGrab) hookGrab.setAttribute("transform", `translate(0 ${(hookY - 146).toFixed(1)})`);
      if (hookLoad) {
        hookLoad.setAttribute("visibility", progress < 0.45 ? "visible" : "hidden");
        hookLoad.setAttribute("transform", `translate(0 ${(hookY - 146).toFixed(1)})`);
      }

      const trHolder = document.getElementById(`retrofit-bay-tractor-${idx}`);
      if (trHolder && progress >= 0.45 && trHolder.dataset.attShown !== "1" && bay.tractor && typeof tractor === "function") {
        trHolder.dataset.attShown = "1";
        trHolder.innerHTML = tractor(bayCoords[idx] + 65, true, true, true, bay.tractor.modelId, true, bay.frontAttachment || null, bay.rearAttachment || null, "5", 0, false);
        spriteDomCache.sceneVersion = -1;
      }
      triggerThrottledSound("weld", now, 1600);
    } else {
      if (timerEl) timerEl.textContent = "";
      if (statusEl) statusEl.textContent = "";
      if (hookLine) hookLine.setAttribute("y2", "146");
      if (hookGrab) hookGrab.setAttribute("transform", "translate(0 0)");
      if (hookLoad) hookLoad.setAttribute("visibility", "hidden");
    }
  });
}

function updateRepairWorkerWalk(now, line, ox, rx) {
  const inspectingTr = getInspectingTractor(line.id);
  const repairWorker = document.getElementById("inspection-repair-worker");
  if (!repairWorker || !inspectingTr || !inspectingTr.inspection) return;

  const ins = inspectingTr.inspection;
  const repairImg = repairWorker.querySelector(".sprite-anim-img");
  const postWorkerX = ox + ins.workerPost * 200 + 165;
  const rampTopX = rx + 960, rampBottomX = rx + 1160, targetX = rx + 1242;
  const d1 = Math.max(1, rampTopX - postWorkerX);
  const d2 = Math.hypot(rampBottomX - rampTopX, 92);
  const d3 = Math.max(1, targetX - rampBottomX);
  const dTotal = d1 + d2 + d3;
  const walkDur = Number.isInteger(ins.workerPost) ? workerWalkDuration(ins.workerPost, line.id) : REPAIR_WALK_DURATION;

  if (ins.phase === "walkingToTractor") {
    const p = Math.min(1, (now - ins.phaseStartedAt) / Math.max(1, walkDur));
    const p1 = d1 / dTotal, p2 = (d1 + d2) / dTotal;
    let wx = postWorkerX, wy = 0;
    if (p < p1) { wx = postWorkerX + d1 * (p / p1); }
    else if (p < p2) { const sp = (p - p1) / (p2 - p1); wx = rampTopX + (rampBottomX - rampTopX) * sp; wy = 92 * sp; }
    else { wx = rampBottomX + d3 * ((p - p2) / (1 - p2)); wy = 92; }
    if (repairImg) repairImg.dataset.state = "walkR";
    repairWorker.setAttribute("transform", `translate(${wx - postWorkerX} ${wy})`);
  } else if (ins.phase === "repairing") {
    if (repairImg) repairImg.dataset.state = "work";
    repairWorker.setAttribute("transform", `translate(${targetX - postWorkerX} 92)`);
  } else if (ins.phase === "walkingBack") {
    const p = Math.min(1, (now - ins.phaseStartedAt) / Math.max(1, walkDur));
    const bp1 = d3 / dTotal, bp2 = (d3 + d2) / dTotal;
    let wx = targetX, wy = 92;
    if (p < bp1) { wx = targetX - d3 * (p / bp1); }
    else if (p < bp2) { const sp = (p - bp1) / (bp2 - bp1); wx = rampBottomX - (rampBottomX - rampTopX) * sp; wy = 92 * (1 - sp); }
    else { wx = rampTopX - d1 * ((p - bp2) / (1 - bp2)); wy = 0; }
    if (repairImg) repairImg.dataset.state = "walkL";
    repairWorker.setAttribute("transform", `translate(${wx - postWorkerX} ${wy})`);
  }
}

function updateDepartingTractorsAnimations(now, line, ox) {
  let maxPaintGateOpen = 0, maxPaintExitOpen = 0, maxFinalExitOpen = 0;
  for (const tr of getDepartingTractors(line.id)) {
    const trGroup = document.getElementById("departing-tractor-" + tr.id);
    if (!trGroup) continue;
    const model = TRACTOR_MODELS[tr.modelId] || TRACTOR_MODELS["chlmz-310"];
    const paintDur = typeof getModelPaintDuration === "function" ? getModelPaintDuration(tr.modelId) : (model.paintDuration || FINAL_PAINT);
    const e = Math.max(0, now - tr.startedAt);
    const t1 = FINAL_DRIVE_DOWN, t2 = t1 + FINAL_TEST, t3 = t2 + FINAL_DRIVE_UP, t4 = t3 + FINAL_GATE_OPEN, t5 = t4 + FINAL_ENTER_PAINT, t6 = t5 + FINAL_GATE_CLOSE;
    const t7 = t6 + paintDur, t8 = t7 + FINAL_PAINT_EXIT_OPEN, t9 = t8 + FINAL_EXIT_PAINT, t10 = t9 + FINAL_PAINT_EXIT_CLOSE, t11 = t10 + FINAL_APPROACH_EXIT, t12 = t11 + FINAL_EXIT_GATE_OPEN, t13 = t12 + FINAL_EXIT;
    const xRampTop = AFTER_LINE_SHIFT + 65, xRampBot = AFTER_LINE_SHIFT + 265, xOtkCenter = AFTER_LINE_SHIFT + 375, xUpBot = AFTER_LINE_SHIFT + 485, xUpTop = AFTER_LINE_SHIFT + 675, xPaintGate = AFTER_LINE_SHIFT + 760, xPaintInside = AFTER_LINE_SHIFT + 935, xPaintOut = AFTER_LINE_SHIFT + 1180, xExitGate = AFTER_LINE_SHIFT + 1310, xExitDone = AFTER_LINE_SHIFT + 1560;
    let x = 0, y = 0, angle = 0, paintGateOpen = 0, paintExitOpen = 0, finalExitOpen = 0, isRunning = true, isMoving = false;

    if (tr.inspection && tr.inspection.phase !== "complete") { x = xOtkCenter; y = 92; isRunning = false; }
    else if (e < t1) { isMoving = true; const p = e / t1; if (p < 0.62) x = xRampTop * (p / 0.62); else { const rp = (p - 0.62) / 0.38; x = xRampTop + (xRampBot - xRampTop) * rp; y = 92 * rp; angle = Math.sin(rp * Math.PI) * 24.5; } }
    else if (e < t2) { x = xOtkCenter; y = 92; }
    else if (e < t3) { isMoving = true; const p = (e - t2) / FINAL_DRIVE_UP; if (p < 0.18) { x = xOtkCenter + (xUpBot - xOtkCenter) * (p / 0.18); y = 92; } else if (p < 0.72) { const rp = (p - 0.18) / 0.54; x = xUpBot + (xUpTop - xUpBot) * rp; y = 92 * (1 - rp); angle = -Math.sin(rp * Math.PI) * 25.5; } else x = xUpTop + (xPaintGate - xUpTop) * ((p - 0.72) / 0.28); }
    else if (e < t4) { x = xPaintGate; paintGateOpen = (e - t3) / FINAL_GATE_OPEN; }
    else if (e < t5) { isMoving = true; x = xPaintGate + (xPaintInside - xPaintGate) * ((e - t4) / FINAL_ENTER_PAINT); paintGateOpen = 1; }
    else if (e < t6) { x = xPaintInside; paintGateOpen = 1 - (e - t5) / FINAL_GATE_CLOSE; }
    else if (e < t7) { x = xPaintInside; isRunning = false; }
    else if (e < t8) { x = xPaintInside; paintExitOpen = (e - t7) / FINAL_PAINT_EXIT_OPEN; }
    else if (e < t9) { isMoving = true; x = xPaintInside + (xPaintOut - xPaintInside) * ((e - t8) / FINAL_EXIT_PAINT); paintExitOpen = 1; }
    else if (e < t10) { x = xPaintOut; paintExitOpen = 1 - (e - t9) / FINAL_PAINT_EXIT_CLOSE; }
    else if (e < t11) { isMoving = true; x = xPaintOut + (xExitGate - xPaintOut) * ((e - t10) / FINAL_APPROACH_EXIT); }
    else if (e < t12) { x = xExitGate; finalExitOpen = (e - t11) / FINAL_EXIT_GATE_OPEN; }
    else if (e < t13) { isMoving = true; x = xExitGate + (xExitDone - xExitGate) * ((e - t12) / FINAL_EXIT); finalExitOpen = 1; }
    else { isMoving = true; x = xExitDone; finalExitOpen = 1 - Math.min(1, (e - t13) / FINAL_EXIT_GATE_CLOSE); }

    maxPaintGateOpen = Math.max(maxPaintGateOpen, paintGateOpen);
    maxPaintExitOpen = Math.max(maxPaintExitOpen, paintExitOpen);
    maxFinalExitOpen = Math.max(maxFinalExitOpen, finalExitOpen);
    const trImg = trGroup.querySelector(".tractor-sprite-img");
    if (trImg) {
      const nextRun = isRunning ? "1" : "0";
      const nextMov = isMoving ? "1" : "0";
      if (trImg.dataset.running !== nextRun || trImg.dataset.moving !== nextMov) {
        trImg.dataset.running = nextRun;
        trImg.dataset.moving = nextMov;
        trImg._lastSpriteKey = "";
        lastSpriteAnimFrame = -1;
      }
    }
    trGroup.setAttribute("transform", `translate(${x} ${y}) rotate(${angle} ${ox + 895} 258)`);
  }
  document.getElementById("paint-gate")?.setAttribute("transform", `translate(0 ${-118 * maxPaintGateOpen})`);
  document.getElementById("paint-exit-gate")?.setAttribute("transform", `translate(0 ${-118 * maxPaintExitOpen})`);
  document.getElementById("final-exit-gate")?.setAttribute("transform", `translate(0 ${-118 * maxFinalExitOpen})`);
}

function updateOtkBoardAndPainter(now, line) {
  const inspectingTr = getInspectingTractor(line.id);
  const timerTestEl = document.getElementById("timer-test");
  const inspStatusEl = document.getElementById("inspection-status");
  const beaconEl = document.getElementById("otk-beacon-light");

  const testingTr = getDepartingTractors(line.id).find(t => {
    const e = Math.max(0, now - t.startedAt);
    return e >= FINAL_DRIVE_DOWN && e < FINAL_DRIVE_DOWN + FINAL_TEST && !t.inspection;
  });

  if (inspectingTr && inspectingTr.inspection) {
    const ins = inspectingTr.inspection;
    const walkDur = Number.isInteger(ins.workerPost) ? workerWalkDuration(ins.workerPost, line.id) : REPAIR_WALK_DURATION;
    if (ins.phase === "inspecting") {
      const inspDur = typeof getModelInspectionDuration === "function" ? getModelInspectionDuration() : INSPECTION_DURATION;
      const rem = Math.max(0, (ins.phaseStartedAt + inspDur) - now);
      if (timerTestEl) { timerTestEl.textContent = `Проверка ОТК: ${formatTime(rem)}`; timerTestEl.setAttribute("fill", "#e6be6a"); }
      if (inspStatusEl) inspStatusEl.textContent = "";
      if (beaconEl) beaconEl.setAttribute("fill", Math.floor(now / 260) % 2 === 0 ? "#e6be6a" : "#3a9e5d");
    } else if (ins.phase === "walkingToTractor") {
      const rem = Math.max(0, (ins.phaseStartedAt + walkDur) - now);
      if (timerTestEl) { timerTestEl.textContent = `Слесарь в пути: ${formatTime(rem)}`; timerTestEl.setAttribute("fill", "#38bdf8"); }
      if (inspStatusEl) inspStatusEl.textContent = inspectionStatusText(line.id);
      if (beaconEl) beaconEl.setAttribute("fill", Math.floor(now / 220) % 2 === 0 ? "#ef4444" : "#7f1d1d");
    } else if (ins.phase === "repairing") {
      const rem = Math.max(0, (ins.phaseStartedAt + REPAIR_DURATION) - now);
      if (timerTestEl) { timerTestEl.textContent = `Ремонт ОТК: ${formatTime(rem)}`; timerTestEl.setAttribute("fill", "#4ade80"); }
      if (inspStatusEl) inspStatusEl.textContent = inspectionStatusText(line.id);
      if (beaconEl) beaconEl.setAttribute("fill", Math.floor(now / 220) % 2 === 0 ? "#e6be6a" : "#3a9e5d");
    } else if (ins.phase === "walkingBack") {
      const rem = Math.max(0, (ins.phaseStartedAt + walkDur) - now);
      if (timerTestEl) { timerTestEl.textContent = `Возврат слесаря: ${formatTime(rem)}`; timerTestEl.setAttribute("fill", "#38bdf8"); }
      if (inspStatusEl) inspStatusEl.textContent = inspectionStatusText(line.id);
      if (beaconEl) beaconEl.setAttribute("fill", "#3a9e5d");
    } else {
      if (timerTestEl) { timerTestEl.textContent = "ОТК: обнаружен брак"; timerTestEl.setAttribute("fill", "#ff8070"); }
      if (inspStatusEl) inspStatusEl.textContent = inspectionStatusText(line.id);
      if (beaconEl) beaconEl.setAttribute("fill", Math.floor(now / 220) % 2 === 0 ? "#ef4444" : "#7f1d1d");
    }
  } else if (testingTr) {
    const rem = Math.max(0, (testingTr.startedAt + FINAL_DRIVE_DOWN + FINAL_TEST) - now);
    if (timerTestEl) { timerTestEl.textContent = `Испытания: ${formatTime(rem)}`; timerTestEl.setAttribute("fill", "#e6be6a"); }
    if (inspStatusEl) inspStatusEl.textContent = "";
    if (beaconEl) beaconEl.setAttribute("fill", Math.floor(now / 320) % 2 === 0 ? "#e6be6a" : "#3a9e5d");
  } else {
    if (timerTestEl) { timerTestEl.textContent = statusText("test", now) || "Стенд испытаний свободен"; timerTestEl.setAttribute("fill", "#e6be6a"); }
    if (inspStatusEl) inspStatusEl.textContent = "";
    if (beaconEl) beaconEl.setAttribute("fill", "#3a9e5d");
  }

  const paintWorkerGroup = document.getElementById("paint-worker-group");
  const paintWorkerImg = document.getElementById("paint-worker-img");
  if (paintWorkerGroup && paintWorkerImg) {
    const activePaintTr = getDepartingTractors(line.id).find(t => {
      if (!t.inspection || t.inspection.phase !== "complete") return false;
      const m = TRACTOR_MODELS[t.modelId] || TRACTOR_MODELS["chlmz-310"];
      const dur = typeof getModelPaintDuration === "function" ? getModelPaintDuration(t.modelId) : (m.paintDuration || FINAL_PAINT);
      const pStart = FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP + FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE;
      const el = Math.max(0, now - t.startedAt);
      return el >= pStart && el < pStart + dur;
    });
    if (activePaintTr) {
      const cyc = (now / 2600) % 1;
      const dx = cyc < 0.5 ? (-70 + cyc * 240) : (50 - (cyc - 0.5) * 240);
      const dy = Math.sin(now / 180) * 4;
      paintWorkerGroup.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      paintWorkerImg.dataset.state = cyc < 0.5 ? "paintR" : "paintL";
    } else {
      paintWorkerGroup.setAttribute("transform", "translate(0 0)");
      paintWorkerImg.dataset.state = "idle";
    }
  }
}

function updatePost2CranesAnimation(now, line) {
  const tr1 = getTractorAtPost(1, line.id);
  if (!tr1 || tr1.status !== "working") return;

  const p = Math.min(1, Math.max(0, (now - tr1.startedAt) / Math.max(1, tr1.endsAt - tr1.startedAt)));
  const st1Img = document.querySelector(`#tractor-trolley-${tr1.id} .tractor-sprite-img`);
  const nextStage = p < 0.45 ? "2.1" : (p < 0.96 ? "2.2" : "2.3");
  if (st1Img && st1Img.dataset.stage !== nextStage) st1Img.dataset.stage = nextStage;

  const engCrane = document.getElementById("engine-crane");
  const engLoad = document.getElementById("engine-load");
  const engCable = document.getElementById("engine-cable");
  const trCrane = document.getElementById("transmission-crane");
  const trLoad = document.getElementById("transmission-load");
  const trCable = document.getElementById("transmission-cable");

  if (p < 0.45) {
    triggerThrottledSound("crane", now, 1800);
    const y = -90 + 90 * (p / 0.45);
    engCrane?.setAttribute("visibility", "visible");
    engLoad?.setAttribute("visibility", "visible");
    engLoad?.setAttribute("transform", `translate(0 ${y.toFixed(1)})`);
    engCable?.setAttribute("y2", String((200 + y).toFixed(1)));
    trCrane?.setAttribute("visibility", "hidden");
    trLoad?.setAttribute("visibility", "hidden");
  } else if (p < 0.78) {
    triggerThrottledSound("crane", now, 1800);
    const y = -90 + 90 * ((p - 0.45) / 0.33);
    engCrane?.setAttribute("visibility", "hidden");
    engLoad?.setAttribute("visibility", "hidden");
    trCrane?.setAttribute("visibility", "visible");
    trCrane?.setAttribute("transform", "translate(-26 0)");
    trLoad?.setAttribute("visibility", "visible");
    trLoad?.setAttribute("transform", `translate(-26 ${y.toFixed(1)})`);
    trCable?.setAttribute("y2", String((208 + y).toFixed(1)));
  } else if (p < 0.96) {
    const dx = -26 * (1 - (p - 0.78) / 0.18);
    engCrane?.setAttribute("visibility", "hidden");
    engLoad?.setAttribute("visibility", "hidden");
    trCrane?.setAttribute("visibility", "visible");
    trCrane?.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
    trLoad?.setAttribute("visibility", "visible");
    trLoad?.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
    trCable?.setAttribute("y2", "208");
  } else {
    engCrane?.setAttribute("visibility", "hidden");
    engLoad?.setAttribute("visibility", "hidden");
    trCrane?.setAttribute("visibility", "hidden");
    trLoad?.setAttribute("visibility", "hidden");
  }
}

function updateTimers(now = performance.now()) {
  const ox = SHOP_OFFSET_X, rx = SHOP_OFFSET_X + AFTER_LINE_SHIFT;
  updateHdSpritesAnimation(now);
  updateHudAndVehicles(now);
  if (activeWorkshopId === "retrofit") { updateRetrofitAnimations(now); return; }

  const line = getLine();
  for (let i = 0; i < definitions.length; i++) {
    const info = workInfo(i, now, line.id);
    const text = info ? `${info.label}: ${formatTime(info.time)}` : "";
    const timer = document.getElementById(`timer-${i}`), status = document.getElementById(`status-${i}`);
    if (timer) timer.textContent = text;
    if (status) status.textContent = text;
    if (info && info.label === "Сборка") triggerThrottledSound((i === 0 || i === 1 || i === 3) ? "weld" : "wrench", now, 2100);
  }
   for (let i = 0; i < 5; i++) {
    const act = line.workerLogistics[i], logWorkerEl = document.getElementById(`logistics-worker-${i}`);
    if (!act || !logWorkerEl) continue;
    const p = Math.max(0, Math.min(1, (now - (act.startedAt || 0)) / Math.max(400, (act.endsAt || 0) - (act.startedAt || 0))));
    let dx = 0, dy = 0, st = "carryPartsL";
    if (p < 0.18) {
      dx = -46 * (p / 0.18); dy = 0; st = "carryPartsL";
    } else if (p < 0.38) {
      dx = -46; dy = 70 * ((p - 0.18) / 0.20); st = "carryPartsL";
    } else if (p < 0.50) {
      dx = -46 - 16 * ((p - 0.38) / 0.12); dy = 70; st = "carryPartsL";
    } else if (p < 0.62) {
      dx = -62 + 16 * ((p - 0.50) / 0.12); dy = 70; st = "walkEmptyR";
    } else if (p < 0.82) {
      dx = -46; dy = 70 * (1 - (p - 0.62) / 0.20); st = "walkEmptyR";
    } else {
      dx = -46 * (1 - (p - 0.82) / 0.18); dy = 0; st = "walkEmptyR";
    }
    const logImg = logWorkerEl.querySelector(".sprite-anim-img");
    if (logImg) logImg.dataset.state = st;
    const flipGroup = logWorkerEl.querySelector(".worker-flip-group");
    if (flipGroup) flipGroup.setAttribute("transform", "scale(1 1)");
    logWorkerEl.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
  }





  const retWorkerEl = document.getElementById("returning-worker-5");
  if (retWorkerEl && line.returningWorker) {
    const p = Math.max(0, Math.min(1, (now - line.returningWorker.startedAt) / Math.max(400, line.returningWorker.endsAt - line.returningWorker.startedAt)));
    retWorkerEl.setAttribute("transform", `translate(${((ox + 4 * 200 + 165) - (rx + 1370)) * p} 0)`);
  }
  const masterEl = document.getElementById("master-character"), masterHitbox = document.getElementById("master-hitbox");
  if (masterEl && line.masterState?.hired) {
    masterEl.setAttribute("transform", `translate(${line.masterState.x} 202)`);
    const mImg = masterEl.querySelector(".sprite-anim-img");
    if (mImg) {
      const mDir = line.masterState.dirY ? (line.masterState.dirY > 0 ? "walkD" : "walkU") : ((line.masterState.dir || 1) < 0 ? "walkL" : "walkR");
      mImg.dataset.state = line.masterState.action ? "action" : mDir;
    }
    if (masterHitbox) masterHitbox.setAttribute("x", String(line.masterState.x - 28));
  }
  const stPaint = document.getElementById("status-paint"), tmPaint = document.getElementById("timer-paint");
  if (stPaint) stPaint.textContent = statusText("paint", now);
  if (tmPaint) tmPaint.textContent = statusText("paint", now);
  document.getElementById("test-platform")?.classList.toggle("test-platform-active", Boolean(getInspectingTractor(line.id)));

  const delivering = line.trolleys.find(t => t.state === "delivering");
  if (delivering) {
    triggerThrottledSound("crane", now, 1800);
    const p = Math.min(1, Math.max(0, (now - delivering.startedAt) / Math.max(1, delivering.endsAt - delivering.startedAt)));
    const maxDx = -((rx + 1400) - (ox + 235));
    const dx = p < 0.14 ? 0 : (p < 0.86 ? maxDx * ((p - 0.14) / 0.72) : maxDx), lift = p < 0.14 ? -44 * (p / 0.14) : (p < 0.86 ? -44 : -44 * (1 - (p - 0.86) / 0.14));
    document.getElementById("delivery-crane")?.setAttribute("transform", `translate(${dx} 0)`);
    document.getElementById("delivery-trolley")?.setAttribute("transform", `translate(${dx} ${lift})`);
    document.getElementById("delivery-cable")?.setAttribute("y2", String(234 + lift));
  }
  const returning = line.trolleys.find(t => t.state === "returning");
  if (returning) {
    triggerThrottledSound("trolley", now, 1500);
    const p = Math.min(1, Math.max(0, (now - returning.startedAt) / Math.max(1, returning.endsAt - returning.startedAt)));
    document.getElementById("returning-trolley")?.setAttribute("transform", `translate(${((rx + 1380) - (ox + 835)) * p} 0)`);
  }
  for (const tr of line.activeTractors) {
    if (tr.stage === "departing" || tr.status !== "working") continue;
    const elapsed = Math.max(0, now - tr.startedAt), moveDur = tr.transportDuration || 0, trGroup = document.getElementById("tractor-trolley-" + tr.id);
    if (trGroup && moveDur > 0 && elapsed < moveDur) { triggerThrottledSound("trolley", now, 1500); trGroup.setAttribute("transform", `translate(${200 * (elapsed / moveDur)} 0)`); }
    else if (trGroup && moveDur > 0) trGroup.setAttribute("transform", "translate(200 0)");
  }
  updateRepairWorkerWalk(now, line, ox, rx);
  updateDepartingTractorsAnimations(now, line, ox);
  updateOtkBoardAndPainter(now, line);
  updatePost2CranesAnimation(now, line);

  if (line.post0.state === "working") {
    triggerThrottledSound("crane", now, 1800);
    const y = -90 + 90 * Math.min(1, Math.max(0, (now - line.post0.startedAt) / Math.max(1, line.post0.fetchDuration)));
    document.getElementById("first-cabin-load")?.setAttribute("transform", `translate(0 ${y})`);
    document.getElementById("first-cabin-cable")?.setAttribute("y2", String(174 - line.cabinsReady * 7 + y));
  }
  const tr3 = getTractorAtPost(3, line.id);
  if (tr3 && tr3.status === "working") {
    const el = Math.max(0, now - tr3.startedAt), td = tr3.transportDuration || 0, cd = tr3.cabinTransferDuration || 0;
    if (el >= td && el < td + cd) { triggerThrottledSound("crane", now, 1800); const p = (el - td) / Math.max(1, cd); const cx = p < 0.22 ? 0 : (p < 0.78 ? 559 * ((p - 0.22) / 0.56) : 559), cy = p < 0.22 ? -56 * (p / 0.22) : (p < 0.78 ? -56 : -56 + 52 * ((p - 0.78) / 0.22)); document.getElementById("crane-load")?.setAttribute("transform", `translate(${cx} ${cy})`); }
  }
}

