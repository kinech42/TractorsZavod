/* ================= 1. ТЕКСТУРЫ МРАЧНОГО СОВЕТСКОГО ЗАВОДА (ПАТТЕРНЫ) ================= */
function pixelDefs() {
  return `
    <pattern id="px-brick-line-1" width="24" height="16" patternUnits="userSpaceOnUse">
      <rect width="24" height="16" fill="#2c221f"/><rect x="0" y="0" width="24" height="2" fill="#181210"/><rect x="0" y="8" width="24" height="2" fill="#181210"/>
      <rect x="11" y="0" width="2" height="8" fill="#181210"/><rect x="23" y="8" width="2" height="8" fill="#181210"/>
      <rect x="2" y="2" width="8" height="5" fill="#362925"/><rect x="13" y="10" width="9" height="5" fill="#231b18"/>
    </pattern>
    <pattern id="px-brick-line-2" width="32" height="20" patternUnits="userSpaceOnUse">
      <rect width="32" height="20" fill="#23282c"/><rect x="0" y="0" width="32" height="2" fill="#131619"/><rect x="0" y="10" width="32" height="2" fill="#131619"/>
      <rect x="15" y="0" width="2" height="10" fill="#131619"/><rect x="31" y="10" width="2" height="10" fill="#131619"/>
      <rect x="3" y="3" width="10" height="5" fill="#2b3136"/><rect x="18" y="13" width="11" height="5" fill="#1c2024"/>
    </pattern>
    <pattern id="px-brick-line-3" width="24" height="16" patternUnits="userSpaceOnUse">
      <rect width="24" height="16" fill="#212924"/><rect x="0" y="0" width="24" height="2" fill="#121714"/><rect x="0" y="8" width="24" height="2" fill="#121714"/>
      <rect x="11" y="0" width="2" height="8" fill="#121714"/><rect x="23" y="8" width="2" height="8" fill="#121714"/>
    </pattern>
    <pattern id="px-brick-line-4" width="24" height="16" patternUnits="userSpaceOnUse">
      <rect width="24" height="16" fill="#1e2730"/><rect x="0" y="0" width="24" height="2" fill="#10151a"/><rect x="0" y="8" width="24" height="2" fill="#10151a"/>
      <rect x="11" y="0" width="2" height="8" fill="#10151a"/><rect x="23" y="8" width="2" height="8" fill="#10151a"/>
    </pattern>
    <pattern id="px-brick-line-5" width="24" height="16" patternUnits="userSpaceOnUse">
      <rect width="24" height="16" fill="#211917"/><rect width="24" height="2" fill="#120e0d"/><rect y="8" width="24" height="2" fill="#120e0d"/>
      <rect x="11" width="2" height="8" fill="#120e0d"/><rect x="23" y="8" width="2" height="8" fill="#120e0d"/>
      <rect x="2" y="2" width="8" height="5" fill="#2b201d"/><rect x="13" y="10" width="9" height="5" fill="#191311"/>
    </pattern>
    <pattern id="px-brick-retrofit" width="28" height="18" patternUnits="userSpaceOnUse">
      <rect width="28" height="18" fill="#252326"/><rect x="0" y="0" width="28" height="2" fill="#131214"/><rect x="0" y="9" width="28" height="2" fill="#131214"/>
      <rect x="13" y="0" width="2" height="9" fill="#131214"/><rect x="27" y="9" width="2" height="9" fill="#131214"/>
    </pattern>
    <pattern id="px-wall-line-1" width="32" height="48" patternUnits="userSpaceOnUse"><rect width="32" height="48" fill="#222d28"/><rect x="2" y="2" width="28" height="44" fill="#28352f"/></pattern>
    <pattern id="px-wall-line-2" width="32" height="48" patternUnits="userSpaceOnUse"><rect width="32" height="48" fill="#22282d"/><rect x="1" y="1" width="30" height="46" fill="#293138"/></pattern>
    <pattern id="px-wall-line-3" width="32" height="48" patternUnits="userSpaceOnUse"><rect width="32" height="48" fill="#1c2620"/><rect x="2" y="2" width="28" height="44" fill="#233028"/></pattern>
    <pattern id="px-wall-line-4" width="32" height="48" patternUnits="userSpaceOnUse"><rect width="32" height="48" fill="#1b242e"/><rect x="2" y="2" width="28" height="44" fill="#212d39"/></pattern>
    <pattern id="px-wall-line-5" width="32" height="48" patternUnits="userSpaceOnUse"><rect width="32" height="48" fill="#1a221e"/><rect x="2" y="2" width="28" height="44" fill="#202a25"/></pattern>
    <pattern id="px-wall-retrofit" width="32" height="48" patternUnits="userSpaceOnUse"><rect width="32" height="48" fill="#242226"/><rect x="2" y="2" width="28" height="44" fill="#2d2a30"/></pattern>
    <pattern id="px-concrete-dark" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#181d20"/><rect x="0" y="0" width="24" height="2" fill="#0f1214"/><rect x="0" y="0" width="2" height="24" fill="#0f1214"/></pattern>
    <pattern id="px-floor-steel" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#1d242b"/><line x1="0" y1="0" x2="16" y2="0" stroke="#111519" stroke-width="2"/></pattern>
    <pattern id="px-hazard" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#7d5112"/><polygon points="0,0 6,0 0,6" fill="#111315"/><polygon points="12,0 12,6 6,12 0,12" fill="#111315"/></pattern>
    <linearGradient id="lamp-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e6be6a" stop-opacity="0.18"/><stop offset="65%" stop-color="#b88220" stop-opacity="0.06"/><stop offset="100%" stop-color="#b88220" stop-opacity="0"/></linearGradient>
  `;
}

/* ================= 2. СТАПЕЛЬ, HD-СПРАЙТЫ СЛЕСАРЕЙ И КАБИНЫ ================= */
function cabinStand() {
  const ox = SHOP_OFFSET_X;
  return `<g aria-label="Стапель для сборки кабины"><rect x="${ox + 38}" y="250" width="90" height="8" fill="#1a2024"/><rect x="${ox + 42}" y="236" width="12" height="14" fill="#2c363b"/><rect x="${ox + 112}" y="236" width="12" height="14" fill="#2c363b"/><rect x="${ox + 34}" y="232" width="98" height="5" fill="#8f6218"/></g>`;
}
function worker(x, active, workerObj, canRankUp = false, y = 204, idAttr = "", spriteState = null, role = "fitter") {
  const idStr = idAttr ? `id="${idAttr}"` : "";
  if (!workerObj || !workerObj.hired) {
    return `
      <g ${idStr} transform="translate(${x} ${y})">
        <rect x="-24" y="6" width="48" height="62" fill="#12171a" fill-opacity="0.6" stroke="#b88220" stroke-width="2" stroke-dasharray="4 3"/>
        <text x="0" y="34" text-anchor="middle" font-size="18" fill="#d99e2b" font-weight="bold">👷</text>
        <rect x="-28" y="46" width="56" height="18" fill="#b87a1e" stroke="#14191c" stroke-width="1.5"/>
        <text x="0" y="59" text-anchor="middle" font-size="10" font-weight="bold" fill="#14110b" font-family="Courier New, monospace">+ Нанять</text>
      </g>
    `;
  }
  const S = window.CHTMZ_SPRITES;
  const st = spriteState || (active ? (role === "welder" ? "weld" : "work") : "idle");
  const opts = role === "welder" ? { r: workerObj.rank || 1, m: workerObj.rank || 1, t: workerObj.tool || 1 } : { r: workerObj.rank || 1, b: workerObj.shoes || 1, t: workerObj.tool || 1 };
  const href = S ? S.getFrame(role, st, 0, opts) : "";
  const faceLeft = active && !idAttr && (st === "work" || st === "weld");
  return `
    <g ${idStr} transform="translate(${x} ${y})">
      <g class="worker-flip-group" transform="scale(${faceLeft ? -1 : 1} 1)">
        <image class="sprite-anim-img" data-role="${role}" data-state="${st}" data-r="${opts.r}" data-b="${opts.b || 0}" data-m="${opts.m || 0}" data-t="${opts.t}" href="${href}" x="-26" y="-4" width="52" height="78" preserveAspectRatio="xMidYMid meet" style="image-rendering: pixelated"/>
      </g>
      ${canRankUp ? `<g transform="translate(0 -14)"><rect x="-14" y="-8" width="28" height="18" fill="#3a9e5d" stroke="#14191c" stroke-width="1.5"/><text x="0" y="5" text-anchor="middle" font-size="12" font-weight="bold" fill="#14191c">⬆️</text></g>` : ""}
      <rect x="-18" y="72" width="36" height="16" fill="#14191c" stroke="#48565e" stroke-width="1"/>
      <text x="0" y="84" text-anchor="middle" font-size="10" font-weight="bold" fill="#cfd8dc" font-family="Courier New, monospace">${workerObj.rank} р.</text>
    </g>
  `;
}

function cabin(x, y, bodyColor = "#5c6670", isPainted = false, hasSafetyCage = false, modelId = "chlmz-310") {
  const S = window.CHTMZ_SPRITES;
  const mIdx = (typeof TRACTOR_MODEL_INDEX !== "undefined" ? TRACTOR_MODEL_INDEX[modelId] : 0) ?? 0;
  const href = S ? S.getFrame("tractor", "0", 0, { m: mIdx, p: Boolean(isPainted) }) : "";
  if (href) return `<g transform="translate(${x} ${y})"><image href="${href}" x="-48" y="-22" width="154" height="106" style="image-rendering: pixelated"/></g>`;
  const glassFill = isPainted ? "#6ba3b8" : "#445a63";
  return `<g transform="translate(${x} ${y})"><rect x="6" y="0" width="46" height="4" fill="${bodyColor}" stroke="#181211" stroke-width="1.5"/><rect x="8" y="4" width="42" height="48" fill="${bodyColor}" stroke="#181211" stroke-width="2"/><rect x="13" y="8" width="16" height="20" fill="${glassFill}" stroke="#14191c" stroke-width="1.5"/><rect x="33" y="8" width="13" height="20" fill="${glassFill}" stroke="#14191c" stroke-width="1.5"/></g>`;
}

/* ================= 3. ШЛЮЗ СНАБЖЕНИЯ, КРАН, ТЕЛЕЖКА, СТЕЛЛАЖИ И ТРАНСПОРТ ================= */
function supplyGateSvg() {
  const isParked = typeof truckState !== "undefined" && truckState.phase === "parked" && (typeof isTruckVisibleOnLine !== "function" || isTruckVisibleOnLine(activeWorkshopId));
  return `
    <g aria-label="Въездной шлюз снабжения">
      <rect x="0" y="60" width="340" height="218" fill="#14191c" stroke="#0d1114" stroke-width="3"/>
      <rect x="18" y="80" width="295" height="190" fill="#090c0e" stroke="#3c4a52" stroke-width="3"/>
      <rect x="14" y="66" width="303" height="14" fill="url(#px-hazard)" stroke="#111619" stroke-width="1.5"/>
      <rect x="75" y="44" width="180" height="20" fill="#121619" stroke="#b88220" stroke-width="2"/>
      <text x="165" y="58" text-anchor="middle" fill="#d9b25f" font-size="11" font-weight="bold" font-family="Courier New, monospace">ШЛЮЗ СНАБЖЕНИЯ №1</text>
      <rect x="300" y="346" width="16" height="56" fill="#111417"/>
      <rect x="295" y="350" width="6" height="48" fill="url(#px-hazard)"/>
      <rect x="24" y="398" width="272" height="10" fill="url(#px-hazard)"/>
      <g id="truck-wheel-chocks" visibility="${isParked ? "visible" : "hidden"}">
        <rect x="184" y="398" width="12" height="4" fill="#9e6718"/><rect x="188" y="394" width="8" height="4" fill="#b88220"/><rect x="192" y="390" width="4" height="4" fill="#d99e2b"/>
        <rect x="230" y="398" width="12" height="4" fill="#9e6718"/><rect x="230" y="394" width="8" height="4" fill="#b88220"/><rect x="230" y="390" width="4" height="4" fill="#d99e2b"/>
      </g>
      <rect x="318" y="135" width="26" height="36" fill="#a82c20" stroke="#14181b" stroke-width="2"/>
      <line x1="324" y1="142" x2="338" y2="164" stroke="#ffd97d" stroke-width="2"/>
      <rect x="316" y="230" width="24" height="38" rx="3" fill="#2b5b84" stroke="#14181b" stroke-width="2"/>
    </g>
  `;
}

function craneBridgeSvg(craneLvl = 1) {
  const beamColors = ["#9e7121", "#b88220", "#d99e2b", "#e67e22"];
  const col = beamColors[Math.min(3, Math.max(0, craneLvl - 1))];
  return `<g aria-label="Мостовая кран-балка"><rect x="348" y="24" width="1660" height="6" fill="#2b353b" stroke="#111518" stroke-width="1.5"/><rect x="348" y="30" width="1660" height="12" fill="${col}" stroke="#14181a" stroke-width="2"/><line x1="348" y1="36" x2="2008" y2="36" stroke="#14181a" stroke-width="2" stroke-dasharray="14 10"/></g>`;
}

function craneCarriageSvg(x, y, craneLvl = 1) {
  const carCol = craneLvl >= 3 ? "#b83228" : "#3a474f";
  return `<g transform="translate(${x} ${y})"><rect x="-4" y="-8" width="34" height="18" fill="${carCol}" stroke="#111518" stroke-width="2"/><circle cx="2" cy="-8" r="4" fill="#14181a" stroke="#6c7b82" stroke-width="1.5"/><circle cx="24" cy="-8" r="4" fill="#14181a" stroke="#6c7b82" stroke-width="1.5"/><rect x="8" y="10" width="10" height="6" fill="#d99e2b" stroke="#111518" stroke-width="1.5"/></g>`;
}

function trolley(x, yOffset = 0) {
  return `<g transform="translate(${x} ${225 + yOffset})"><rect x="14" y="12" width="10" height="12" fill="#2c353b" stroke="#111518" stroke-width="1.5"/><rect x="96" y="12" width="10" height="12" fill="#2c353b" stroke="#111518" stroke-width="1.5"/><rect x="0" y="20" width="120" height="8" fill="#3a434a" stroke="#111518" stroke-width="2"/><rect x="4" y="22" width="112" height="3" fill="#b88220"/><circle cx="18" cy="30" r="6" fill="#14181a" stroke="#6c7b82" stroke-width="2"/><circle cx="60" cy="30" r="6" fill="#14181a" stroke="#6c7b82" stroke-width="2"/><circle cx="102" cy="30" r="6" fill="#14181a" stroke="#6c7b82" stroke-width="2"/></g>`;
}

function postLogisticsZoneSvg(postIndex, rackUsed, rackCap, container) {
  const px = SHOP_OFFSET_X + postIndex * 200;
  const rackMarkup = typeof hdRackSvg === "function"
    ? hdRackSvg(postIndex, rackUsed, rackCap)
    : `<rect x="0" y="282" width="84" height="74" fill="#181e22"/><text x="42" y="370" text-anchor="middle" fill="#e6be6a" font-size="10" font-weight="bold">Стеллаж: ${rackUsed}/${rackCap}</text>`;
  const crateMarkup = (container && typeof hdCrateMarkup === "function")
    ? hdCrateMarkup(container.state === "full")
    : "";

  return `
    <g aria-label="Стеллаж и зона комплектации поста ${postIndex + 1}">
      <g transform="translate(${px + 8} 0)">
        ${rackMarkup}
        <rect x="124" y="290" width="54" height="56" fill="#121619" stroke="#48565e" stroke-width="1.5" stroke-dasharray="5 4"/>
      </g>
      <g transform="translate(${px} 0)">${crateMarkup}</g>
    </g>
  `;
}

function deliveryTruckSvg(x, cargoCount = 0) {
  const S = window.CHTMZ_SPRITES;
  const st = cargoCount > 0 ? "unloading" : "parked";
  const href = S ? S.getFrame("truck", st, 0, { flip: true }) : "";
  return `<g id="delivery-truck" transform="translate(${x} 0)"><image class="truck-sprite-img" data-state="${st}" href="${href}" x="-24" y="240" width="268" height="164" style="image-rendering: pixelated"/></g>`;
}

function forkliftSvg(x, dir = 1, carrying = null) {
  const S = window.CHTMZ_SPRITES;
  const st = carrying ? "load" : "empty";
  const href = S ? S.getFrame("forklift", st, 0) : "";
  return `<g id="forklift-vehicle" transform="translate(${x} 390)"><g transform="scale(${dir || 1} 1)"><image class="forklift-sprite-img" data-state="${st}" href="${href}" x="-72" y="-96" width="144" height="112" style="image-rendering: pixelated"/></g></g>`;
}

function factoryBackdrop(modelName = "СВТЗ-310", lineNumber = 1, lineId = "line-1") {
  const ox = SHOP_OFFSET_X;
  const brickFill = `url(#px-brick-${lineId})`, wallFill = `url(#px-wall-${lineId})`;
  const floorFill = lineId === "line-4" || lineId === "retrofit" ? "url(#px-floor-steel)" : "url(#px-concrete-dark)";

  let windowsHtml = "", grimeHtml = "", lightsHtml = "", columnsHtml = "", floorJointsHtml = "";
  for (let x = ox + 60; x <= ox + 1640; x += 280) {
    windowsHtml += `<g transform="translate(${x} 76)"><rect width="124" height="86" fill="#111417"/><rect x="2" y="2" width="120" height="82" fill="#283136"/><rect x="6" y="6" width="112" height="74" fill="#161c20"/><rect x="10" y="10" width="28" height="16" fill="#1f282d"/><rect x="40" y="0" width="4" height="86" fill="#111417"/><rect x="82" y="0" width="4" height="86" fill="#111417"/><rect x="0" y="27" width="124" height="3" fill="#111417"/><rect x="0" y="55" width="124" height="3" fill="#111417"/><rect x="14" y="86" width="6" height="18" fill="#141917"/><rect x="96" y="86" width="8" height="26" fill="#141917"/></g>`;
  }
  for (let x = 380; x <= 2900; x += 210) grimeHtml += `<rect x="${x}" y="36" width="10" height="18" fill="#111417"/><rect x="${x + 2}" y="38" width="6" height="14" fill="#3a474f"/>`;
  for (let x = 150; x <= 2860; x += 260) {
    lightsHtml += `<g transform="translate(${x} 16)"><polygon points="-20,47 20,47 95,252 -95,252" fill="url(#lamp-cone)"/><rect x="-2" y="0" width="4" height="34" fill="#111417"/><rect x="-18" y="34" width="36" height="4" fill="#111417"/><rect x="-22" y="38" width="44" height="6" fill="#232b30"/><rect x="-10" y="44" width="20" height="3" fill="#f5c96b"/></g>`;
  }
  for (let x = ox - 12; x <= 2900; x += 400) {
    columnsHtml += `<g transform="translate(${x} 16)"><rect width="16" height="254" fill="#202629" stroke="#0f1214" stroke-width="2"/><rect x="3" y="0" width="3" height="254" fill="#2d363b"/><rect x="-3" y="242" width="22" height="12" fill="#171b1e" stroke="#0b0d0f" stroke-width="1.5"/></g>`;
  }
  for (let x = 150; x < 3000; x += 150) floorJointsHtml += `<line x1="${x}" y1="270" x2="${x - 35}" y2="450" stroke="#15191b" stroke-width="2"/>`;

  const wallProps = (lineId !== "retrofit" && typeof hdWallPropsMarkup === "function") ? hdWallPropsMarkup(ox) : "";
  const signText = lineNumber === "Д"
    ? '<text x="115" y="21" text-anchor="middle" font-size="13" font-weight="bold" fill="#ffd97d" font-family="Courier New, monospace">ЦЕХ ДООСНАЩЕНИЯ</text>'
    : `<text x="115" y="14" text-anchor="middle" font-size="10" font-weight="bold" fill="#9eb0b8" font-family="Courier New, monospace">СБОРОЧНЫЙ ЦЕХ • ЛИНИЯ №${lineNumber}</text><text x="115" y="28" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffd97d" font-family="Courier New, monospace">МОДЕЛЬ: ${modelName}</text>`;

  return `
    <g aria-label="Интерьер советского цеха">
      <rect width="3000" height="175" fill="${brickFill}"/><rect x="0" y="175" width="3000" height="95" fill="${wallFill}"/>
      <rect x="0" y="172" width="3000" height="4" fill="#0f1214"/><rect x="0" y="258" width="3000" height="10" fill="url(#px-hazard)"/>
      <rect x="0" y="0" width="3000" height="16" fill="#0f1214"/><rect x="0" y="52" width="3000" height="10" fill="#2b231d" stroke="#14100d" stroke-width="1.5"/><rect x="0" y="66" width="3000" height="4" fill="#1f2528"/>
      ${windowsHtml}${grimeHtml}${wallProps}${columnsHtml}${lightsHtml}
      <g transform="translate(${ox + 605} 92)"><rect width="230" height="34" fill="#14191c" stroke="#b88220" stroke-width="2"/>${signText}</g>
      <rect x="0" y="270" width="3000" height="180" fill="${floorFill}"/><line x1="0" y1="270" x2="3000" y2="270" stroke="#111517" stroke-width="3"/>
      ${floorJointsHtml}<line x1="0" y1="418" x2="3000" y2="418" stroke="#9c701c" stroke-width="3" stroke-dasharray="28 20" opacity="0.4"/>
    </g>
  `;
}

function postStationsBackdrop() {
  const ox = SHOP_OFFSET_X;
  if (typeof hdMachinesA === "function" && typeof hdMachinesB === "function") {
    const hasStop = typeof activeWorkshopId !== "undefined" && activeWorkshopId !== "retrofit" && typeof getDepartingTractors === "function"
      ? getDepartingTractors(activeWorkshopId).some(t => t.inspection && t.inspection.phase !== "complete")
      : false;
    return `<g aria-label="Станки постов 1–5">${hdMachinesA(ox, hasStop)}${hdMachinesB(ox)}</g>`;
  }
  return `<g aria-label="Оборудование постов"><rect x="${ox + 14}" y="188" width="44" height="74" fill="#23292c" stroke="#101314" stroke-width="2"/><rect x="${ox + 218}" y="176" width="56" height="36" fill="#30271f" stroke="#14100c" stroke-width="2"/><rect x="${ox + 362}" y="218" width="30" height="46" fill="#591e17" stroke="#1a0907" stroke-width="2"/><rect x="${ox + 422}" y="216" width="24" height="48" fill="#182c3b" stroke="#0c151c" stroke-width="2"/><rect x="${ox + 618}" y="196" width="38" height="68" fill="#252e2c" stroke="#101413" stroke-width="2"/></g>`;
}

function shopVerticalExtensionSvg(lineId = "line-1") {
  let trussesHtml = "", basementColsHtml = "";
  for (let x = 0; x < 3000; x += 250) {
    trussesHtml += `<rect x="${x}" y="-165" width="12" height="165" fill="#191e21"/><path d="M${x + 12} -155 L${x + 125} -85 L${x + 250} -155" fill="none" stroke="#2e3134" stroke-width="5"/><path d="M${x + 12} -85 H${x + 250}" fill="none" stroke="#2e3134" stroke-width="4"/>`;
    basementColsHtml += `<rect x="${x + 20}" y="468" width="28" height="202" fill="#181d21"/>`;
  }
  return `<g pointer-events="none"><rect x="0" y="-220" width="3000" height="220" fill="#121416"/>${trussesHtml}<rect x="0" y="-68" width="3000" height="26" fill="#232b30"/></g><g pointer-events="none"><rect x="0" y="450" width="3000" height="220" fill="#0f1214"/><rect x="0" y="450" width="3000" height="18" fill="#242a2e"/>${basementColsHtml}</g>`;
}

function foremanSvg(x, assisting = false, rank = 1) {
  const S = window.CHTMZ_SPRITES, st = assisting ? "action" : "idle";
  const href = S ? S.getFrame("foreman", st, 0, { r: rank }) : "";
  return `<g id="foreman-character" transform="translate(${x} 204)"><image class="sprite-anim-img" data-role="foreman" data-state="${st}" data-r="${rank}" href="${href}" x="-26" y="-4" width="52" height="78" style="image-rendering: pixelated"/></g>`;
}

function masterSvg(x, dir = 1, level = 1) {
  const S = window.CHTMZ_SPRITES, st = dir < 0 ? "walkL" : "action";
  const href = S ? S.getFrame("master", st, 0, { r: level }) : "";
  return `<g id="master-character" transform="translate(${x} 202)"><image class="sprite-anim-img" data-role="master" data-state="${st}" data-r="${level}" href="${href}" x="-26" y="-4" width="52" height="78" style="image-rendering: pixelated"/></g>`;
}

function excursionGroupSvg(x = 60) {
  const S = window.CHTMZ_SPRITES, excLvl = Math.max(1, Math.min(4, incomeState?.excursionLevel || 1));
  const st = (incomeState?.excursion?.phase || "walkIn") === "pause" ? "action" : "walkR";
  const gHref = S ? S.getFrame("guide", st, 0, { r: excLvl }) : "";
  const t1Href = S ? S.getFrame("tourist", st, 0, { r: excLvl }) : "";
  const t2Href = S ? S.getFrame("tourist", st, 1, { r: Math.max(1, excLvl - 1) }) : "";
  return `<g id="excursion-group" transform="translate(${x} 364)" pointer-events="none"><image class="sprite-anim-img" data-role="tourist" data-state="${st}" data-r="${Math.max(1, excLvl - 1)}" href="${t2Href}" x="-92" y="0" width="56" height="84" style="image-rendering: pixelated"/><image class="sprite-anim-img" data-role="tourist" data-state="${st}" data-r="${excLvl}" href="${t1Href}" x="-58" y="0" width="56" height="84" style="image-rendering: pixelated"/><image class="sprite-anim-img" data-role="guide" data-state="${st}" data-r="${excLvl}" href="${gHref}" x="-24" y="-2" width="56" height="84" style="image-rendering: pixelated"/></g>`;
}
