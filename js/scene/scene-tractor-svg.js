/* ================= 1. ОТРИСОВКА НАВЕСНОГО ОБОРУДОВАНИЯ НА ТРАКТОРЕ ================= */
function tractorAttachmentsSvg(frontId, rearId) {
  let html = "";

  // Передняя навеска (крепится спереди рамы, x > 120)
  if (frontId === "front_bucket") {
    html += `
      <path d="M88 38 L138 56 L142 62 L86 44 Z" fill="#46535c" stroke="#14191c" stroke-width="1.5"/>
      <path d="M138 42 H152 L162 66 H136 Z" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
    `;
  } else if (frontId === "front_blade") {
    html += `
      <rect x="118" y="54" width="22" height="6" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
      <path d="M138 38 Q152 54 146 72 H134 V38 Z" fill="#c97d20" stroke="#14191c" stroke-width="2"/>
    `;
  } else if (frontId === "front_log_grab") {
    html += `
      <path d="M90 36 L136 52 L134 58 L88 42 Z" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
      <path d="M134 36 C156 36, 162 50, 148 54 C162 56, 156 70, 134 68 Z" fill="#8f2d22" stroke="#14191c" stroke-width="2"/>
    `;
  }

  // Задняя навеска (крепится сзади рамы, x < 0)
  if (rearId === "rear_brush") {
    html += `
      <rect x="-18" y="46" width="18" height="6" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
      <circle cx="-26" cy="64" r="13" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
      <circle cx="-26" cy="64" r="6" fill="#2c353b"/>
    `;
  } else if (rearId === "rear_excavator") {
    html += `
      <path d="M-4 46 L-26 16 L-44 38 L-38 42 L-25 25 L-8 50 Z" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
      <path d="M-46 36 L-56 50 L-42 54 Z" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
    `;
  } else if (rearId === "rear_winch") {
    html += `
      <rect x="-22" y="34" width="22" height="24" fill="#3a434a" stroke="#14191c" stroke-width="2"/>
      <circle cx="-11" cy="46" r="6" fill="#7c8b94" stroke="#14191c" stroke-width="1.5"/>
    `;
  }

  return html;
}

/* ================= 2. УНИВЕРСАЛЬНЫЙ РЕНДЕР 4 МОДЕЛЕЙ ТРАКТОРОВ (ГРУНТ / ЭМАЛЬ / НАВЕСКА) ================= */
function tractor(x, withRadiator, withCabin, withWheels, modelId = "chlmz-310", isPainted = false, frontAttachment = null, rearAttachment = null) {
  const model = TRACTOR_MODELS[modelId] || TRACTOR_MODELS["chlmz-310"];
  const vis = model.visual;

  const bodyColor = isPainted ? vis.paintedColor : vis.primerColor;
  const stripeColor = isPainted ? vis.stripeColor : "#3a424d";
  const rimColor = isPainted ? vis.rimColor : "#4a525e";
  const hoodHeight = vis.chassisType === "crawler_tracks" || vis.chassisType === "wheels_equal_large" ? 31 : 28;
  const hoodTopY = 42 - hoodHeight;

  let chassisHtml = "";
  if (withWheels) {
    if (vis.chassisType === "crawler_tracks") {
      chassisHtml = `
        <rect x="-6" y="45" width="128" height="32" rx="14" fill="#14191c" stroke="#090c0d" stroke-width="2.5"/>
        <rect x="4" y="51" width="108" height="20" rx="8" fill="#2c353b" stroke="#14191c" stroke-width="2"/>
        <circle cx="14" cy="61" r="8" fill="${rimColor}" stroke="#14191c" stroke-width="2"/>
        <circle cx="42" cy="63" r="6" fill="${rimColor}" stroke="#14191c" stroke-width="1.5"/>
        <circle cx="66" cy="63" r="6" fill="${rimColor}" stroke="#14191c" stroke-width="1.5"/>
        <circle cx="98" cy="61" r="8" fill="${rimColor}" stroke="#14191c" stroke-width="2"/>
        <path d="M2 45 H114 M2 77 H114" stroke="#48565e" stroke-width="2" stroke-dasharray="6 4"/>
      `;
    } else if (vis.chassisType === "wheels_equal_large") {
      chassisHtml = `
        <path d="M-7 43 V29 L4 21 H32 L40 29 V43" fill="none" stroke="${bodyColor}" stroke-width="6"/>
        <path d="M78 43 V29 L88 21 H114 L123 29 V43" fill="none" stroke="${bodyColor}" stroke-width="6"/>
        <g class="tractor-rear-wheel"><circle cx="16" cy="58" r="20" fill="#14191c" stroke="#090c0d" stroke-width="2"/><circle cx="16" cy="58" r="10.5" fill="${rimColor}" stroke="#181e21" stroke-width="2"/></g>
        <g class="tractor-front-wheel"><circle cx="101" cy="58" r="20" fill="#14191c" stroke="#090c0d" stroke-width="2"/><circle cx="101" cy="58" r="10.5" fill="${rimColor}" stroke="#181e21" stroke-width="2"/></g>
      `;
    } else {
      const frontR = vis.chassisType === "wheels_unequal_heavy" ? 16.5 : 15;
      chassisHtml = `
        <path d="M-7 43 V31 L3 23 H24 L35 31 V43" fill="none" stroke="${bodyColor}" stroke-width="6"/>
        <path d="M80 44 V35 L89 29 H112 L121 35 V44" fill="none" stroke="${bodyColor}" stroke-width="5"/>
        <g class="tractor-rear-wheel"><circle cx="13" cy="58" r="20" fill="#14191c" stroke="#090c0d" stroke-width="2"/><circle cx="13" cy="58" r="10.5" fill="${rimColor}" stroke="#181e21" stroke-width="2"/></g>
        <g class="tractor-front-wheel"><circle cx="101" cy="63" r="${frontR}" fill="#14191c" stroke="#090c0d" stroke-width="2"/><circle cx="101" cy="63" r="7.5" fill="${rimColor}" stroke="#181e21" stroke-width="2"/></g>
      `;
    }
  }

  return `
    <g transform="translate(${x} 180)">
      <rect x="0" y="42" width="120" height="16" fill="#283036" stroke="#111619" stroke-width="2"/>
      <path d="M54 ${hoodTopY} H113 V42 H54 Z" fill="${bodyColor}" stroke="#181211" stroke-width="2.5"/>
      <rect x="55" y="${hoodTopY + 4}" width="57" height="4" fill="${stripeColor}"/>
      ${isPainted ? `<rect x="64" y="${hoodTopY + 11}" width="26" height="5" fill="rgba(255,255,255,0.25)"/>` : ""}
      <rect x="96" y="${hoodTopY - 19}" width="5" height="19" fill="#1c2226" stroke="#0d1114" stroke-width="1.5"/>
      <rect x="27" y="28" width="27" height="14" fill="#3a434a" stroke="#181e21" stroke-width="2"/>
      ${withRadiator ? `<rect x="108" y="10" width="12" height="32" fill="#1a2126" stroke="#0d1114" stroke-width="2"/><rect x="119" y="15" width="4" height="7" fill="${isPainted ? "#ffd57a" : "#6c7b82"}" stroke="#181e21" stroke-width="1.5"/>` : ""}
      ${withCabin ? `${cabin(-1, -10, bodyColor, isPainted, vis.hasSafetyCage)}` : ""}
      ${chassisHtml}
      ${tractorAttachmentsSvg(frontAttachment, rearAttachment)}
    </g>
  `;
}
