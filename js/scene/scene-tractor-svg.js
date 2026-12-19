/* ================= 1. ОТРИСОВКА ДОПОЛНИТЕЛЬНОГО НАВЕСНОГО ОБОРУДОВАНИЯ ================= */
function getAttachmentOffsets(modelId) {
  if (modelId === "svtz-500" || modelId === "chlmz-500") return { fx: 14, fy: 0, rx: -6, ry: 0 };
  if (modelId === "svtz-410g" || modelId === "svtz-320" || modelId === "chlmz-410g" || modelId === "chlmz-320") return { fx: 8, fy: 0, rx: -2, ry: 0 };
  return { fx: 0, fy: 0, rx: 0, ry: 0 };
}

function tractorExtraAttachmentsSvg(frontId, rearId, modelId = "svtz-310") {
  let html = "";
  const { fx, fy, rx, ry } = getAttachmentOffsets(modelId);

  if (frontId === "front_bucket") {
    html += `
      <g transform="translate(${fx} ${fy})">
        <path d="M84 36 L112 52 L114 57 L82 41 Z" fill="#46535c" stroke="#14191c" stroke-width="1.5"/>
        <path d="M110 38 H123 L132 63 H108 Z" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
      </g>`;
  } else if (frontId === "front_log_grab") {
    html += `
      <g transform="translate(${fx} ${fy})">
        <path d="M84 35 L111 49 L109 54 L82 40 Z" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
        <path d="M108 35 C128 35, 134 48, 121 52 C134 54, 128 66, 108 64 Z" fill="#8f2d22" stroke="#14191c" stroke-width="2"/>
      </g>`;
  }

  if (rearId === "rear_brush") {
    html += `
      <g transform="translate(${rx} ${ry})">
        <rect x="2" y="46" width="14" height="5" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
        <circle cx="-4" cy="60" r="11" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
        <circle cx="-4" cy="60" r="5" fill="#2c353b"/>
      </g>`;
  } else if (rearId === "rear_excavator") {
    html += `
      <g transform="translate(${rx} ${ry})">
        <path d="M12 46 L-6 20 L-22 39 L-17 43 L-5 28 L8 49 Z" fill="#d99e2b" stroke="#14191c" stroke-width="2"/>
        <path d="M-24 37 L-33 50 L-20 53 Z" fill="#3a434a" stroke="#14191c" stroke-width="1.5"/>
      </g>`;
  } else if (rearId === "rear_winch") {
    html += `
      <g transform="translate(${rx} ${ry})">
        <rect x="-4" y="34" width="18" height="22" fill="#3a434a" stroke="#14191c" stroke-width="2"/>
        <circle cx="5" cy="45" r="5" fill="#7c8b94" stroke="#14191c" stroke-width="1.5"/>
      </g>`;
  }

  return html;
}

/* ================= 2. УНИВЕРСАЛЬНЫЙ РЕНДЕР МОДЕЛЕЙ ТРАКТОРОВ ЧЕРЕЗ HD ПИКСЕЛЬ-ДВИЖОК ================= */
const TRACTOR_MODEL_INDEX = {
  "svtz-310": 0,
  "svtz-310.1": 1,
  "svtz-320": 2,
  "svtz-410g": 3,
  "svtz-500": 4,
  "chlmz-310": 0,
  "chlmz-310.1": 1,
  "chlmz-320": 2,
  "chlmz-410g": 3,
  "chlmz-500": 4
};

function tractor(x, withRadiator, withCabin, withWheels, modelId = "svtz-310", isPainted = false, frontAttachment = null, rearAttachment = null, stageOverride = null, frame = 0, isRunning = true, isMoving = false) {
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
