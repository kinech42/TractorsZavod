/* ================= 1. ОТРИСОВКА ДОПОЛНИТЕЛЬНОГО НАВЕСНОГО ОБОРУДОВАНИЯ ================= */
function getAttachmentOffsets(modelId) {
  if (modelId === "chlmz-500") return { fx: 16, fy: 2, rx: -14, ry: 2 };
  if (modelId === "chlmz-410g") return { fx: 6, fy: 0, rx: -6, ry: 0 };
  return { fx: 0, fy: 0, rx: 0, ry: 0 };
}

function tractorExtraAttachmentsSvg(frontId, rearId, modelId = "chlmz-310") {
  let html = "";
  const { fx, fy, rx, ry } = getAttachmentOffsets(modelId);

  if (frontId === "front_bucket") {
    html += `
      <g transform="translate(${fx} ${fy})">
        <path d="M88 38 L138 56 L142 62 L86 44 Z" fill="#46535c" stroke="#14191c" stroke-width="1.5"/>
        <path d="M138 42 H152 L162 66 H136 Z" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
      </g>`;
  } else if (frontId === "front_log_grab") {
    html += `
      <g transform="translate(${fx} ${fy})">
        <path d="M90 36 L136 52 L134 58 L88 42 Z" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
        <path d="M134 36 C156 36, 162 50, 148 54 C162 56, 156 70, 134 68 Z" fill="#8f2d22" stroke="#14191c" stroke-width="2"/>
      </g>`;
  }

  if (rearId === "rear_brush") {
    html += `
      <g transform="translate(${rx} ${ry})">
        <rect x="-18" y="46" width="18" height="6" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
        <circle cx="-26" cy="64" r="13" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
        <circle cx="-26" cy="64" r="6" fill="#2c353b"/>
      </g>`;
  } else if (rearId === "rear_excavator") {
    html += `
      <g transform="translate(${rx} ${ry})">
        <path d="M-4 46 L-26 16 L-44 38 L-38 42 L-25 25 L-8 50 Z" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
        <path d="M-46 36 L-56 50 L-42 54 Z" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
      </g>`;
  } else if (rearId === "rear_winch") {
    html += `
      <g transform="translate(${rx} ${ry})">
        <rect x="-22" y="34" width="22" height="24" fill="#3a434a" stroke="#14191c" stroke-width="2"/>
        <circle cx="-11" cy="46" r="6" fill="#7c8b94" stroke="#14191c" stroke-width="1.5"/>
      </g>`;
  }

  return html;
}

/* ================= 2. УНИВЕРСАЛЬНЫЙ РЕНДЕР МОДЕЛЕЙ ТРАКТОРОВ ЧЕРЕЗ HD ПИКСЕЛЬ-ДВИЖОК ================= */
const TRACTOR_MODEL_INDEX = {
  "chlmz-310": 0,
  "chlmz-310.1": 1,
  "chlmz-320": 2,
  "chlmz-410g": 3,
  "chlmz-500": 4
};

function tractor(x, withRadiator, withCabin, withWheels, modelId = "chlmz-310", isPainted = false, frontAttachment = null, rearAttachment = null, stageOverride = null, frame = 0, isRunning = true, isMoving = false) {
  const mIdx = TRACTOR_MODEL_INDEX[modelId] ?? 0;
  let stage = stageOverride;
  if (!stage) {
    if (withWheels) stage = "5";
    else if (withCabin) stage = "4";
    else if (withRadiator) stage = "3";
    else stage = "2.3";
  }

  const running = isRunning !== false;
  const moving = running && Boolean(isMoving);
  const cacheStage = (stage === "5" && !running) ? "5_off" : stage;
  const addon = frontAttachment === "front_blade" ? "blade" : "none";
  const S = window.CHTMZ_SPRITES;
  const href = S ? S.getFrame("tractor", cacheStage, running ? (frame % 4) : 0, { m: mIdx, p: Boolean(isPainted), a: addon, run: running, mov: moving }) : "";

  return `
    <g transform="translate(${x} 180)">
      ${href
        ? `<image class="tractor-sprite-img" data-m="${mIdx}" data-stage="${stage}" data-painted="${isPainted ? 1 : 0}" data-addon="${addon}" data-running="${running ? 1 : 0}" data-moving="${moving ? 1 : 0}" href="${href}" x="-28" y="-32" width="176" height="121" style="image-rendering: pixelated"/>`
        : `<rect x="0" y="30" width="120" height="32" fill="#5c6670" stroke="#14181a" stroke-width="2"/>`
      }
      ${tractorExtraAttachmentsSvg(frontAttachment, rearAttachment, modelId)}
    </g>
  `;
}

