/* ================= 1. МОСТОВАЯ КРАН-БАЛКА (4 ВИЗУАЛЬНЫХ УРОВНЯ В ПИКСЕЛЬ-АРТЕ) ================= */
function craneBridgeSvg(level = 1) {
  const ox = SHOP_OFFSET_X;
  const span = 1450 + AFTER_LINE_SHIFT;
  const rightColX = ox + 25 + span - 9;

  if (level === 1) {
    return `
      <rect x="${ox + 25}" y="32" width="${span}" height="12" fill="#9c6d1c" stroke="#181e21" stroke-width="2"/>
      <rect x="${ox + 27}" y="34" width="${span - 4}" height="2" fill="#c99326"/>
      <rect x="${ox + 25}" y="32" width="9" height="238" fill="#7d5614" stroke="#181e21" stroke-width="1.5"/>
      <rect x="${rightColX}" y="32" width="9" height="238" fill="#7d5614" stroke="#181e21" stroke-width="1.5"/>
    `;
  }

  if (level === 2) {
    return `
      <rect x="${ox + 25}" y="30" width="${span}" height="15" fill="#b88220" stroke="#181e21" stroke-width="2"/>
      <rect x="${ox + 27}" y="32" width="${span - 4}" height="2" fill="#e0ab38"/>
      <line x1="${ox + 25}" y1="38" x2="${ox + 25 + span}" y2="38" stroke="#181e21" stroke-width="2"/>
      <rect x="${ox + 25}" y="30" width="11" height="240" fill="#855b14" stroke="#181e21" stroke-width="1.5"/>
      <rect x="${rightColX - 2}" y="30" width="11" height="240" fill="#855b14" stroke="#181e21" stroke-width="1.5"/>
    `;
  }

  if (level === 3) {
    return `
      <rect x="${ox + 25}" y="29" width="${span}" height="16" fill="#234863" stroke="#111921" stroke-width="2"/>
      <rect x="${ox + 25}" y="34" width="${span}" height="5" fill="#b86b1e"/>
      <rect x="${ox + 25}" y="29" width="12" height="241" fill="#234863" stroke="#111921" stroke-width="1.5"/>
      <rect x="${rightColX - 3}" y="29" width="12" height="241" fill="#234863" stroke="#111921" stroke-width="1.5"/>
    `;
  }

  return `
    <rect x="${ox + 25}" y="28" width="${span}" height="18" fill="#1c272e" stroke="#0d1216" stroke-width="2"/>
    <rect x="${ox + 25}" y="34" width="${span}" height="5" fill="#3a9e5d"/>
    <rect x="${ox + 25}" y="28" width="14" height="242" fill="#1c272e"/>
    <rect x="${rightColX - 5}" y="28" width="14" height="242" fill="#1c272e"/>
    <rect x="${ox + 48}" y="34" width="6" height="5" fill="#7be0ad"/>
    <rect x="${ox + 748}" y="34" width="6" height="5" fill="#7be0ad"/>
    <rect x="${rightColX - 22}" y="34" width="6" height="5" fill="#7be0ad"/>
  `;
}

function craneCarriageSvg(x, y = 35, level = 1) {
  if (level === 1) {
    return `<rect x="${x}" y="${y}" width="26" height="15" fill="#343f45" stroke="#14191c" stroke-width="2"/>`;
  }
  if (level === 2) {
    return `
      <rect x="${x - 3}" y="${y - 2}" width="32" height="17" fill="#7d261d" stroke="#14191c" stroke-width="2"/>
      <circle cx="${x + 24}" cy="${y + 6}" r="5" fill="#252e33"/>
    `;
  }
  if (level === 3) {
    return `
      <rect x="${x - 5}" y="${y - 3}" width="36" height="18" fill="#234863" stroke="#111921" stroke-width="2"/>
      <rect x="${x + 2}" y="${y}" width="22" height="10" fill="#b86b1e"/>
      <rect x="${x + 11}" y="${y - 6}" width="4" height="4" fill="#ffd97d"/>
    `;
  }
  return `
    <rect x="${x - 6}" y="${y - 4}" width="38" height="19" fill="#162129" stroke="#3a9e5d" stroke-width="2"/>
    <rect x="${x}" y="${y + 2}" width="26" height="6" fill="#3a9e5d"/>
  `;
}

/* ================= 2. РЕЛЬСОВЫЕ ТЕЛЕЖКИ (4 ВИЗУАЛЬНЫХ УРОВНЯ В ПИКСЕЛЬ-АРТЕ) ================= */
function trolley(x, yOffset = 0) {
   const level = typeof getLine === "function" ? (getLine().equipment.trolleyLevel || 1) : 1;

  if (level === 1) {
    return `
      <g transform="translate(${x} ${yOffset})">
        <rect x="-8" y="238" width="136" height="12" fill="#9c6d1c" stroke="#181e21" stroke-width="2.5"/>
        <rect x="-6" y="240" width="132" height="2" fill="#c99326"/>
        <rect x="4" y="250" width="112" height="7" fill="#2c353b"/>
        <circle cx="17" cy="262" r="8" fill="#181e21" stroke="#6c7b82" stroke-width="2.5"/>
        <circle cx="103" cy="262" r="8" fill="#181e21" stroke="#6c7b82" stroke-width="2.5"/>
      </g>
    `;
  }

  if (level === 2) {
    return `
      <g transform="translate(${x} ${yOffset})">
        <rect x="-10" y="237" width="140" height="13" fill="#b88220" stroke="#181e21" stroke-width="2.5"/>
        <rect x="-13" y="239" width="4" height="9" fill="#181e21"/>
        <rect x="129" y="239" width="4" height="9" fill="#181e21"/>
        <rect x="4" y="250" width="112" height="7" fill="#252e33"/>
        <circle cx="17" cy="262" r="8.5" fill="#181e21" stroke="#3c7ca3" stroke-width="2.5"/>
        <circle cx="17" cy="262" r="3" fill="#b88220"/>
        <circle cx="103" cy="262" r="8.5" fill="#181e21" stroke="#3c7ca3" stroke-width="2.5"/>
        <circle cx="103" cy="262" r="3" fill="#b88220"/>
      </g>
    `;
  }

  if (level === 3) {
    return `
      <g transform="translate(${x} ${yOffset})">
        <rect x="-10" y="236" width="140" height="14" fill="#7d261d" stroke="#181211" stroke-width="2.5"/>
        <path d="M-4 243 H124" stroke="#b88220" stroke-width="3" stroke-dasharray="12 6"/>
        <rect x="2" y="250" width="116" height="8" fill="#1c2226"/>
        <circle cx="15" cy="262" r="8.5" fill="#14191c" stroke="#b88220" stroke-width="2.5"/>
        <circle cx="60" cy="262" r="8.5" fill="#14191c" stroke="#b88220" stroke-width="2.5"/>
        <circle cx="105" cy="262" r="8.5" fill="#14191c" stroke="#b88220" stroke-width="2.5"/>
      </g>
    `;
  }

  return `
    <g transform="translate(${x} ${yOffset})">
      <rect x="-10" y="236" width="140" height="14" fill="#1a262e" stroke="#0d1216" stroke-width="2.5"/>
      <rect x="38" y="248" width="44" height="11" fill="#234863" stroke="#0d1216" stroke-width="2"/>
      <rect x="120" y="241" width="5" height="5" fill="#3a9e5d"/>
      <circle cx="16" cy="262" r="8.5" fill="#12171a" stroke="#3a9e5d" stroke-width="2.5"/>
      <circle cx="104" cy="262" r="8.5" fill="#12171a" stroke="#3a9e5d" stroke-width="2.5"/>
    </g>
  `;
}
/* ================= 3. ПИКСЕЛЬНЫЕ ПЕРСОНАЖИ: МАСТЕР И БРИГАДИР ================= */
function masterSvg(x, dir = 1, level = 1) {
  return `
    <g id="master-character" transform="translate(${x} 202)" aria-label="Мастер цеха">
      <g transform="scale(${dir} 1)">
        <ellipse cx="0" cy="71" rx="14" ry="3" fill="#0d1114" opacity="0.6"/>
        <rect x="-9" y="54" width="7" height="14" fill="#1a242e" stroke="#0d1217" stroke-width="1.5"/>
        <rect x="2" y="54" width="7" height="14" fill="#1a242e" stroke="#0d1217" stroke-width="1.5"/>
        <rect x="-11" y="66" width="10" height="4" fill="#0d1114"/>
        <rect x="1" y="66" width="10" height="4" fill="#0d1114"/>
        <rect x="-12" y="26" width="24" height="29" fill="#234863" stroke="#0f1d29" stroke-width="2"/>
        <rect x="-10" y="28" width="20" height="2" fill="#366b91"/>
        <polygon points="-3,26 0,37 3,26" fill="#cdd6db"/>
        <rect x="-1" y="30" width="2" height="7" fill="#7d261d"/>
        <rect x="-7" y="11" width="14" height="14" fill="#d9a77c" stroke="#18120e" stroke-width="1.5"/>
        <rect x="2" y="15" width="2" height="2" fill="#18120e"/>
        <rect x="-10" y="7" width="20" height="5" fill="#1d3b52" stroke="#0f1d29" stroke-width="1.5"/>
        <rect x="-1" y="8" width="3" height="3" fill="#d99e2b"/>
        <rect x="-9" y="11" width="21" height="3" fill="#0f1d29"/>
        <rect x="8" y="33" width="10" height="13" fill="#9c6d1c" stroke="#18120e" stroke-width="1.5"/>
        <rect x="10" y="35" width="6" height="8" fill="#dce3e6"/>
      </g>
      <rect x="-26" y="-15" width="52" height="15" fill="#182b3b" stroke="#486b85" stroke-width="1.5"/>
      <text x="0" y="-4" text-anchor="middle" font-size="9" font-weight="bold" fill="#dce3e6" font-family="Courier New, monospace">
        Мастер ${level}
      </text>
    </g>
  `;
}

function foremanSvg(x, assisting = false, rank = 1) {
  return `
    <g id="foreman-character" transform="translate(${x} 204)" aria-label="Бригадир цеха">
      <g class="${assisting ? "worker-active" : ""}">
        <ellipse cx="0" cy="69" rx="14" ry="3" fill="#0d1114" opacity="0.6"/>
        <rect x="-9" y="52" width="7" height="14" fill="#1f272b" stroke="#0d1114" stroke-width="1.5"/>
        <rect x="2" y="52" width="7" height="14" fill="#1f272b" stroke="#0d1114" stroke-width="1.5"/>
        <rect x="-11" y="64" width="10" height="4" fill="#0d1114"/>
        <rect x="1" y="64" width="10" height="4" fill="#0d1114"/>
        <rect x="-12" y="25" width="24" height="28" fill="#b85b18" stroke="#241307" stroke-width="2"/>
        <rect x="-11" y="33" width="22" height="3" fill="#dce3e6"/>
        <rect x="-11" y="42" width="22" height="3" fill="#dce3e6"/>
        <rect x="-7" y="10" width="14" height="14" fill="#d9a77c" stroke="#18120e" stroke-width="1.5"/>
        <rect x="-3" y="14" width="2" height="2" fill="#18120e"/>
        <rect x="2" y="14" width="2" height="2" fill="#18120e"/>
        <rect x="-9" y="5" width="18" height="6" fill="#d9711e" stroke="#241307" stroke-width="1.5"/>
        <rect x="-11" y="9" width="22" height="3" fill="#b85b18" stroke="#241307" stroke-width="1.5"/>
      </g>
      <rect x="-28" y="-15" width="56" height="15" fill="#47240c" stroke="#d9711e" stroke-width="1.5"/>
      <text x="0" y="-4" text-anchor="middle" font-size="9" font-weight="bold" fill="#ffd4a8" font-family="Courier New, monospace">
        Бриг.${rank}р
      </text>
    </g>
  `;
}

/* ================= 4. РАЗГРУЗОЧНЫЙ ШЛЮЗ И КЛЁПАНАЯ ФУРА СНАБЖЕНИЯ ================= */
function supplyGateSvg() {
  return `
    <g aria-label="Разгрузочный шлюз снабжения">
      <rect x="308" y="0" width="12" height="270" fill="#23292c" stroke="#111517" stroke-width="2"/>
      <rect x="0" y="92" width="22" height="292" fill="#191e21" stroke="#0d1012" stroke-width="2"/>
      <rect x="22" y="86" width="286" height="24" fill="#2e363b" stroke="#14181a" stroke-width="2"/>
      <rect x="24" y="106" width="282" height="6" fill="url(#px-hazard)"/>
      <text x="165" y="102" text-anchor="middle" font-size="11" font-weight="bold" fill="#e6be6a" font-family="Courier New, monospace">
        ШЛЮЗ СНАБЖЕНИЯ №1
      </text>
      <rect x="18" y="376" width="290" height="14" fill="#293033" stroke="#121618" stroke-width="2"/>
      <line x1="22" y1="398" x2="2960" y2="398" stroke="#9c701c" stroke-width="2" stroke-dasharray="16 12" opacity="0.5"/>
    </g>
  `;
}

function deliveryTruckSvg(x, cargoCount = 0) {
  let boxesHtml = "";
  for (let i = 0; i < Math.min(4, cargoCount); i++) {
    boxesHtml += `
      <rect x="${20 + i * 38}" y="294" width="32" height="44" fill="#9c6d1c" stroke="#1f1606" stroke-width="2"/>
      <rect x="${22 + i * 38}" y="296" width="28" height="2" fill="#c99326"/>
      <line x1="${20 + i * 38}" y1="316" x2="${52 + i * 38}" y2="316" stroke="#1f1606" stroke-width="2"/>
    `;
  }

  return `
    <g id="delivery-truck" transform="translate(${x} 0)" aria-label="Фура снабжения">
      <rect x="8" y="232" width="176" height="114" fill="#32403a" stroke="#141a17" stroke-width="3"/>
      <rect x="10" y="234" width="172" height="3" fill="#4c6158"/>
      <rect x="14" y="242" width="164" height="98" fill="#1c2420"/>
      ${boxesHtml}
      <text x="96" y="264" text-anchor="middle" font-size="11" font-weight="bold" fill="#cdd6db" font-family="Courier New, monospace">
        ЧЛМЗ СНАБ (${cargoCount})
      </text>
      <path d="M-64 346 V286 L-44 264 H2 V346 Z" fill="#7d261d" stroke="#181211" stroke-width="3"/>
      <rect x="-54" y="274" width="26" height="26" fill="#46636e" stroke="#14181a" stroke-width="2"/>
      <rect x="-51" y="277" width="5" height="12" fill="#7fa3b0" opacity="0.5"/>
      <rect x="-68" y="346" width="256" height="10" fill="#121618"/>
      <circle cx="-40" cy="362" r="15" fill="#0e1214" stroke="#5b6870" stroke-width="3"/>
      <circle cx="-40" cy="362" r="6" fill="#323b40"/>
      <circle cx="28" cy="362" r="15" fill="#0e1214" stroke="#5b6870" stroke-width="3"/>
      <circle cx="28" cy="362" r="6" fill="#323b40"/>
      <circle cx="148" cy="362" r="15" fill="#0e1214" stroke="#5b6870" stroke-width="3"/>
      <circle cx="148" cy="362" r="6" fill="#323b40"/>
    </g>
  `;
}
/* ================= 5. ДЕТАЛИЗИРОВАННЫЙ ПИКСЕЛЬНЫЙ АВТОПОГРУЗЧИК ================= */
function forkliftSvg(x, dir = 1, carrying = null) {
  let loadHtml = "";
  if (carrying) {
    if (carrying.type === "full") {
      loadHtml = `
        <g transform="translate(36 26)">
          <rect width="42" height="44" fill="#9c6d1c" stroke="#1f1606" stroke-width="2.5"/>
          <rect x="2" y="2" width="38" height="2" fill="#c99326"/>
          <line x1="0" y1="15" x2="42" y2="15" stroke="#1f1606" stroke-width="2"/>
          <line x1="0" y1="30" x2="42" y2="30" stroke="#1f1606" stroke-width="2"/>
        </g>
      `;
    } else {
      loadHtml = `
        <g transform="translate(36 36)">
          <rect width="42" height="34" fill="#232b30" fill-opacity="0.6" stroke="#6c7b82" stroke-width="2" stroke-dasharray="5 3"/>
        </g>
      `;
    }
  }

  return `
    <g id="forklift-vehicle" transform="translate(${x} 296)" aria-label="Автопогрузчик">
      <g transform="scale(${dir} 1)">
        <rect x="-38" y="34" width="64" height="38" fill="#a8751d" stroke="#181209" stroke-width="2.5"/>
        <rect x="-36" y="36" width="60" height="2" fill="#d99e2b"/>
        <rect x="-42" y="38" width="12" height="30" fill="#232b30" stroke="#111517" stroke-width="2"/>
        <path d="M-24 34 V4 H16 V34" fill="none" stroke="#181209" stroke-width="3"/>
        <rect x="-11" y="8" width="14" height="14" fill="#d9a77c" stroke="#181209" stroke-width="1.5"/>
        <rect x="-13" y="4" width="18" height="5" fill="#dce3e6" stroke="#181209" stroke-width="1.5"/>
        <rect x="-13" y="22" width="18" height="14" fill="#234863"/>
        <rect x="28" y="-4" width="6" height="78" fill="#1c2226"/>
        <rect x="30" y="-2" width="2" height="74" fill="#46535c"/>
        <path d="M34 70 H78" stroke="#1c2226" stroke-width="5"/>
        ${loadHtml}
        <circle cx="-24" cy="74" r="11" fill="#0e1214" stroke="#5b6870" stroke-width="2.5"/>
        <circle cx="-24" cy="74" r="4" fill="#a8751d"/>
        <circle cx="14" cy="74" r="12" fill="#0e1214" stroke="#5b6870" stroke-width="2.5"/>
        <circle cx="14" cy="74" r="4.5" fill="#a8751d"/>
      </g>
    </g>
  `;
}

/* ================= 6. СТАЛЬНЫЕ СТЕЛЛАЖИ И ОКОВАННЫЕ КОНТЕЙНЕРЫ ================= */
function postLogisticsZoneSvg(postIndex, rackCount, rackCap, containerObj) {
  const baseX = SHOP_OFFSET_X + postIndex * 200;
  const rackX = baseX + 10;
  const contX = baseX + 134;

  const fillRatio = rackCap > 0 ? Math.min(1, rackCount / rackCap) : 0;
  const boxesToShow = rackCount > 0 ? Math.max(1, Math.round(fillRatio * 9)) : 0;

  let rackBoxesHtml = "";
  for (let b = 0; b < boxesToShow; b++) {
    const col = b % 3;
    const row = Math.floor(b / 3);
    const bx = rackX + 5 + col * 20;
    const by = 286 + row * 22;
    rackBoxesHtml += `
      <rect x="${bx}" y="${by}" width="17" height="16" fill="#9c6d1c" stroke="#1f1606" stroke-width="1.5"/>
      <rect x="${bx + 2}" y="${by + 2}" width="13" height="2" fill="#c99326"/>
    `;
  }

  let containerHtml = "";
  if (containerObj) {
    if (containerObj.state === "full") {
      const qty = getContainerTotalParts(containerObj);
      containerHtml = `
        <g transform="translate(${contX} 296)">
          <rect width="52" height="52" fill="#9c6d1c" stroke="#1f1606" stroke-width="2.5"/>
          <rect x="2" y="2" width="48" height="2" fill="#c99326"/>
          <line x1="0" y1="17" x2="52" y2="17" stroke="#1f1606" stroke-width="2"/>
          <line x1="0" y1="35" x2="52" y2="35" stroke="#1f1606" stroke-width="2"/>
          <rect x="10" y="16" width="32" height="18" fill="#14191c" stroke="#48565e" stroke-width="1"/>
          <text x="26" y="29" text-anchor="middle" font-size="11" font-weight="bold" fill="#e6be6a" font-family="Courier New, monospace">
            ${qty}
          </text>
        </g>
      `;
    } else {
      containerHtml = `
        <g transform="translate(${contX} 312)">
          <rect width="52" height="36" fill="#1c2226" fill-opacity="0.6" stroke="#5b6870" stroke-width="2" stroke-dasharray="5 3"/>
          <text x="26" y="22" text-anchor="middle" font-size="9" font-weight="bold" fill="#9eb0b8" font-family="Courier New, monospace">
            ПУСТО
          </text>
        </g>
      `;
    }
  }

  return `
    <g aria-label="Стеллаж и площадка контейнера поста ${postIndex + 1}">
      <rect x="${rackX}" y="278" width="68" height="70" fill="#181e21" fill-opacity="0.55" stroke="#111517" stroke-width="3"/>
      <line x1="${rackX}" y1="302" x2="${rackX + 68}" y2="302" stroke="#111517" stroke-width="2.5"/>
      <line x1="${rackX}" y1="325" x2="${rackX + 68}" y2="325" stroke="#111517" stroke-width="2.5"/>
      ${rackBoxesHtml}
      <text x="${rackX + 34}" y="362" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#d9b25f" font-family="Courier New, monospace">
        Стеллаж: ${rackCount}/${rackCap}
      </text>

      <rect x="${contX}" y="296" width="52" height="52" fill="none" stroke="#5b6870" stroke-width="1.5" stroke-dasharray="5 4"/>
      ${containerHtml}
    </g>
  `;
}
