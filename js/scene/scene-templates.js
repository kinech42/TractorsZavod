/* ================= 1. ТЕКСТУРЫ МРАЧНОГО СОВЕТСКОГО ЗАВОДА (ПАТТЕРНЫ) ================= */
const workerImageSrc = "./textures/worker.png";
const inspectorImageSrc = "./textures/inspector.png";

function pixelDefs() {
  return `
    <!-- Закопчённый буро-красный кирпич (Линия №1) -->
    <pattern id="px-brick-line-1" width="24" height="16" patternUnits="userSpaceOnUse">
      <rect width="24" height="16" fill="#2c221f"/>
      <rect x="0" y="0" width="24" height="2" fill="#181210"/>
      <rect x="0" y="8" width="24" height="2" fill="#181210"/>
      <rect x="11" y="0" width="2" height="8" fill="#181210"/>
      <rect x="23" y="8" width="2" height="8" fill="#181210"/>
      <rect x="2" y="2" width="8" height="5" fill="#362925"/>
      <rect x="13" y="10" width="9" height="5" fill="#231b18"/>
      <rect x="4" y="3" width="3" height="2" fill="#1f1715"/>
    </pattern>

    <!-- Мрачный сизо-графитовый бетонный блок (Линия №2) -->
    <pattern id="px-brick-line-2" width="32" height="20" patternUnits="userSpaceOnUse">
      <rect width="32" height="20" fill="#23282c"/>
      <rect x="0" y="0" width="32" height="2" fill="#131619"/>
      <rect x="0" y="10" width="32" height="2" fill="#131619"/>
      <rect x="15" y="0" width="2" height="10" fill="#131619"/>
      <rect x="31" y="10" width="2" height="10" fill="#131619"/>
      <rect x="3" y="3" width="10" height="5" fill="#2b3136"/>
      <rect x="18" y="13" width="11" height="5" fill="#1c2024"/>
      <circle cx="7" cy="6" r="1" fill="#121518"/>
    </pattern>

    <!-- Сырая таёжно-болотная кладка с копотью (Линия №3) -->
    <pattern id="px-brick-line-3" width="24" height="16" patternUnits="userSpaceOnUse">
      <rect width="24" height="16" fill="#212924"/>
      <rect x="0" y="0" width="24" height="2" fill="#121714"/>
      <rect x="0" y="8" width="24" height="2" fill="#121714"/>
      <rect x="11" y="0" width="2" height="8" fill="#121714"/>
      <rect x="23" y="8" width="2" height="8" fill="#121714"/>
      <rect x="2" y="2" width="7" height="5" fill="#29332d"/>
      <rect x="14" y="10" width="7" height="5" fill="#19201c"/>
    </pattern>

    <!-- Ледяной сланцево-стальной кирпич (Линия №4) -->
    <pattern id="px-brick-line-4" width="24" height="16" patternUnits="userSpaceOnUse">
      <rect width="24" height="16" fill="#1e2730"/>
      <rect x="0" y="0" width="24" height="2" fill="#10151a"/>
      <rect x="0" y="8" width="24" height="2" fill="#10151a"/>
      <rect x="11" y="0" width="2" height="8" fill="#10151a"/>
      <rect x="23" y="8" width="2" height="8" fill="#10151a"/>
      <rect x="2" y="2" width="8" height="5" fill="#26323d"/>
      <rect x="13" y="10" width="8" height="5" fill="#171f26"/>
    </pattern>

    <!-- Чугунно-антрацитовая стена (Цех дооснащения) -->
    <pattern id="px-brick-retrofit" width="28" height="18" patternUnits="userSpaceOnUse">
      <rect width="28" height="18" fill="#252326"/>
      <rect x="0" y="0" width="28" height="2" fill="#131214"/>
      <rect x="0" y="9" width="28" height="2" fill="#131214"/>
      <rect x="13" y="0" width="2" height="9" fill="#131214"/>
      <rect x="27" y="9" width="2" height="9" fill="#131214"/>
      <rect x="3" y="3" width="8" height="4" fill="#302d31"/>
      <rect x="16" y="12" width="9" height="4" fill="#1c1a1d"/>
    </pattern>
    <!-- Облупленные советские панели нижней части стен (5 вариантов) -->
    <pattern id="px-wall-line-1" width="32" height="48" patternUnits="userSpaceOnUse">
      <rect width="32" height="48" fill="#222d28"/>
      <rect x="2" y="2" width="28" height="44" fill="#28352f"/>
      <path d="M8 0 V14 L11 22" stroke="#161d1a" stroke-width="1.5" fill="none"/>
      <rect x="18" y="30" width="8" height="12" fill="#1c2420"/>
    </pattern>

    <pattern id="px-wall-line-2" width="32" height="48" patternUnits="userSpaceOnUse">
      <rect width="32" height="48" fill="#22282d"/>
      <rect x="1" y="1" width="30" height="46" fill="#293138"/>
      <circle cx="4" cy="4" r="1.2" fill="#121619"/>
      <circle cx="28" cy="4" r="1.2" fill="#121619"/>
      <circle cx="4" cy="44" r="1.2" fill="#121619"/>
      <circle cx="28" cy="44" r="1.2" fill="#121619"/>
      <rect x="12" y="18" width="9" height="14" fill="#382519" opacity="0.45"/>
    </pattern>

    <pattern id="px-wall-line-3" width="32" height="48" patternUnits="userSpaceOnUse">
      <rect width="32" height="48" fill="#1c2620"/>
      <rect x="2" y="2" width="28" height="44" fill="#233028"/>
      <path d="M0 24 H32" stroke="#131a16" stroke-width="2"/>
      <rect x="6" y="6" width="12" height="8" fill="#18211b"/>
    </pattern>

    <pattern id="px-wall-line-4" width="32" height="48" patternUnits="userSpaceOnUse">
      <rect width="32" height="48" fill="#1b242e"/>
      <rect x="2" y="2" width="28" height="44" fill="#212d39"/>
      <line x1="16" y1="0" x2="16" y2="48" stroke="#131a21" stroke-width="2"/>
      <rect x="5" y="10" width="6" height="18" fill="#2b3a4a"/>
    </pattern>

    <pattern id="px-wall-retrofit" width="32" height="48" patternUnits="userSpaceOnUse">
      <rect width="32" height="48" fill="#242226"/>
      <rect x="2" y="2" width="28" height="44" fill="#2d2a30"/>
      <rect x="8" y="8" width="16" height="32" fill="#211f23"/>
      <rect x="14" y="0" width="4" height="16" fill="#151317"/>
    </pattern>

    <!-- Потрескавшийся бетон и рифлёный настил пола -->
    <pattern id="px-concrete-dark" width="24" height="24" patternUnits="userSpaceOnUse">
      <rect width="24" height="24" fill="#202629"/>
      <rect x="0" y="0" width="24" height="2" fill="#14181a"/>
      <rect x="0" y="0" width="2" height="24" fill="#14181a"/>
      <rect x="6" y="7" width="3" height="2" fill="#293136"/>
      <rect x="15" y="16" width="4" height="2" fill="#171b1e"/>
    </pattern>

    <pattern id="px-floor-steel" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="16" height="16" fill="#1d242b"/>
      <line x1="0" y1="0" x2="16" y2="0" stroke="#111519" stroke-width="2"/>
      <line x1="3" y1="5" x2="7" y2="9" stroke="#2d3842" stroke-width="1.5"/>
      <line x1="11" y1="9" x2="15" y2="13" stroke="#2d3842" stroke-width="1.5"/>
    </pattern>

    <pattern id="px-hazard" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#9e6718"/>
      <polygon points="0,0 6,0 0,6" fill="#141719"/>
      <polygon points="12,0 12,6 6,12 0,12" fill="#141719"/>
    </pattern>

    <linearGradient id="lamp-cone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f5c96b" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#f5c96b" stop-opacity="0"/>
    </linearGradient>
  `;
}
function cabinStand() {
  const ox = SHOP_OFFSET_X;
  return `
    <g aria-label="Стапель для сборки кабины">
      <rect x="${ox + 38}" y="250" width="90" height="8" fill="#1a2024"/>
      <rect x="${ox + 42}" y="236" width="12" height="14" fill="#2c363b"/>
      <rect x="${ox + 112}" y="236" width="12" height="14" fill="#2c363b"/>
      <rect x="${ox + 34}" y="232" width="98" height="5" fill="#8f6218"/>
    </g>
  `;
}

function worker(x, active, workerObj, canRankUp = false, y = 204, idAttr = "") {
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

  return `
    <g ${idStr} transform="translate(${x} ${y})">
      <g class="${active ? "worker-active" : ""}">
        <image href="${workerImageSrc}" x="-25" y="0" width="50" height="72" preserveAspectRatio="xMidYMid meet" style="image-rendering: pixelated"/>
      </g>
      ${canRankUp ? `
        <g transform="translate(0 -14)">
          <rect x="-14" y="-8" width="28" height="18" fill="#3a9e5d" stroke="#14191c" stroke-width="1.5"/>
          <text x="0" y="5" text-anchor="middle" font-size="12" font-weight="bold" fill="#14191c">⬆️</text>
        </g>
      ` : ""}
      <rect x="-18" y="72" width="36" height="16" fill="#14191c" stroke="#48565e" stroke-width="1"/>
      <text x="0" y="84" text-anchor="middle" font-size="10" font-weight="bold" fill="#cfd8dc" font-family="Courier New, monospace">${workerObj.rank} р.</text>
    </g>
  `;
}

function cabin(x, y, bodyColor = "#5c6670", isPainted = false, hasSafetyCage = false) {
  const glassFill = isPainted ? "#6ba3b8" : "#445a63";
  return `
    <g transform="translate(${x} ${y})">
      <rect x="6" y="0" width="46" height="4" fill="${bodyColor}" stroke="#181211" stroke-width="1.5"/>
      <rect x="8" y="4" width="42" height="48" fill="${bodyColor}" stroke="#181211" stroke-width="2"/>
      <rect x="13" y="8" width="16" height="20" fill="${glassFill}" stroke="#14191c" stroke-width="1.5"/>
      <rect x="33" y="8" width="13" height="20" fill="${glassFill}" stroke="#14191c" stroke-width="1.5"/>
      <rect x="15" y="10" width="4" height="9" fill="#a8d5e5" opacity="0.45"/>
      <rect x="31" y="33" width="6" height="2" fill="#14191c"/>
      ${hasSafetyCage ? `
        <path d="M5 52 V-3 H53 V52" fill="none" stroke="#d99e2b" stroke-width="2.5"/>
        <line x1="29" y1="-3" x2="29" y2="4" stroke="#d99e2b" stroke-width="2"/>
      ` : ""}
    </g>
  `;
}
/* ================= 2. КАРИКАТУРНЫЕ СОВЕТСКИЕ АГИТ-ПЛАКАТЫ ================= */
function sovietCaricaturePostersSvg(lineId = "line-1") {
  const ox = SHOP_OFFSET_X;

  // Левый плакат (у 2-го поста) — карикатура на бракодела и прогульщика
  const leftPosters = {
    "line-1": `
      <g transform="translate(${ox + 216} 96)">
        <rect width="58" height="72" fill="#b5a68e" stroke="#181410" stroke-width="2"/>
        <rect x="4" y="4" width="50" height="44" fill="#782219"/>
        <!-- Карикатурный бракодел с огромным носом и кривым молотком -->
        <circle cx="28" cy="22" r="9" fill="#d9a279" stroke="#14100d" stroke-width="1.5"/>
        <polygon points="36,20 46,23 36,25" fill="#c94a38"/>
        <rect x="21" y="11" width="14" height="4" fill="#1d2226"/>
        <rect x="20" y="31" width="16" height="15" fill="#2c353b"/>
        <line x1="12" y1="36" x2="21" y2="26" stroke="#c99326" stroke-width="3"/>
        <rect x="8" y="21" width="10" height="6" transform="rotate(-25 12 24)" fill="#14181a"/>
        <text x="29" y="57" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#1c1612" font-family="Courier New, monospace">БРАКОДЕЛУ —</text>
        <text x="29" y="66" text-anchor="middle" font-size="7" font-weight="bold" fill="#782219" font-family="Courier New, monospace">БОЙ!</text>
      </g>`,
    "line-2": `
      <g transform="translate(${ox + 216} 96)">
        <rect width="58" height="72" fill="#b5a68e" stroke="#181410" stroke-width="2"/>
        <rect x="4" y="4" width="50" height="44" fill="#1e3647"/>
        <!-- Карикатурный пузатый лентяй с бутылкой -->
        <ellipse cx="27" cy="34" rx="12" ry="11" fill="#3a474f" stroke="#111518" stroke-width="1.5"/>
        <circle cx="27" cy="19" r="8" fill="#d9a279" stroke="#111518" stroke-width="1.5"/>
        <rect x="38" y="22" width="5" height="12" fill="#3a9e5d" stroke="#111518" stroke-width="1"/>
        <line x1="10" y1="10" x2="48" y2="42" stroke="#b8291d" stroke-width="3"/>
        <text x="29" y="57" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#1c1612" font-family="Courier New, monospace">ПРОГУЛ —</text>
        <text x="29" y="66" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#782219" font-family="Courier New, monospace">ВРАГ ПЛАНА!</text>
      </g>`,
    "line-3": `
      <g transform="translate(${ox + 216} 96)">
        <rect width="58" height="72" fill="#b5a68e" stroke="#181410" stroke-width="2"/>
        <rect x="4" y="4" width="50" height="44" fill="#1f3b28"/>
        <!-- Карикатурный богатырь-передовик с шестернёй -->
        <rect x="18" y="26" width="22" height="20" fill="#782219" stroke="#111518" stroke-width="1.5"/>
        <circle cx="29" cy="18" r="8" fill="#d9a279" stroke="#111518" stroke-width="1.5"/>
        <circle cx="42" cy="24" r="7" fill="none" stroke="#d99e2b" stroke-width="3" stroke-dasharray="3 2"/>
        <text x="29" y="57" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#1c1612" font-family="Courier New, monospace">ДАЁШЬ</text>
        <text x="29" y="66" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#1f3b28" font-family="Courier New, monospace">ПЯТИЛЕТКУ!</text>
      </g>`,
    "line-4": `
      <g transform="translate(${ox + 216} 96)">
        <rect width="58" height="72" fill="#b5a68e" stroke="#181410" stroke-width="2"/>
        <rect x="4" y="4" width="50" height="44" fill="#1a2f42"/>
        <!-- Карикатурный трактор давит бюрократа-бумажку -->
        <rect x="10" y="22" width="24" height="14" fill="#c93828" stroke="#111518" stroke-width="1.5"/>
        <circle cx="15" cy="38" r="6" fill="#14181a"/>
        <circle cx="30" cy="38" r="6" fill="#14181a"/>
        <polygon points="36,36 48,30 48,42" fill="#e6dec8"/>
        <text x="29" y="57" text-anchor="middle" font-size="6" font-weight="bold" fill="#1c1612" font-family="Courier New, monospace">СЕВЕР ЖДЁТ</text>
        <text x="29" y="66" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#782219" font-family="Courier New, monospace">ТЯГАЧИ!</text>
      </g>`,
    "retrofit": `
      <g transform="translate(${ox + 216} 96)">
        <rect width="58" height="72" fill="#b5a68e" stroke="#181410" stroke-width="2"/>
        <rect x="4" y="4" width="50" height="44" fill="#5e241b"/>
        <!-- Карикатура: огромный гаечный ключ закручивает болт -->
        <path d="M12 34 L36 14 L42 20 L18 40 Z" fill="#cfd8dc" stroke="#111518" stroke-width="1.5"/>
        <circle cx="39" cy="17" r="7" fill="#cfd8dc" stroke="#111518" stroke-width="1.5"/>
        <circle cx="41" cy="15" r="3" fill="#5e241b"/>
        <text x="29" y="57" text-anchor="middle" font-size="6" font-weight="bold" fill="#1c1612" font-family="Courier New, monospace">КРЕПИ</text>
        <text x="29" y="66" text-anchor="middle" font-size="6.5" font-weight="bold" fill="#782219" font-family="Courier New, monospace">НАВЕСКУ!</text>
      </g>`
  };

  // Правый широкий стенд-карикатура (у 5-го поста)
  const rightPosters = {
    "line-1": { bg: "#5c1f19", top: "НЕ БОЛТАЙ У СТАНКА —", bot: "ТРАКТОР ЖДЁТ СТРАНА!" },
    "line-2": { bg: "#212b33", top: "СДАЛ НОРМУ — ЧЕСТЬ,", bot: "СОРВАЛ — ПОЗОР!" },
    "line-3": { bg: "#1b3624", top: "БЕРЕГИ ИНСТРУМЕНТ", bot: "КАК ЗЕНИЦУ ОКА!" },
    "line-4": { bg: "#1a2d3d", top: "МОРОЗ НЕ ПОМЕХА", bot: "СТАЛЬНОМУ ЦЕХУ!" },
    "retrofit": { bg: "#4a231c", top: "КАЖДОМУ ТРАКТОРУ —", bot: "МОЩНЫЙ КОВШ!" }
  };
  const rp = rightPosters[lineId] || rightPosters["line-1"];

  return `
    <g pointer-events="none" aria-label="Советские карикатурные плакаты">
      ${leftPosters[lineId] || leftPosters["line-1"]}
      <g transform="translate(${ox + 858} 102)">
        <rect width="98" height="54" fill="#9e917d" stroke="#181410" stroke-width="2"/>
        <rect x="4" y="4" width="90" height="46" fill="${rp.bg}"/>
        <polygon points="16,12 18,18 24,18 19,22 21,28 16,24 11,28 13,22 8,18 14,18" fill="#d99e2b"/>
        <text x="56" y="21" text-anchor="middle" font-size="5.8" font-weight="bold" fill="#f0e6d2" font-family="Courier New, monospace">${rp.top}</text>
        <text x="56" y="34" text-anchor="middle" font-size="6.2" font-weight="bold" fill="#ffd97d" font-family="Courier New, monospace">${rp.bot}</text>
        <line x1="8" y1="42" x2="90" y2="42" stroke="#d99e2b" stroke-width="1.5"/>
      </g>
    </g>
  `;
}
/* ================= 3. АУТЕНТИЧНЫЙ РЕКВИЗИТ СОВЕТСКОГО ЗАВОДА НА ЗАДНЕМ ПЛАНЕ ================= */
function sovietFactoryPropsSvg(lineId = "line-1") {
  const ox = SHOP_OFFSET_X;

  // Общий реквизит для всех цехов: пожарный щит, электрощиток с черепом и масляные пятна
  const commonProps = `
    <!-- Пожарный щит у 1-го поста -->
    <g transform="translate(${ox + 72} 178)">
      <rect width="34" height="44" fill="#6e1f17" stroke="#14100e" stroke-width="2"/>
      <rect x="3" y="3" width="28" height="38" fill="#82251c"/>
      <line x1="9" y1="6" x2="9" y2="38" stroke="#14181a" stroke-width="2"/>
      <polygon points="15,28 23,28 19,39" fill="#a82c20" stroke="#14100e" stroke-width="1"/>
      <line x1="26" y1="7" x2="26" y2="37" stroke="#c99326" stroke-width="2"/>
    </g>

    <!-- Электрощиток с табличкой высокого напряжения у 3-го поста -->
    <g transform="translate(${ox + 482} 176)">
      <rect width="28" height="40" fill="#2c353b" stroke="#111518" stroke-width="2"/>
      <rect x="6" y="8" width="16" height="14" fill="#c99326" stroke="#111518" stroke-width="1"/>
      <polygon points="14,10 11,16 15,16 13,20 18,14 14,14" fill="#111518"/>
      <rect x="28" y="16" width="5" height="10" fill="#782219"/>
    </g>
  `;

  // Уникальный реквизит для каждой линии и Цеха дооснащения
  const uniqueProps = {
    "line-1": `
      <!-- Ржавые бочки с солидолом, мазутное пятно и тележка с газовыми баллонами -->
      <ellipse cx="${ox + 345}" cy="264" rx="26" ry="4" fill="#101314" opacity="0.8"/>
      <g transform="translate(${ox + 322} 214)">
        <rect x="0" y="12" width="22" height="36" fill="#5e2a1e" stroke="#14100e" stroke-width="2"/>
        <line x1="0" y1="24" x2="22" y2="24" stroke="#14100e" stroke-width="2"/>
        <line x1="0" y1="36" x2="22" y2="36" stroke="#14100e" stroke-width="2"/>
        <rect x="25" y="16" width="20" height="32" fill="#2c3d35" stroke="#14100e" stroke-width="2"/>
      </g>
      <g transform="translate(${ox + 668} 202)">
        <rect x="4" y="10" width="11" height="46" rx="4" fill="#1e4d6b" stroke="#101518" stroke-width="1.5"/>
        <rect x="18" y="12" width="11" height="44" rx="4" fill="#782219" stroke="#101518" stroke-width="1.5"/>
        <line x1="2" y1="56" x2="32" y2="56" stroke="#14181a" stroke-width="3"/>
      </g>`,

    "line-2": `
      <!-- Чугунный сверлильный станок и штабель стальных швеллеров -->
      <g transform="translate(${ox + 325} 194)">
        <rect x="6" y="54" width="32" height="10" fill="#1c2226" stroke="#0e1214" stroke-width="2"/>
        <rect x="16" y="14" width="10" height="40" fill="#2b353b" stroke="#0e1214" stroke-width="2"/>
        <rect x="8" y="6" width="26" height="14" fill="#36424a" stroke="#0e1214" stroke-width="2"/>
        <line x1="21" y1="20" x2="21" y2="36" stroke="#9eb0b8" stroke-width="2"/>
      </g>
      <g transform="translate(${ox + 662} 234)">
        <rect x="0" y="16" width="44" height="12" fill="#3a434a" stroke="#111518" stroke-width="1.5"/>
        <rect x="4" y="6" width="36" height="10" fill="#4b565e" stroke="#111518" stroke-width="1.5"/>
      </g>`,

    "line-3": `
      <!-- Штабель брёвен для испытаний лесовоза и такелажные цепи на стене -->
      <g transform="translate(${ox + 656} 226)">
        <circle cx="10" cy="26" r="9" fill="#52361f" stroke="#1a110a" stroke-width="2"/>
        <circle cx="28" cy="26" r="9" fill="#452d19" stroke="#1a110a" stroke-width="2"/>
        <circle cx="46" cy="26" r="9" fill="#593b22" stroke="#1a110a" stroke-width="2"/>
        <circle cx="19" cy="11" r="9" fill="#614025" stroke="#1a110a" stroke-width="2"/>
        <circle cx="37" cy="11" r="9" fill="#4d321c" stroke="#1a110a" stroke-width="2"/>
      </g>
      <path d="M${ox + 335} 178 Q${ox + 345} 215 ${ox + 355} 178" fill="none" stroke="#5c6870" stroke-width="3" stroke-dasharray="4 3"/>`,

    "line-4": `
      <!-- Запасные гусеничные траки и бочки с арктической соляркой -->
      <g transform="translate(${ox + 324} 218)">
        <rect x="0" y="28" width="42" height="14" rx="4" fill="#222a30" stroke="#0e1215" stroke-width="2"/>
        <rect x="4" y="14" width="34" height="14" rx="4" fill="#2d3840" stroke="#0e1215" stroke-width="2"/>
        <line x1="8" y1="28" x2="8" y2="42" stroke="#5b6870" stroke-width="2"/>
        <line x1="20" y1="28" x2="20" y2="42" stroke="#5b6870" stroke-width="2"/>
        <line x1="32" y1="28" x2="32" y2="42" stroke="#5b6870" stroke-width="2"/>
      </g>
      <g transform="translate(${ox + 668} 214)">
        <rect x="0" y="12" width="22" height="36" fill="#234863" stroke="#0f1b24" stroke-width="2"/>
        <rect x="25" y="12" width="22" height="36" fill="#2b5675" stroke="#0f1b24" stroke-width="2"/>
      </g>`,

    "retrofit": `
      <!-- Пирамида с гидроцилиндрами и стенд с огромными гаечными ключами -->
      <g transform="translate(${ox + 520} 182)">
        <rect width="54" height="42" fill="#23282c" stroke="#111518" stroke-width="2"/>
        <line x1="12" y1="8" x2="12" y2="34" stroke="#9eb0b8" stroke-width="3"/>
        <line x1="27" y1="8" x2="27" y2="34" stroke="#d99e2b" stroke-width="4"/>
        <line x1="42" y1="8" x2="42" y2="34" stroke="#9eb0b8" stroke-width="3"/>
      </g>`
  };

  return `<g pointer-events="none">${commonProps}${uniqueProps[lineId] || uniqueProps["line-1"]}</g>`;
}
/* ================= 4. ИНДУСТРИАЛЬНЫЙ ИНТЕРЬЕР МРАЧНОГО СОВЕТСКОГО ЦЕХА (3000x450) ================= */
function factoryBackdrop(modelName = "ЧЛМЗ-310", lineNumber = 1, lineId = "line-1") {
  const ox = SHOP_OFFSET_X;
  const brickFill = `url(#px-brick-${lineId})`;
  const wallFill = `url(#px-wall-${lineId})`;
  const floorFill = lineId === "line-4" || lineId === "retrofit" ? "url(#px-floor-steel)" : "url(#px-concrete-dark)";

  let windowsHtml = "";
  for (let x = ox + 60; x <= ox + 1640; x += 280) {
    windowsHtml += `
      <g transform="translate(${x} 76)">
        <rect width="124" height="86" fill="#323d42" stroke="#14181a" stroke-width="3"/>
        <rect x="6" y="6" width="112" height="74" fill="#263034"/>
        <!-- Грязь, копоть и трещина на заводском стекле -->
        <rect x="8" y="8" width="24" height="16" fill="#3c4b52" opacity="0.45"/>
        <path d="M88 12 L102 28 L94 44" fill="none" stroke="#14181a" stroke-width="1.5"/>
        <line x1="41" y1="0" x2="41" y2="86" stroke="#14181a" stroke-width="3"/>
        <line x1="83" y1="0" x2="83" y2="86" stroke="#14181a" stroke-width="3"/>
        <line x1="0" y1="28" x2="124" y2="28" stroke="#14181a" stroke-width="2.5"/>
        <line x1="0" y1="56" x2="124" y2="56" stroke="#14181a" stroke-width="2.5"/>
      </g>
    `;
  }

  let lightsHtml = "";
  for (let x = 150; x <= 2860; x += 260) {
    lightsHtml += `
      <g transform="translate(${x} 16)">
        <polygon points="-16,20 16,20 88,254 -88,254" fill="url(#lamp-cone)"/>
        <rect x="-1" y="0" width="2" height="16" fill="#14181a"/>
        <polygon points="-20,18 20,18 12,10 -12,10" fill="#181e21" stroke="#0d1012" stroke-width="1.5"/>
        <rect x="-8" y="18" width="16" height="3" fill="#f5c96b"/>
      </g>
    `;
  }

  let columnsHtml = "";
  for (let x = ox - 12; x <= 2900; x += 400) {
    columnsHtml += `
      <g transform="translate(${x} 16)">
        <rect width="16" height="254" fill="#202629" stroke="#0f1214" stroke-width="2"/>
        <rect x="3" y="0" width="3" height="254" fill="#2d363b"/>
        <rect x="-3" y="242" width="22" height="12" fill="#171b1e" stroke="#0b0d0f" stroke-width="1.5"/>
      </g>
    `;
  }

  let floorJointsHtml = "";
  for (let x = 150; x < 3000; x += 150) {
    floorJointsHtml += `<line x1="${x}" y1="270" x2="${x - 35}" y2="450" stroke="#15191b" stroke-width="2"/>`;
  }

  return `
    <g aria-label="Мрачный интерьер советского цеха">
      <rect width="3000" height="175" fill="${brickFill}"/>
      <rect x="0" y="175" width="3000" height="95" fill="${wallFill}"/>
      <rect x="0" y="173" width="3000" height="4" fill="#14181a"/>
      <rect x="0" y="258" width="3000" height="10" fill="url(#px-hazard)"/>
      <rect x="0" y="0" width="3000" height="16" fill="#14181a"/>
      <rect x="0" y="52" width="3000" height="10" fill="#2b231d" stroke="#14100d" stroke-width="1.5"/>
      <rect x="0" y="66" width="3000" height="4" fill="#1f2528"/>
      ${windowsHtml}
      ${columnsHtml}
      ${lightsHtml}
      ${sovietFactoryPropsSvg(lineId)}
      ${sovietCaricaturePostersSvg(lineId)}

      <!-- Табличка с названием цеха и модели (пропорции и координаты сохранены) -->
      <g transform="translate(${ox + 490} 92)">
        <rect width="230" height="34" fill="#14191c" stroke="#b88220" stroke-width="2"/>
        ${lineNumber === "Д"
          ? `<text x="115" y="21" text-anchor="middle" font-size="13" font-weight="bold" fill="#ffd97d" font-family="Courier New, monospace">ЦЕХ ДООСНАЩЕНИЯ</text>`
          : `<text x="115" y="14" text-anchor="middle" font-size="10" font-weight="bold" fill="#9eb0b8" font-family="Courier New, monospace">СБОРОЧНЫЙ ЦЕХ • ЛИНИЯ №${lineNumber}</text>
             <text x="115" y="28" text-anchor="middle" font-size="12" font-weight="bold" fill="#ffd97d" font-family="Courier New, monospace">МОДЕЛЬ: ${modelName}</text>`
        }
      </g>

      <rect x="0" y="270" width="3000" height="180" fill="${floorFill}"/>
      <line x1="0" y1="270" x2="3000" y2="270" stroke="#111517" stroke-width="3"/>
      ${floorJointsHtml}
      <line x1="0" y1="418" x2="3000" y2="418" stroke="#9c701c" stroke-width="3" stroke-dasharray="28 20" opacity="0.4"/>
    </g>
  `;
}

function postStationsBackdrop() {
  const ox = SHOP_OFFSET_X;
  return `
    <g aria-label="Старое оборудование постов">
      <rect x="${ox + 14}" y="188" width="44" height="74" fill="#23292c" stroke="#101314" stroke-width="2"/>
      <rect x="${ox + 20}" y="193" width="32" height="16" fill="#3a525c" stroke="#101314" stroke-width="1.5"/>
      <rect x="${ox + 22}" y="217" width="14" height="16" fill="#7d5616"/>
      <rect x="${ox + 218}" y="176" width="56" height="36" fill="#30271f" stroke="#14100c" stroke-width="2"/>
      <rect x="${ox + 362}" y="218" width="30" height="46" fill="#591e17" stroke="#1a0907" stroke-width="2"/>
      <rect x="${ox + 422}" y="216" width="24" height="48" fill="#182c3b" stroke="#0c151c" stroke-width="2"/>
      <rect x="${ox + 452}" y="220" width="22" height="44" fill="#5e3612" stroke="#1f1206" stroke-width="2"/>
      <rect x="${ox + 618}" y="196" width="38" height="68" fill="#252e2c" stroke="#101413" stroke-width="2"/>
      <rect x="${ox + 816}" y="206" width="54" height="58" fill="none" stroke="#181d21" stroke-width="3"/>
    </g>
  `;
}

function shopVerticalExtensionSvg(lineId = "line-1") {
  const styles = {
    "line-1": { truss: "#2e3134", pipeMain: "#52251f", pipeSub: "#3b444a", roofTint: "#121416" },
    "line-2": { truss: "#2a3035", pipeMain: "#424d54", pipeSub: "#32393f", roofTint: "#111417" },
    "line-3": { truss: "#222e27", pipeMain: "#23422e", pipeSub: "#3b444a", roofTint: "#0f1411" },
    "line-4": { truss: "#202b36", pipeMain: "#223d54", pipeSub: "#3b444a", roofTint: "#0f1318" },
    "retrofit": { truss: "#2d3034", pipeMain: "#3f4950", pipeSub: "#522c23", roofTint: "#121416" }
  };
  const st = styles[lineId] || styles["line-1"];

  let trussesHtml = "";
  let basementColsHtml = "";
  for (let x = 0; x < 3000; x += 250) {
    trussesHtml += `
      <g>
        <rect x="${x}" y="-165" width="12" height="165" fill="#191e21" stroke="#0d1012" stroke-width="2"/>
        <path d="M${x + 12} -155 L${x + 125} -85 L${x + 250} -155" fill="none" stroke="${st.truss}" stroke-width="5"/>
        <path d="M${x + 12} -85 H${x + 250}" fill="none" stroke="${st.truss}" stroke-width="4"/>
        <line x1="${x + 70}" y1="-120" x2="${x + 70}" y2="-85" stroke="${st.truss}" stroke-width="3"/>
        <line x1="${x + 125}" y1="-155" x2="${x + 125}" y2="-85" stroke="${st.truss}" stroke-width="3"/>
        <line x1="${x + 180}" y1="-120" x2="${x + 180}" y2="-85" stroke="${st.truss}" stroke-width="3"/>
        <rect x="${x + 55}" y="-195" width="140" height="24" fill="#192832" stroke="#0d1012" stroke-width="2"/>
        <line x1="${x + 102}" y1="-195" x2="${x + 102}" y2="-171" stroke="#0d1012" stroke-width="2"/>
        <line x1="${x + 148}" y1="-195" x2="${x + 148}" y2="-171" stroke="#0d1012" stroke-width="2"/>
      </g>
    `;
    basementColsHtml += `
      <rect x="${x + 20}" y="468" width="28" height="202" fill="#181d21" stroke="#0b0e10" stroke-width="2"/>
      <rect x="${x + 12}" y="468" width="44" height="14" fill="#232a2e" stroke="#0b0e10" stroke-width="2"/>
    `;
  }

  return `
    <g pointer-events="none">
      <rect x="0" y="-220" width="3000" height="220" fill="${st.roofTint}"/>
      <rect x="0" y="-220" width="3000" height="22" fill="#0f1215"/>
      <rect x="0" y="-198" width="3000" height="8" fill="${st.pipeMain}"/>
      ${trussesHtml}
      <rect x="0" y="-68" width="3000" height="26" fill="#232b30" stroke="#0f1214" stroke-width="2.5"/>
      <line x1="0" y1="-55" x2="3000" y2="-55" stroke="#151a1d" stroke-width="2"/>
    </g>
    <g pointer-events="none">
      <rect x="0" y="450" width="3000" height="220" fill="#0f1214"/>
      <rect x="0" y="450" width="3000" height="18" fill="#242a2e" stroke="#0b0d0f" stroke-width="2"/>
      <line x1="0" y1="459" x2="3000" y2="459" stroke="#465259" stroke-width="2" stroke-dasharray="14 8"/>
      ${basementColsHtml}
      <rect x="0" y="512" width="3000" height="16" fill="${st.pipeMain}" stroke="#0b0d0f" stroke-width="2"/>
      <rect x="0" y="542" width="3000" height="12" fill="${st.pipeSub}" stroke="#0b0d0f" stroke-width="2"/>
      <rect x="0" y="588" width="3000" height="20" fill="#1d2326" stroke="#0b0d0f" stroke-width="2"/>
      <rect x="0" y="635" width="3000" height="35" fill="#090b0c"/>
      <line x1="0" y1="635" x2="3000" y2="635" stroke="#252c30" stroke-width="2"/>
    </g>
  `;
}

function excursionGroupSvg(x = 60) {
  const tourists = [
    { dx: -26, coat: "#3b5978" },
    { dx: -48, coat: "#5a4232" },
    { dx: -70, coat: "#2d5c43" }
  ];

  const touristsHtml = tourists.map(t => `
    <g transform="translate(${t.dx} 0)">
      <ellipse cx="0" cy="68" rx="11" ry="2.5" fill="#0d1114" opacity="0.55"/>
      <rect x="-7" y="52" width="5" height="14" fill="#181e21"/>
      <rect x="2" y="52" width="5" height="14" fill="#181e21"/>
      <rect x="-10" y="25" width="20" height="28" fill="${t.coat}" stroke="#111518" stroke-width="1.5"/>
      <rect x="-6" y="11" width="12" height="13" fill="#d9a77c" stroke="#18120e" stroke-width="1.5"/>
      <rect x="-8" y="6" width="16" height="6" fill="#eef3f5" stroke="#181e21" stroke-width="1.5"/>
    </g>
  `).join("");

  return `
    <g id="excursion-group" transform="translate(${x} 372)" pointer-events="none" aria-label="Промышленная экскурсия ЧЛМЗ">
      ${touristsHtml}
      <g>
        <ellipse cx="0" cy="68" rx="12" ry="3" fill="#0d1114" opacity="0.6"/>
        <rect x="-8" y="52" width="6" height="14" fill="#182024"/>
        <rect x="2" y="52" width="6" height="14" fill="#182024"/>
        <rect x="-11" y="24" width="22" height="29" fill="#9c6d1c" stroke="#181209" stroke-width="1.5"/>
`;
}