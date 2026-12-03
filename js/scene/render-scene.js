/* ================= 1. ОТРИСОВКА СЦЕНЫ ЦЕХА ДООСНАЩЕНИЯ В МРАЧНОМ СОВЕТСКОМ СТИЛЕ ================= */
function renderRetrofitScene(scene) {
  if (!scene || !retrofitShop) return;

  const ox = SHOP_OFFSET_X;
  const rackUsed = getRetrofitRackCount();
  const rackCap = getRetrofitRackCapacity();
  const bayCoords = [ox + 135, ox + 735];

  let html = `
    <defs>
      ${pixelDefs()}
      <clipPath id="gate-clip">
        <rect x="18" y="80" width="295" height="310"/>
      </clipPath>
    </defs>
    ${typeof shopVerticalExtensionSvg === "function" ? shopVerticalExtensionSvg("retrofit") : ""}
    ${factoryBackdrop("ДООСНАЩЕНИЕ", "Д", "retrofit")}
    ${supplyGateSvg()}
    ${craneBridgeSvg(2)}

    <!-- Индустриальный стеллаж модулей навески у входа в цех -->
    <g transform="translate(${ox + 20} 135)">
      <rect x="0" y="0" width="76" height="123" fill="#1b2226" stroke="#14181a" stroke-width="3"/>
      <line x1="0" y1="41" x2="76" y2="41" stroke="#48565e" stroke-width="2"/>
      <line x1="0" y1="82" x2="76" y2="82" stroke="#48565e" stroke-width="2"/>
      <rect x="10" y="14" width="24" height="22" fill="#3b474d" stroke="#14181a" stroke-width="1.5"/>
      <rect x="40" y="16" width="26" height="20" fill="#7d4e18" stroke="#14181a" stroke-width="1.5"/>
      <rect x="12" y="54" width="52" height="22" fill="#3a434a" stroke="#14181a" stroke-width="1.5"/>
      <rect x="-4" y="-26" width="84" height="20" fill="#181e21" stroke="#48565e" stroke-width="1.5"/>
      <text x="38" y="-12" text-anchor="middle" fill="#e6be6a" font-size="10" font-weight="bold" font-family="Courier New, monospace">
        МОД: ${rackUsed}/${rackCap}
      </text>
    </g>
  `;

  retrofitShop.bays.forEach((bay, idx) => {
    const bx = bayCoords[idx];
    const isWorking = bay.status === "working";
    const borderColor = !bay.unlocked ? "#48565e" : isWorking ? "#e6be6a" : "#6c7b82";

    html += `
      <g>
        <rect x="${bx - 15}" y="78" width="320" height="192" fill="rgba(20, 26, 29, 0.45)" stroke="${borderColor}" stroke-width="2" stroke-dasharray="${bay.unlocked ? "none" : "8 6"}"/>
        <rect x="${bx - 5}" y="84" width="110" height="22" fill="#181e21" stroke="#6c7b82" stroke-width="1.5"/>
        <text x="${bx + 50}" y="99" text-anchor="middle" fill="#e6be6a" font-size="11" font-weight="bold" font-family="Courier New, monospace">
          СТАПЕЛЬ №${idx + 1}
        </text>
        <text id="bay-timer-${idx}" x="${bx + 115}" y="99" fill="#ff8070" font-size="11" font-weight="bold" font-family="Courier New, monospace"></text>

        <rect x="${bx + 275}" y="92" width="16" height="178" fill="#283136" stroke="#14181a" stroke-width="2"/>
        <path d="M${bx + 275} 112 H${bx + 95} V124 H${bx + 275} Z" fill="#3b474d" stroke="#14181a" stroke-width="2"/>
        <line x1="${bx + 135}" y1="124" x2="${bx + 135}" y2="${isWorking ? 168 : 146}" stroke="#6c7b82" stroke-width="2.5"/>
      </g>
    `;

    if (bay.unlocked && isWorking && bay.tractor && typeof tractor === "function") {
      html += tractor(bx + 65, true, true, true, bay.tractor.modelId, true, bay.selectedFront, bay.selectedRear);
    }

    html += `<rect class="post-hitbox" data-post="bay-${idx}" x="${bx - 15}" y="78" width="320" height="192"/>`;

    if (bay.unlocked && bay.worker?.hired && typeof worker === "function") {
      const wx = bx + 245;
      const canRankUp = bay.worker.rank < 4 && bay.worker.builtCount >= RANK_CONFIG[bay.worker.rank].nextExp;
      html += worker(wx, isWorking, bay.worker, canRankUp);
      html += `<rect class="post-hitbox" data-post="rworker-${idx}" x="${wx - 30}" y="190" width="60" height="90"/>`;
    }
  });

  if (truckState.phase !== "absent") {
    html += `<g clip-path="url(#gate-clip)">${deliveryTruckSvg(truckState.x, truckState.cargo.length)}</g>`;
  }

  const showForkliftHere = forkliftState.action === "idle" ||
    forkliftState.action === "toTruck" ||
    forkliftState.targetLineId === "retrofit";
  if (showForkliftHere) {
    html += forkliftSvg(forkliftState.x, forkliftState.dir, forkliftState.carrying);
  }

  if (incomeState?.excursion?.active && typeof excursionGroupSvg === "function") {
    html += excursionGroupSvg(incomeState.excursion.x);
  }

  scene.innerHTML = html;
}
/* ================= 2. ОСНОВНАЯ ФУНКЦИЯ ОТРИСОВКИ SVG-СЦЕНЫ АКТИВНОЙ ЛИНИИ ================= */
function renderScene() {
  const scene = document.getElementById("scene");
  if (!scene) return;

  if (activeWorkshopId === "retrofit") {
    renderRetrofitScene(scene);
    return;
  }

  const now = performance.now();
  const line = getLine();
  const model = getLineModel(line.id);
  const lineIdx = WORKSHOPS_CONFIG.findIndex(w => w.id === line.id) + 1;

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
      <clipPath id="exit-clip">
        <rect x="0" y="0" width="${rx + 2228}" height="450"/>
      </clipPath>
      <clipPath id="gate-clip">
        <rect x="18" y="80" width="295" height="310"/>
      </clipPath>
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
      <text x="${px + 173}" y="150" text-anchor="middle" fill="#ffd97d" font-size="14" font-weight="bold" font-family="Courier New, monospace">
        ${i + 1}
      </text>
      <text x="${px + 173}" y="163" text-anchor="middle" fill="#9eb0b8" font-size="9" font-weight="bold" font-family="Courier New, monospace">
        ПОСТ
      </text>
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
      <text x="${rx + 1380}" y="157" fill="#e6be6a" font-size="13" font-weight="bold" font-family="Courier New, monospace">
        Отстойник: ${depotCount}/${MAX_TROLLEYS}
      </text>
    </g>
  `;

  html += cabinStand();

  for (let c = 0; c < line.cabinsReady; c++) {
    html += cabin(ox + 75 + c * 3, 174 - c * 7, primerBody, false, hasCage);
  }

  if (line.cabinsReady > 0) {
    html += `<text x="${ox + 68}" y="290" fill="#d9b25f" font-size="11" font-weight="bold" font-family="Courier New, monospace">Кабин: ${line.cabinsReady}/${MAX_READY_CABINS}</text>`;
  }
  if (line.post0.state === "working") {
    const stackOffset = line.cabinsReady * 7;
    html += `
      ${craneCarriageSvg(ox + 89, 35, craneLvl)}
      <line id="first-cabin-cable" x1="${ox + 102}" y1="50" x2="${ox + 102}" y2="84" stroke="#48565e" stroke-width="3"/>
      <g id="first-cabin-load" transform="translate(0 -90)">
        ${cabin(ox + 75 + line.cabinsReady * 3, 174 - stackOffset, primerBody, false, hasCage)}
      </g>
    `;
  }

  const tr3 = getTractorAtPost(3, line.id);
  const post4Working = tr3 && tr3.status === "working";
  const elapsed4 = post4Working ? now - tr3.startedAt : 0;
  const transport4 = post4Working ? (tr3.transportDuration || 0) : 0;
  const cabinMove4 = post4Working ? (tr3.cabinTransferDuration || 0) : 0;

  if (post4Working && elapsed4 < transport4) {
    html += cabin(ox + 75 + line.cabinsReady * 3, 174 - line.cabinsReady * 7, primerBody, false, hasCage);
  }

  if (post4Working && elapsed4 >= transport4 && elapsed4 < transport4 + cabinMove4) {
    html += `
      <g id="crane-load">
        ${craneCarriageSvg(ox + 89, 35, craneLvl)}
        <line x1="${ox + 102}" y1="50" x2="${ox + 102}" y2="174" stroke="#48565e" stroke-width="3"/>
        ${cabin(ox + 75, 174, primerBody, false, hasCage)}
      </g>
    `;
  }

  if (line.trolleys.some(t => t.state === "ready") && !getTractorAtPost(1, line.id)) {
    html += trolley(ox + 235);
  }

  line.trolleys.filter(t => t.state === "freeAtEnd").forEach((_, idx) => {
    html += trolley(ox + 835, -idx * 8);
  });

  for (const tr of line.activeTractors) {
    if (tr.stage === "departing") continue;

    if (tr.stage === 1 && tr.status === "working") {
      html += `
        ${trolley(ox + 235)}
        <rect x="${ox + 235}" y="222" width="120" height="16" fill="#283036"/>
        <g id="engine-crane">${craneCarriageSvg(ox + 306, 35, craneLvl)}<line id="engine-cable" x1="${ox + 319}" y1="50" x2="${ox + 319}" y2="102" stroke="#48565e" stroke-width="3"/></g>
        <g id="engine-load" transform="translate(0 -90)"><rect x="${ox + 290}" y="192" width="58" height="30" fill="#7d261d" stroke="#181211" stroke-width="3"/></g>
        <g id="transmission-crane" visibility="hidden">${craneCarriageSvg(ox + 263, 35, craneLvl)}<line id="transmission-cable" x1="${ox + 276}" y1="50" x2="${ox + 276}" y2="119" stroke="#48565e" stroke-width="3"/></g>
        <g id="transmission-load" transform="translate(0 -90)" visibility="hidden"><rect x="${ox + 262}" y="209" width="28" height="13" fill="#3a434a" stroke="#14181a" stroke-width="2"/></g>
      `;
      continue;
    }

    const isMoving = tr.status === "working" && now - tr.startedAt < tr.transportDuration;
    const baseX = tr.status === "working" && tr.stage >= 2
      ? ox + 235 + (tr.stage - 2) * 200
      : ox + 235 + (tr.stage - 1) * 200;

    const hasRadiator = tr.stage > 2 || (tr.stage === 2 && tr.status === "done");
    const hasCabin = tr.stage > 3 || (tr.stage === 3 && (tr.status === "done" || now - tr.startedAt >= (tr.transportDuration || 0) + (tr.cabinTransferDuration || 0)));
    const hasWheels = tr.stage === 4 && (!isMoving || tr.status === "done");

    html += `<g id="tractor-trolley-${tr.id}">${trolley(baseX)}${tractor(baseX, hasRadiator, hasCabin, hasWheels, tr.modelId, false)}</g>`;
  }

  line.trolleys.filter(t => t.state === "depot").forEach((_, idx) => { html += trolley(rx + 1400, -idx * 10); });

  if (line.trolleys.some(t => t.state === "delivering")) {
    html += `<g id="delivery-crane">${craneCarriageSvg(rx + 1447, 35, craneLvl)}<line id="delivery-cable" x1="${rx + 1460}" y1="50" x2="${rx + 1460}" y2="238" stroke="#48565e" stroke-width="3"/></g><g id="delivery-trolley">${trolley(rx + 1400)}</g>`;
  }

  if (line.trolleys.some(t => t.state === "returning")) {
    const selfPropelled = (line.equipment.trolleyLevel || 1) >= 4;
    html += `<g id="returning-trolley">${trolley(ox + 835)}${selfPropelled ? "" : worker(ox + 805, true, line.workers.at(4), false)}</g>`;
  }
  let departingTractorsMarkup = "";
  for (const tr of getDepartingTractors(line.id)) {
    departingTractorsMarkup += `<g id="departing-tractor-${tr.id}">${tractor(ox + 835, true, true, true, tr.modelId, Boolean(tr.isPainted))}</g>`;
  }

  html += `
    <rect x="${rx + 1570}" y="258" width="930" height="18" fill="#232b30"/>
    <path d="M${rx + 1580} 267 H${rx + 2500}" stroke="#9c701c" stroke-width="2" stroke-dasharray="22 12"/>

    <g aria-label="Спуск на испытательную площадку">
      <path d="M${rx + 845} 258 H${rx + 960} L${rx + 1160} 350 H${rx + 845} Z" fill="#2d363b" stroke="#14181a" stroke-width="4"/>
      <line x1="${rx + 905}" y1="262" x2="${rx + 905}" y2="350" stroke="#1e2428" stroke-width="4"/>
      <line x1="${rx + 960}" y1="262" x2="${rx + 960}" y2="350" stroke="#1e2428" stroke-width="4"/>
      <line x1="${rx + 1055}" y1="304" x2="${rx + 1055}" y2="350" stroke="#1e2428" stroke-width="4"/>
      <path d="M${rx + 845} 258 H${rx + 960} L${rx + 1160} 350" fill="none" stroke="#9c6d1c" stroke-width="7"/>
    </g>

    <g id="test-platform" aria-label="Испытательная платформа">
      <rect x="${rx + 1175}" y="374" width="190" height="46" fill="#1b2226" stroke="#0d1114" stroke-width="3"/>
      <line x1="${rx + 1175}" y1="396" x2="${rx + 1365}" y2="396" stroke="#2d383e" stroke-width="2"/>
      <path d="M${rx + 1355} 350 V318 H${rx + 1378} V350" fill="none" stroke="#9c6d1c" stroke-width="3"/>
      <rect x="${rx + 1352}" y="302" width="24" height="18" fill="#182024" stroke="#0d1114" stroke-width="2"/>
      <rect x="${rx + 1355}" y="305" width="18" height="12" fill="#3a9e5d"/>
      <rect x="${rx + 1160}" y="350" width="220" height="24" fill="#293238" stroke="#14181a" stroke-width="3"/>
      <circle cx="${rx + 1195}" cy="355" r="7" fill="#12171a" stroke="#6c7b82" stroke-width="2"/>
      <circle cx="${rx + 1215}" cy="355" r="7" fill="#12171a" stroke="#6c7b82" stroke-width="2"/>
      <circle cx="${rx + 1325}" cy="355" r="7" fill="#12171a" stroke="#6c7b82" stroke-width="2"/>
      <circle cx="${rx + 1345}" cy="355" r="7" fill="#12171a" stroke="#6c7b82" stroke-width="2"/>
      <path d="M${rx + 1160} 350 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q15 -12 30 0 q20 -12 40 0" fill="none" stroke="#9c6d1c" stroke-width="6"/>
    </g>

    <g aria-label="Подъём к покрасочной камере">
      <path d="M${rx + 1380} 350 L${rx + 1570} 258 H${rx + 1660} V350 Z" fill="#2d363b" stroke="#14181a" stroke-width="4"/>
      <line x1="${rx + 1480}" y1="304" x2="${rx + 1480}" y2="350" stroke="#1e2428" stroke-width="4"/>
      <line x1="${rx + 1570}" y1="262" x2="${rx + 1570}" y2="350" stroke="#1e2428" stroke-width="4"/>
      <path d="M${rx + 1380} 350 L${rx + 1570} 258 H${rx + 1660}" fill="none" stroke="#9c6d1c" stroke-width="7"/>
    </g>

    <g aria-label="Покрасочная камера">
      <rect x="${rx + 1720}" y="72" width="22" height="33" fill="#323d42" stroke="#14181a" stroke-width="2"/>
      <rect x="${rx + 1715}" y="68" width="32" height="6" fill="#1e2529"/>
      <rect x="${rx + 1910}" y="72" width="22" height="33" fill="#323d42" stroke="#14181a" stroke-width="2"/>
      <rect x="${rx + 1905}" y="68" width="32" height="6" fill="#1e2529"/>
      <rect x="${rx + 1742}" y="80" width="168" height="12" fill="#3b474d" stroke="#14181a" stroke-width="2"/>
      <rect x="${rx + 1660}" y="105" width="340" height="153" fill="#3c494f" stroke="#14181a" stroke-width="4"/>
      <path d="M${rx + 1720} 142 V254 M${rx + 1760} 142 V254 M${rx + 1800} 142 V254 M${rx + 1840} 142 V254 M${rx + 1920} 142 V254 M${rx + 1960} 142 V254" stroke="#2d383d" stroke-width="2"/>
      <rect x="${rx + 1730}" y="155" width="54" height="28" fill="#293338" stroke="#14181a" stroke-width="2"/>
      <path d="M${rx + 1735} 162 H${rx + 1779} M${rx + 1735} 169 H${rx + 1779} M${rx + 1735} 176 H${rx + 1779}" stroke="#14181a" stroke-width="1.5"/>
      <rect x="${rx + 1674}" y="114" width="12" height="14" fill="#9c6d1c" stroke="#14181a" stroke-width="1.5"/>
      <text x="${rx + 1715}" y="130" font-size="15" font-weight="bold" fill="#e6be6a" font-family="Courier New, monospace">Покрасочная камера</text>
      <rect x="${rx + 1660}" y="138" width="18" height="120" fill="#181e21"/>
      <g id="paint-gate"><rect x="${rx + 1678}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/><path d="M${rx + 1678} 165 H${rx + 1698} M${rx + 1678} 192 H${rx + 1698} M${rx + 1678} 219 H${rx + 1698}" stroke="#14181a" stroke-width="2"/></g>
      <g id="paint-exit-gate"><rect x="${rx + 1980}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/><path d="M${rx + 1980} 165 H${rx + 2000} M${rx + 1980} 192 H${rx + 2000} M${rx + 1980} 219 H${rx + 2000}" stroke="#14181a" stroke-width="2"/></g>
    </g>

    <g aria-label="Выездной бокс">
      <rect x="${rx + 2210}" y="105" width="290" height="153" fill="#47362b" stroke="#1c1510" stroke-width="4"/>
      <path d="M${rx + 2200} 105 L${rx + 2240} 78 H${rx + 2500} V105 Z" fill="#2b2019" stroke="#140f0c" stroke-width="4"/>
      <text x="${rx + 2280}" y="130" font-size="15" font-weight="bold" fill="#e6be6a" font-family="Courier New, monospace">Выездной бокс</text>
      <rect x="${rx + 2210}" y="138" width="18" height="120" fill="#181e21"/>
      <g id="final-exit-gate"><rect x="${rx + 2228}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/><path d="M${rx + 2228} 165 H${rx + 2248} M${rx + 2228} 192 H${rx + 2248} M${rx + 2228} 219 H${rx + 2248}" stroke="#14181a" stroke-width="2"/></g>
    </g>

    <g clip-path="url(#exit-clip)">${departingTractorsMarkup}</g>
  `;
  if (truckState.phase !== "absent") {
    html += `<g clip-path="url(#gate-clip)">${deliveryTruckSvg(truckState.x, truckState.cargo.length)}</g>`;
  }

  const showForkliftHere = forkliftState.action === "idle" ||
    forkliftState.action === "toTruck" ||
    forkliftState.targetLineId === line.id;
  if (showForkliftHere) {
    html += forkliftSvg(forkliftState.x, forkliftState.dir, forkliftState.carrying);
  }

  const inspectingTr = getInspectingTractor(line.id);
  for (let i = 0; i < 5; i++) {
    if (i === 4 && (line.equipment.trolleyLevel || 1) < 4 && line.trolleys.some(t => t.state === "returning")) continue;
    const canRankUp = isWorkerReadyForRankUp(i, line.id);
    const postWorkerX = ox + i * 200 + 165;

    if (i === 4 && line.returningWorker) {
      html += `<g id="returning-worker-5">${worker(rx + 1370, true, line.workers[4], canRankUp)}</g>`;
      continue;
    }
    if (isWorkerAtRepair(i, line.id)) {
      const isRepairing = inspectingTr?.inspection?.phase === "repairing";
      html += `<g id="inspection-repair-worker">${worker(postWorkerX, isRepairing, line.workers[i], canRankUp)}</g>`;
      continue;
    }
    if (line.workerLogistics[i]) {
      html += `<g id="logistics-worker-${i}">${worker(postWorkerX, true, line.workers[i], canRankUp)}</g>`;
      continue;
    }
    let isActivelyWorking = i === 0 ? line.post0.state === "working" : false;
    if (i > 0) {
      const tr = getTractorAtPost(i, line.id);
      if (tr && tr.status === "working") {
        isActivelyWorking = now - tr.startedAt >= (tr.transportDuration || 0) + (tr.cabinTransferDuration || 0);
      }
    }
    html += worker(postWorkerX, isActivelyWorking, line.workers[i], canRankUp);
  }

  let foremanX = ox + 1025;
  let foremanAssisting = false;
  if (line.foremanState.hired) {
    if (line.foremanState.assistingPost !== null) {
      foremanX = ox + line.foremanState.assistingPost * 200 + 135;
      foremanAssisting = isPostWorking(line.foremanState.assistingPost, line.id);
    }
    html += foremanSvg(foremanX, foremanAssisting, line.foremanState.rank);
  }
  if (line.masterState.hired) html += masterSvg(line.masterState.x, line.masterState.dir, line.masterState.level);

  html +=
    `<text id="inspection-status" x="${rx + 1160}" y="315" fill="#ff8070" font-size="13" font-weight="bold" font-family="Courier New, monospace"></text>` +
    `<text id="timer-test" x="${rx + 1160}" y="295" fill="#e6be6a" font-size="13" font-weight="bold" font-family="Courier New, monospace"></text>` +
    `<text id="timer-paint" x="${rx + 1675}" y="60" fill="#e6be6a" font-size="13" font-weight="bold" font-family="Courier New, monospace"></text>` +
    `<image href="${inspectorImageSrc}" x="${rx + 1315}" y="275" width="50" height="72" style="image-rendering: pixelated"/>` +
    `<g id="paint-worker-group">` +
      `<image href="./textures/painter.png" x="${rx + 1880}" y="185" width="50" height="72" style="image-rendering: pixelated"/>` +
      `<g id="paint-spray-mist" visibility="hidden">` +
        `<polygon points="${rx + 1882},216 ${rx + 1846},202 ${rx + 1846},232" fill="rgba(225, 65, 45, 0.45)"/>` +
        `<circle cx="${rx + 1854}" cy="212" r="3" fill="#ff7666"/>` +
        `<circle cx="${rx + 1848}" cy="221" r="2.5" fill="#ffd97d"/>` +
      `</g>` +
    `</g>`;

  for (let i = 0; i < definitions.length; i++) {
    html += `<rect class="post-hitbox" data-post="${i}" x="${ox + i * 200}" y="75" width="200" height="270"/>`;
    html += `<rect class="post-hitbox" data-post="worker-${i}" x="${ox + i * 200 + 135}" y="190" width="60" height="90"/>`;
  }
  if (line.foremanState.hired) html += `<rect class="post-hitbox" data-post="foreman" x="${foremanX - 28}" y="185" width="56" height="95"/>`;
  if (line.masterState.hired) html += `<rect id="master-hitbox" class="post-hitbox" data-post="master" x="${line.masterState.x - 28}" y="185" width="56" height="95"/>`;
  html += `<rect class="post-hitbox" data-post="test" x="${rx + 1150}" y="250" width="240" height="130"/>`;
  html += `<rect class="post-hitbox" data-post="paint" x="${rx + 1660}" y="105" width="340" height="153"/>`;

  if (incomeState?.excursion?.active && typeof excursionGroupSvg === "function") {
    html += excursionGroupSvg(incomeState.excursion.x);
  }

  if (typeof isTutorialActive === "function" && isTutorialActive()) {
    const s = tutorialState.step;
    let arrowX = null;
    let arrowY = 92;
    if (s === 3) arrowX = ox + 100;
    else if (s === 4 || s === 5) arrowX = ox + 300;
    else if (s === 6) {
      const trOnLine = line.activeTractors.find(t => typeof t.stage === "number" && t.stage >= 1 && t.stage <= 4);
      const nextStage = trOnLine ? Math.min(4, trOnLine.status === "done" ? trOnLine.stage + 1 : trOnLine.stage) : 2;
      arrowX = ox + nextStage * 200 + 100;
    } else if (s === 7) {
      arrowX = rx + 1270;
      arrowY = 235;
    }
    if (arrowX !== null) {
      html +=
        '<g class="tut-scene-arrow" pointer-events="none">' +
          '<polygon points="' + (arrowX - 16) + ',' + (arrowY - 26) + ' ' + (arrowX + 16) + ',' + (arrowY - 26) + ' ' + arrowX + ',' + arrowY + '" fill="#ffd97d" stroke="#14110b" stroke-width="2.5"/>' +
          '<rect x="' + (arrowX - 6) + '" y="' + (arrowY - 46) + '" width="12" height="20" fill="#ffd97d" stroke="#14110b" stroke-width="2"/>' +
        '</g>';
    }
  }

  scene.innerHTML = html;
}
