/* ================= 1. СОСТОЯНИЕ СВОБОДНОЙ 2D-КАМЕРЫ (X, Y, МАСШТАБ) ================= */
const WORLD_WIDTH = 3000;
const WORLD_HEIGHT = 890;
const MAIN_FLOOR_HEIGHT = 450;
const ROOF_TOP_OFFSET = 175;

const camera = {
  x: SHOP_OFFSET_X,
  y: ROOF_TOP_OFFSET,
  scale: 1
};

let cameraHasDragged = false;
const activeKeys = new Set();

function isAnyModalOpen() {
  return Boolean(document.querySelector(".modal-backdrop:not([hidden])"));
}

function getViewportEl() {
  return document.getElementById("viewport");
}

function getSceneWrapperEl() {
  return document.getElementById("scene-wrapper");
}

function getZoomBounds() {
  const vp = getViewportEl();
  const vw = vp ? vp.clientWidth : window.innerWidth;
  const vh = vp ? vp.clientHeight : window.innerHeight;

  const fitHeight = vh / MAIN_FLOOR_HEIGHT;
  const coverScreen = Math.max(vw / WORLD_WIDTH, vh / WORLD_HEIGHT);
  const minScale = Math.max(0.25, coverScreen);
  const maxScale = Math.max(2.4, fitHeight * 2.5);

  return { minScale, maxScale, fitHeight, vw, vh };
}

function applyCameraTransform() {
  const vp = getViewportEl();
  const wrapper = getSceneWrapperEl();
  if (!vp || !wrapper) return;

  const { minScale, maxScale, vw, vh } = getZoomBounds();
  camera.scale = Math.max(minScale, Math.min(maxScale, camera.scale));

  const scaledW = WORLD_WIDTH * camera.scale;
  const scaledH = WORLD_HEIGHT * camera.scale;

  if (scaledW <= vw) {
    camera.x = (scaledW - vw) / 2;
  } else {
    camera.x = Math.max(0, Math.min(scaledW - vw, camera.x));
  }

  if (scaledH <= vh) {
    camera.y = (scaledH - vh) / 2;
  } else {
    camera.y = Math.max(0, Math.min(scaledH - vh, camera.y));
  }

  wrapper.style.transform = `translate3d(${-camera.x}px, ${-camera.y}px, 0) scale(${camera.scale})`;
}

function resetCameraToFitHeight(keepCenter = false) {
  const { fitHeight, vw } = getZoomBounds();
  if (keepCenter && camera.scale > 0) {
    const centerWorldX = (camera.x + vw / 2) / camera.scale;
    camera.scale = fitHeight;
    camera.x = centerWorldX * fitHeight - vw / 2;
  } else {
    camera.scale = fitHeight;
    camera.x = SHOP_OFFSET_X * fitHeight;
  }
  camera.y = ROOF_TOP_OFFSET * camera.scale;
  applyCameraTransform();
}
function zoomAtScreenPoint(factor, screenX, screenY) {
  const oldScale = camera.scale;
  const { minScale, maxScale } = getZoomBounds();
  const newScale = Math.max(minScale, Math.min(maxScale, oldScale * factor));
  if (Math.abs(newScale - oldScale) < 0.0001) return;

  const worldX = (camera.x + screenX) / oldScale;
  const worldY = (camera.y + screenY) / oldScale;

  camera.scale = newScale;
  camera.x = worldX * newScale - screenX;
  camera.y = worldY * newScale - screenY;
  applyCameraTransform();
}

function focusCameraZone(zoneName) {
  const { fitHeight, vw } = getZoomBounds();
  camera.scale = fitHeight;
  camera.y = ROOF_TOP_OFFSET * camera.scale;

  const zoneCenters = {
    gate: 160,
    assembly: SHOP_OFFSET_X + 350,
    test: SHOP_OFFSET_X + AFTER_LINE_SHIFT + 1270,
    paint: SHOP_OFFSET_X + AFTER_LINE_SHIFT + 1830
  };

  if (zoneName === "assembly") {
    camera.x = SHOP_OFFSET_X * camera.scale;
  } else {
    const targetWorldX = zoneCenters[zoneName] ?? SHOP_OFFSET_X;
    camera.x = targetWorldX * camera.scale - vw / 2;
  }

  applyCameraTransform();
}

/* Жёсткая блокировка системного зума страницы в iOS Safari (интерфейс всегда остаётся 1:1) */
function lockBrowserPageZoom() {
  ["gesturestart", "gesturechange", "gestureend"].forEach(evtName => {
    document.addEventListener(evtName, (e) => {
      e.preventDefault();
    }, { passive: false });
  });

  document.addEventListener("touchmove", (e) => {
    if (e.touches && e.touches.length > 1) {
      e.preventDefault();
    }
  }, { passive: false });

  /* В функции lockBrowserPageZoom() (строки 115-123) */
  let lastTapAt = 0;
  document.addEventListener("touchend", (e) => {
    if (e.target && e.target.closest(".modal-backdrop, .hud-top, .tutorial-floating-card, .rotate-hint-banner, button, input, select")) return;
    const now = performance.now();
    if (now - lastTapAt <= 280) {
      e.preventDefault();
    }
    lastTapAt = now;
  }, { passive: false });

}

/* ================= 2. ИНИЦИАЛИЗАЦИЯ СОБЫТИЙ МЫШИ, КЛАВИАТУРЫ И СЕНСОРА ================= */
function initCameraControls() {
  const vp = getViewportEl();
  if (!vp) return;

  lockBrowserPageZoom();
  resetCameraToFitHeight(false);

  window.addEventListener("resize", () => resetCameraToFitHeight(true));
  window.addEventListener("orientationchange", () => {
    setTimeout(() => resetCameraToFitHeight(true), 120);
  });
  document.addEventListener("fullscreenchange", () => {
    setTimeout(() => resetCameraToFitHeight(true), 60);
  });
  vp.addEventListener("dblclick", (event) => {
    if (isAnyModalOpen() || event.target.closest(".post-hitbox")) return;
    resetCameraToFitHeight(true);
  });

  vp.addEventListener("wheel", (event) => {
    if (isAnyModalOpen()) return;
    event.preventDefault();
    const rect = vp.getBoundingClientRect();
    const factor = event.deltaY < 0 ? 1.14 : 0.88;
    zoomAtScreenPoint(factor, event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });

  let mouseDown = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startCamX = 0;
  let startCamY = 0;

  /* В initCameraControls() перед mousedown и touchstart добавьте проверку: */
  vp.addEventListener("mousedown", (event) => {
    if (isAnyModalOpen() || event.button !== 0) return;
    if (event.target && event.target.closest(".hud-top, .tutorial-floating-card, .rotate-hint-banner")) return;
    mouseDown = true;
    cameraHasDragged = false;
    startMouseX = event.clientX;
    startMouseY = event.clientY;
    startCamX = camera.x;
    startCamY = camera.y;
    vp.classList.add("is-dragging");
  });


  window.addEventListener("mousemove", (event) => {
    if (!mouseDown) return;
    const dx = event.clientX - startMouseX;
    const dy = event.clientY - startMouseY;
    if (Math.hypot(dx, dy) > 5) {
      cameraHasDragged = true;
    }
    camera.x = startCamX - dx;
    camera.y = startCamY - dy;
    applyCameraTransform();
  });

  window.addEventListener("mouseup", () => {
    if (!mouseDown) return;
    mouseDown = false;
    vp.classList.remove("is-dragging");
  });

  let touchMode = "none";
  let lastTouchX = 0;
  let lastTouchY = 0;
  let lastPinchDist = 0;

  vp.addEventListener("touchstart", (event) => {
    if (isAnyModalOpen()) return;
     if (event.target && event.target.closest(".hud-top, .tutorial-floating-card, .rotate-hint-banner")) return;
    if (event.touches.length === 1) {
      touchMode = "pan";
      cameraHasDragged = false;
      lastTouchX = event.touches[0].clientX;
      lastTouchY = event.touches[0].clientY;
    } else if (event.touches.length === 2) {
      touchMode = "pinch";
      cameraHasDragged = true;
      const [t1, t2] = event.touches;
      lastPinchDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
    }
  }, { passive: false });

  vp.addEventListener("touchmove", (event) => {
    if (isAnyModalOpen()) return;
    if (event.target && event.target.closest(".hud-top, .tutorial-floating-card, .rotate-hint-banner")) return;
    event.preventDefault();
    if (touchMode === "pan" && event.touches.length === 1) {
      const tx = event.touches[0].clientX;
      const ty = event.touches[0].clientY;
      const dx = tx - lastTouchX;
      const dy = ty - lastTouchY;
      if (Math.hypot(dx, dy) > 5) cameraHasDragged = true;
      camera.x -= dx;
      camera.y -= dy;
      lastTouchX = tx;
      lastTouchY = ty;
      applyCameraTransform();
    } else if (touchMode === "pinch" && event.touches.length === 2) {
      const [t1, t2] = event.touches;
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      if (lastPinchDist > 0) {
        const rect = vp.getBoundingClientRect();
        const midX = (t1.clientX + t2.clientX) / 2 - rect.left;
        const midY = (t1.clientY + t2.clientY) / 2 - rect.top;
        zoomAtScreenPoint(dist / lastPinchDist, midX, midY);
      }
      lastPinchDist = dist;
    }
  }, { passive: false });

  vp.addEventListener("touchend", () => {
    touchMode = "none";
    lastPinchDist = 0;
  });

  window.addEventListener("keydown", (event) => {
    activeKeys.add(event.code);
  });

  window.addEventListener("keyup", (event) => {
    activeKeys.delete(event.code);
  });

  window.addEventListener("blur", () => activeKeys.clear());
}

function updateCamera(dtSec) {
  if (!activeKeys.size || isAnyModalOpen()) return;

  const activeEl = document.activeElement;
  if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.isContentEditable)) {
    return;
  }

  let vx = 0;
  let vy = 0;

  if (activeKeys.has("ArrowLeft") || activeKeys.has("KeyA")) vx -= 1;
  if (activeKeys.has("ArrowRight") || activeKeys.has("KeyD")) vx += 1;
  if (activeKeys.has("ArrowUp") || activeKeys.has("KeyW")) vy -= 1;
  if (activeKeys.has("ArrowDown") || activeKeys.has("KeyS")) vy += 1;

  if (vx === 0 && vy === 0) return;

  const len = Math.hypot(vx, vy);
  const boost = (activeKeys.has("ShiftLeft") || activeKeys.has("ShiftRight")) ? 1.8 : 1;
  const speedPxPerSec = 950 * boost;

  camera.x += (vx / len) * speedPxPerSec * dtSec;
  camera.y += (vy / len) * speedPxPerSec * dtSec;
  applyCameraTransform();
}
