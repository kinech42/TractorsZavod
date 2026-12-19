/* ================= 1. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ГРАФИКИ СЦЕНЫ ================= */

function renderPost2CranesMarkup(tr, ox, craneLvl, now) {
  const p1 = Math.min(1, Math.max(0, (now - tr.startedAt) / Math.max(1, tr.endsAt - tr.startedAt)));
  const stStage = p1 < 0.45 ? "2.1" : (p1 < 0.96 ? "2.2" : "2.3");
  const isBig = tr.modelId === "chlmz-320" || tr.modelId === "chlmz-410g" || tr.modelId === "chlmz-500";
  const isTriple = tr.modelId === "chlmz-500";
  const mShift = isTriple ? -6.6 : (isBig ? 0 : 6.6);
  const engW = isTriple ? 50.6 : (isBig ? 41.8 : 36.3);
  const engX = ox + 289.5 + mShift;
  const gbxX = ox + 268.6 + mShift;

  return `
    <g id="tractor-trolley-${tr.id}">${tractor(ox + 235, false, false, false, tr.modelId, false, null, null, stStage, 0, false, false)}</g>
    <g id="engine-crane">${craneCarriageSvg(engX + engW / 2 - 13, 35, craneLvl)}<line id="engine-cable" x1="${engX + engW / 2}" y1="50" x2="${engX + engW / 2}" y2="110" stroke="#48565e" stroke-width="3"/></g>
    <g id="engine-load" transform="translate(0 -90)">
      <rect x="${engX}" y="200" width="${engW}" height="22" fill="#5a626e" stroke="#14181a" stroke-width="2"/>
      <rect x="${engX + 3.3}" y="195.5" width="5" height="5.5" fill="#858e9c" stroke="#14181a" stroke-width="1.3"/>
      <rect x="${engX + 11}" y="195.5" width="5" height="5.5" fill="#858e9c" stroke="#14181a" stroke-width="1.3"/>
      <rect x="${engX + 18.7}" y="195.5" width="5" height="5.5" fill="#858e9c" stroke="#14181a" stroke-width="1.3"/>
      <rect x="${engX + 26.4}" y="195.5" width="5" height="5.5" fill="#858e9c" stroke="#14181a" stroke-width="1.3"/>
      <rect x="${engX + 3}" y="204" width="${engW - 6}" height="4" fill="#6e7785"/>
    </g>
    <g id="transmission-crane" visibility="hidden">${craneCarriageSvg(gbxX - 2.5, 35, craneLvl)}<line id="transmission-cable" x1="${gbxX + 10.5}" y1="50" x2="${gbxX + 10.5}" y2="118" stroke="#48565e" stroke-width="3"/></g>
    <g id="transmission-load" transform="translate(-26 -90)" visibility="hidden">
      <rect x="${gbxX}" y="208" width="21" height="14" fill="#434a54" stroke="#14181a" stroke-width="2"/>
      <rect x="${gbxX + 3.3}" y="204.5" width="12" height="4" fill="#697280" stroke="#14181a" stroke-width="1.3"/>
      <line x1="${gbxX + 3}" y1="215" x2="${gbxX + 18}" y2="215" stroke="#2d333b" stroke-width="1.5"/>
    </g>
  `;
}

function renderOtkAndPaintZonesSvg(rx, mIdxLine, otkSt, otkHref, painterHref) {
  return `
    <text id="timer-test" x="${rx + 1270}" y="226" text-anchor="middle" fill="#e6be6a" font-size="13" font-weight="bold" font-family="Courier New, monospace"></text>
    <text id="inspection-status" x="${rx + 1270}" y="244" text-anchor="middle" fill="#ff8070" font-size="12" font-weight="bold" font-family="Courier New, monospace"></text>
    <text id="timer-paint" x="${rx + 1675}" y="60" fill="#e6be6a" font-size="13" font-weight="bold" font-family="Courier New, monospace"></text>
    <g id="otk-inspector-group" transform="translate(${rx + 1340} 272)">
      <image id="otk-inspector-img" class="sprite-anim-img" data-role="otk" data-state="${otkSt}" href="${otkHref}" x="-26" y="0" width="52" height="78" style="image-rendering: pixelated"/>
    </g>
    <g id="paint-worker-group" transform="translate(0 0)">
      <image id="paint-worker-img" class="sprite-anim-img" data-role="painter" data-state="idle" data-m="${mIdxLine}" href="${painterHref}" x="${rx + 1785}" y="178" width="66" height="84" style="image-rendering: pixelated"/>
    </g>
  `;
}

function renderActionBadgeSvg(groupId, textId, yOffset = -28, width = 136) {
  return `
    <g id="${groupId}" visibility="hidden" transform="translate(0 ${yOffset})">
      <rect x="${-width / 2}" y="-14" width="${width}" height="20" rx="4" fill="#0f172a" fill-opacity="0.92" stroke="#38bdf8" stroke-width="1.5"/>
      <text id="${textId}" x="0" y="0" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="bold" font-family="Courier New, monospace"></text>
    </g>
  `;
}
/* ================= 2. ОСНОВНАЯ ФУНКЦИЯ ОТРИСОВКИ SVG-СЦЕНЫ АКТИВНОЙ ЛИНИИ ================= */
function renderScene() {
  const scene = document.getElementById("scene");
  if (!scene) return;

  if (activeWorkshopId === "retrofit" && typeof renderRetrofitScene === "function") {
    renderRetrofitScene(scene);
    if (typeof updateTimers === "function") updateTimers(performance.now());
    return;
  }

  const now = performance.now();
  const line = getLine();
  const model = getLineModel(line.id);
  const lineIdx = WORKSHOPS_CONFIG.findIndex(w => w.id === line.id) + 1;
  const S = window.CHTMZ_SPRITES;

  const ox = SHOP_OFFSET_X;
  const rx = SHOP_OFFSET_X + AFTER_LINE_SHIFT;
  const depotCount = line.trolleys.filter(t => t.state === "depot").length;
  const craneLvl = line.equipment.craneLevel || 1;
  const rackCap = getRackCapacity(line.id);
  const primerBody = model.visual.primerColor;
  const hasCage = model.visual.hasSafetyCage;

  let html = `
    <defs>
      ${pixelDefs()}
      <clipPath id="exit-clip"><rect x="0" y="0" width="${rx + 2228}" height="450"/></clipPath>
      <clipPath id="gate-clip"><rect x="0" y="80" width="320" height="340"/></clipPath>
    </defs>
    ${typeof shopVerticalExtensionSvg === "function" ? shopVerticalExtensionSvg(line.id) : ""}
    ${factoryBackdrop(model.name, lineIdx, line.id)}
    ${supplyGateSvg()}
    ${postStationsBackdrop()}
    ${craneBridgeSvg(craneLvl)}
    <rect x="${ox + 210}" y="270" width="${760 + AFTER_LINE_SHIFT}" height="8" fill="#232b30"/>
    <line x1="${ox + 210}" y1="278" x2="${rx + 970}" y2="278" stroke="#6c7b82" stroke-width="2"/>
  `;
  definitions.forEach((post, i) => {
    const px = ox + i * 200;
    html += `
      <line x1="${px}" y1="75" x2="${px}" y2="270" stroke="#48565e" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="${px + 154}" y="132" width="38" height="38" rx="2" fill="#181e21" stroke="#6c7b82" stroke-width="1.5"/>
      <text x="${px + 173}" y="150" text-anchor="middle" fill="#ffd97d" font-size="14" font-weight="bold" font-family="Courier New, monospace">${i + 1}</text>
      <text x="${px + 173}" y="163" text-anchor="middle" fill="#9eb0b8" font-size="9" font-weight="bold" font-family="Courier New, monospace">ПОСТ</text>
      <text id="timer-${i}" x="${px + 173}" y="183" text-anchor="middle" fill="#ff8070" font-size="10" font-weight="bold" font-family="Courier New, monospace"></text>
      ${postLogisticsZoneSvg(i, getPostRackCount(i, line.id), rackCap, line.postContainers[i])}
    `;
  });

  html += `
    <g aria-label="Продолжение пути тележки">
      <rect x="${rx + 970}" y="270" width="560" height="8" fill="#232b30"/>
      <line x1="${rx + 970}" y1="278" x2="${rx + 1530}" y2="278" stroke="#6c7b82" stroke-width="2"/>
    </g>
    <g aria-label="Отстойник для тележек">
      <rect x="${rx + 1365}" y="135" width="185" height="135" fill="#2e383d" stroke="#14181a" stroke-width="3"/>
      <path d="M${rx + 1365} 168 H${rx + 1550}" stroke="#14181a" stroke-width="2"/>
      <text x="${rx + 1380}" y="157" fill="#e6be6a" font-size="13" font-weight="bold" font-family="Courier New, monospace">Отстойник: ${depotCount}/${MAX_TROLLEYS}</text>
    </g>
  `;
  html += cabinStand();

  for (let c = 0; c < line.cabinsReady; c++) html += cabin(ox + 75 + c * 3, 174 - c * 7, primerBody, false, hasCage, line.modelId);
  if (line.cabinsReady > 0) html += `<text x="${ox + 68}" y="290" fill="#d9b25f" font-size="11" font-weight="bold" font-family="Courier New, monospace">Кабин: ${line.cabinsReady}/${MAX_READY_CABINS}</text>`;

  if (line.post0.state === "working") {
    const stackOffset = line.cabinsReady * 7;
    html += `
      ${craneCarriageSvg(ox + 89, 35, craneLvl)}
      <line id="first-cabin-cable" x1="${ox + 102}" y1="50" x2="${ox + 102}" y2="84" stroke="#48565e" stroke-width="3"/>
      <g id="first-cabin-load" transform="translate(0 -90)">${cabin(ox + 75 + line.cabinsReady * 3, 174 - stackOffset, primerBody, false, hasCage, line.modelId)}</g>
    `;
  }

  const tr3 = getTractorAtPost(3, line.id);
  const post4Working = tr3 && tr3.status === "working";
  const elapsed4 = post4Working ? now - tr3.startedAt : 0;
  const transport4 = post4Working ? (tr3.transportDuration || 0) : 0;
  const cabinMove4 = post4Working ? (tr3.cabinTransferDuration || 0) : 0;

  if (post4Working && elapsed4 < transport4) {
    html += cabin(ox + 75 + line.cabinsReady * 3, 174 - line.cabinsReady * 7, primerBody, false, hasCage, line.modelId);
  }
  if (post4Working && elapsed4 >= transport4 && elapsed4 < transport4 + cabinMove4) {
    html += `<g id="crane-load">${craneCarriageSvg(ox + 89, 35, craneLvl)}<line x1="${ox + 102}" y1="50" x2="${ox + 102}" y2="174" stroke="#48565e" stroke-width="3"/>${cabin(ox + 75, 174, primerBody, false, hasCage, line.modelId)}</g>`;
  }

  if (line.trolleys.some(t => t.state === "ready") && !getTractorAtPost(1, line.id)) html += trolley(ox + 235);
  line.trolleys.filter(t => t.state === "freeAtEnd").forEach((_, idx) => { html += trolley(ox + 835, -idx * 8); });

  for (const tr of line.activeTractors) {
    if (tr.stage === "departing") continue;
    if (tr.stage === 1 && tr.status === "working") { html += renderPost2CranesMarkup(tr, ox, craneLvl, now); continue; }
    const baseX = tr.status === "working" && tr.stage >= 2 ? ox + 235 + (tr.stage - 2) * 200 : ox + 235 + (tr.stage - 1) * 200;
    const hasRadiator = tr.stage > 2 || (tr.stage === 2 && tr.status === "done");
    const hasCabin = tr.stage > 3 || (tr.stage === 3 && (tr.status === "done" || now - tr.startedAt >= (tr.transportDuration || 0) + (tr.cabinTransferDuration || 0)));
    const hasWheels = tr.stage === 4 && tr.status === "done";
    html += `<g id="tractor-trolley-${tr.id}">${tractor(baseX, hasRadiator, hasCabin, hasWheels, tr.modelId, false, null, null, null, 0, false, false)}</g>`;
  }
  const manualTrolleyReturn = (line.equipment.trolleyLevel || 1) < 4;
  line.trolleys.filter(t => t.state === "depot").forEach((_, idx) => { html += trolley(rx + 1400, 8 - idx * 10); });
  if (line.trolleys.some(t => t.state === "delivering")) {
    html += `<g id="delivery-crane">${craneCarriageSvg(rx + 1447, 35, craneLvl)}<line id="delivery-cable" x1="${rx + 1460}" y1="50" x2="${rx + 1460}" y2="238" stroke="#48565e" stroke-width="3"/></g><g id="delivery-trolley">${trolley(rx + 1400)}</g>`;
  }
  if (line.trolleys.some(t => t.state === "returning")) {
    html += `<g id="returning-trolley">${trolley(ox + 835)}${manualTrolleyReturn ? worker(ox + 805, true, line.workers.at(4), false, 204, "", "walkR") : ""}</g>`;
  }
  if (line.returningWorker) {
    const canRankUp5 = typeof isWorkerReadyForRankUp === "function" && isWorkerReadyForRankUp(4, line.id);
    const rwStartX = line.returningWorker.startX ?? (rx + 1370);
    html += `<g id="returning-worker-5">${worker(rwStartX, true, line.workers[4], canRankUp5, 204, "", "walkEmptyL")}</g>`;
  }

  let departingTractorsMarkup = "";
  for (const tr of getDepartingTractors(line.id)) departingTractorsMarkup += `<g id="departing-tractor-${tr.id}">${tractor(ox + 835, true, true, true, tr.modelId, Boolean(tr.isPainted))}</g>`;

  html += `
    <rect x="${rx + 1570}" y="258" width="930" height="18" fill="#232b30"/>
    <path d="M${rx + 1580} 267 H${rx + 2500}" stroke="#9c701c" stroke-width="2" stroke-dasharray="22 12"/>
    <g aria-label="Спуск на испытательную площадку"><path d="M${rx + 845} 258 H${rx + 960} L${rx + 1160} 350 H${rx + 845} Z" fill="#2d363b" stroke="#14181a" stroke-width="4"/><path d="M${rx + 845} 258 H${rx + 960} L${rx + 1160} 350" fill="none" stroke="#9c6d1c" stroke-width="7"/></g>
    <g id="test-platform" aria-label="Испытательная платформа"><rect x="${rx + 1175}" y="374" width="190" height="46" fill="#1b2226" stroke="#0d1114" stroke-width="3"/><path d="M${rx + 1355} 350 V318 H${rx + 1378} V350" fill="none" stroke="#9c6d1c" stroke-width="3"/><rect x="${rx + 1352}" y="302" width="24" height="18" fill="#182024" stroke="#0d1114" stroke-width="2"/><rect id="otk-beacon-light" x="${rx + 1355}" y="305" width="18" height="12" fill="#3a9e5d"/><rect x="${rx + 1160}" y="350" width="220" height="24" fill="#293238" stroke="#14181a" stroke-width="3"/><path d="M${rx + 1160} 350 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q20 -12 40 0" fill="none" stroke="#9c6d1c" stroke-width="6"/></g>
    <g aria-label="Подъём к покрасочной камере"><path d="M${rx + 1380} 350 L${rx + 1570} 258 H${rx + 1660} V350 Z" fill="#2d363b" stroke="#14181a" stroke-width="4"/><path d="M${rx + 1380} 350 L${rx + 1570} 258 H${rx + 1660}" fill="none" stroke="#9c6d1c" stroke-width="7"/></g>
    <g aria-label="Покрасочная камера"><rect x="${rx + 1720}" y="72" width="22" height="33" fill="#323d42" stroke="#14181a" stroke-width="2"/><rect x="${rx + 1910}" y="72" width="22" height="33" fill="#323d42" stroke="#14181a" stroke-width="2"/><rect x="${rx + 1742}" y="80" width="168" height="12" fill="#3b474d" stroke="#14181a" stroke-width="2"/><rect x="${rx + 1660}" y="105" width="340" height="153" fill="#3c494f" stroke="#14181a" stroke-width="4"/><text x="${rx + 1715}" y="130" font-size="15" font-weight="bold" fill="#e6be6a" font-family="Courier New, monospace">Покрасочная камера</text><rect x="${rx + 1660}" y="138" width="18" height="120" fill="#181e21"/><g id="paint-gate"><rect x="${rx + 1678}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/></g><g id="paint-exit-gate"><rect x="${rx + 1980}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/></g></g>
    <g aria-label="Выездной бокс"><rect x="${rx + 2210}" y="105" width="290" height="153" fill="#47362b" stroke="#1c1510" stroke-width="4"/><path d="M${rx + 2200} 105 L${rx + 2240} 78 H${rx + 2500} V105 Z" fill="#2b2019" stroke="#140f0c" stroke-width="4"/><text x="${rx + 2280}" y="130" font-size="15" font-weight="bold" fill="#e6be6a" font-family="Courier New, monospace">Выездной бокс</text><rect x="${rx + 2210}" y="138" width="18" height="120" fill="#181e21"/><g id="final-exit-gate"><rect x="${rx + 2228}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/></g></g>
    <g clip-path="url(#exit-clip)">${departingTractorsMarkup}</g>
  `;

  if (typeof isTruckVisibleOnLine === "function" ? isTruckVisibleOnLine(line.id) : truckState.phase !== "absent") html += `<g clip-path="url(#gate-clip)">${deliveryTruckSvg(truckState.x, truckState.cargo.length)}</g>`;
  if (typeof isForkliftVisibleOnLine === "function" ? isForkliftVisibleOnLine(line.id) : (forkliftState.action === "idle" || forkliftState.targetLineId === line.id)) html += forkliftSvg(forkliftState.x, forkliftState.dir, forkliftState.carrying);

  const inspectingTr = getInspectingTractor(line.id);
  const isReturningTrolley5 = manualTrolleyReturn && line.trolleys.some(t => t.state === "returning");
  for (let i = 0; i < 5; i++) {
    if (i === 4 && (line.returningWorker || isReturningTrolley5)) continue;
    const canRankUp = typeof isWorkerReadyForRankUp === "function" && isWorkerReadyForRankUp(i, line.id);
    const postWorkerX = (i === 0 && line.post0.state === "working") ? (ox + 128) : (ox + i * 200 + 165);
    if (isWorkerAtRepair(i, line.id)) {
      const ph = inspectingTr?.inspection?.phase;
      const st = ph === "repairing" ? "work" : (ph === "walkingBack" ? "walkL" : "walkR");
      html += `<g id="inspection-repair-worker">${worker(postWorkerX, ph === "repairing", line.workers[i], canRankUp, 204, "repair-worker", st)}</g>`;
      continue;
    }
    if (line.workerLogistics[i]) {
      const logPhase = line.workerLogistics[i].phase;
      const logPose = logPhase === "toRack" ? "walkEmptyL" : (logPhase === "fromRack" ? "carryPartsR" : "work");
      html += `<g id="logistics-worker-${i}">${worker(postWorkerX, true, line.workers[i], canRankUp, 204, "", logPose)}</g>`;
      continue;
    }
    let isActivelyWorking = i === 0 ? (line.post0.state === "working" && (now - line.post0.startedAt >= (line.post0.fetchDuration || 0))) : false;
    if (i > 0) { const tr = getTractorAtPost(i, line.id); if (tr && tr.status === "working") isActivelyWorking = now - tr.startedAt >= (tr.transportDuration || 0) + (tr.cabinTransferDuration || 0); }
    html += worker(postWorkerX, isActivelyWorking, line.workers[i], canRankUp);
  }

  let foremanX = ox + 1025, foremanAssisting = false;
  if (line.foremanState.hired) {
    if (line.foremanState.assistingPost !== null) { foremanX = ox + line.foremanState.assistingPost * 200 + 135; foremanAssisting = isPostWorking(line.foremanState.assistingPost, line.id); }
    html += foremanSvg(foremanX, foremanAssisting, line.foremanState.rank);
  }
  if (line.masterState.hired) {
    html += masterSvg(line.masterState.x, line.masterState.dir, line.masterState.level);
    html += `<g transform="translate(${line.masterState.x} 202)">${renderActionBadgeSvg("master-action-badge", "master-badge-text", -18, 128)}</g>`;
  }

  const otkSt = inspectingTr?.inspection?.phase === "inspecting" ? "inspect" : "idle";
  const otkHref = S ? S.getFrame("otk", otkSt, 0) : "";
  const mIdxLine = Math.max(0, lineIdx - 1);
  const painterHref = S ? S.getFrame("painter", "idle", 0, { m: mIdxLine }) : "";
  html += renderOtkAndPaintZonesSvg(rx, mIdxLine, otkSt, otkHref, painterHref);

  for (let i = 0; i < definitions.length; i++) {
    const workerHitboxX = (i === 0 && line.post0.state === "working") ? (ox + 98) : (ox + i * 200 + 135);
    html += `<rect class="post-hitbox" data-post="${i}" x="${ox + i * 200}" y="75" width="200" height="270"/>`;
    html += `<rect class="post-hitbox" data-post="worker-${i}" x="${workerHitboxX}" y="190" width="60" height="90"/>`;
  }
  if (line.foremanState.hired) html += `<rect class="post-hitbox" data-post="foreman" x="${foremanX - 28}" y="185" width="56" height="95"/>`;
  if (line.masterState.hired) html += `<rect id="master-hitbox" class="post-hitbox" data-post="master" x="${line.masterState.x - 28}" y="185" width="56" height="95"/>`;
  html += `<rect class="post-hitbox" data-post="test" x="${rx + 1150}" y="250" width="240" height="130"/>`;
  html += `<rect class="post-hitbox" data-post="paint" x="${rx + 1660}" y="105" width="340" height="153"/>`;
  const exc = incomeState?.excursion;
  if (exc?.active && exc.currentLineId === line.id && typeof excursionGroupSvg === "function") {
    html += excursionGroupSvg(exc.x);
    html += `<g transform="translate(${exc.x} 364)">${renderActionBadgeSvg("excursion-action-badge", "excursion-badge-text", -18, 142)}</g>`;
  }
  scene.innerHTML = html;
  if (typeof updateTimers === "function") updateTimers(now);
}

