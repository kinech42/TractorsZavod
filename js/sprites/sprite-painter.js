// js/sprites/sprite-painter.js — HD пиксель-арт спрайт маляра ЧТМЗ (184x240 px)
(function() {
  const S = window.CHTMZ_SPRITES;
  if (!S) return;
  const C = S.PAL;
  const LINE_COLORS = ['#c93828', '#d9821e', '#2d6e43', '#2b5b84'];

  S.generators.painter = function(state, frame, opts = {}) {
    const f = frame % 4;
    const isLeft = state === 'paintL' || state === 'walkL';
    const isPainting = state === 'paintR' || state === 'paintL' || state === 'paint';
    const isWalking = isPainting || state === 'walkR' || state === 'walkL';
    const paintCol = opts.color || LINE_COLORS[(opts.m || 0) % 4] || '#c93828';

    const { px, oval, profile, limb, rotBox, applyOutline } = S.createBuffer(184, 240);
    const stride = isWalking ? [0, 12, 0, -12][f] : 0;
    const bob = isWalking ? [0, -2, 0, -2][f] : 0;

    // 1. Ноги в белом защитном комбинезоне и чёрных резиновых сапогах
    const lFootX = 76 - stride, rFootX = 84 + stride;
    limb(74, 144 + bob, lFootX, 206, 12, 10, C.W3, C.W2, '#7c8794', 'W');
    profile([[204, lFootX - 11, lFootX + 12], [228, lFootX - 12, lFootX + 18]], C.P2, C.P1, C.P3, 'P');

    limb(86, 144 + bob, rFootX, 206, 12, 10, C.W1, C.W1, C.W2, 'W');
    profile([[204, rFootX - 11, rFootX + 12], [228, rFootX - 12, rFootX + 18]], C.P2, C.P1, C.P3, 'P');

    // 2. Торс и капюшон белого комбинезона со следами эмали линии
    profile([[82 + bob, 60, 100], [116 + bob, 62, 98], [148 + bob, 61, 99]], C.W1, '#ffffff', C.W2, 'W');
    oval(73, 118 + bob, 4, 3, paintCol, 'W');
    oval(88, 132 + bob, 5, 3, paintCol, 'W');
    oval(79, 174 + bob, 3, 4, paintCol, 'W');

    // Голова в защитном капюшоне, очках и респираторе
    oval(80, 62 + bob, 20, 22, C.W1, 'W');
    oval(84, 62 + bob, 14, 15, C.S2, 'S');
    rotBox(88, 56 + bob, 16, 8, 0, C.B1, 'P');
    rotBox(89, 56 + bob, 12, 5, 0, '#9bd4eb', 'P');
    oval(91, 69 + bob, 8, 7, C.P2, 'P');
    oval(86, 70 + bob, 5, 5, C.P1, 'P');

    // 3. Руки в перчатках и пневматический краскопульт с бачком
    const gunY = (isPainting ? 104 : 126) + bob;
    const gunX = isPainting ? 114 : 96;
    limb(76, 94 + bob, gunX - 6, gunY + 2, 9, 7, C.W1, '#ffffff', C.W2, 'W');
    oval(gunX - 2, gunY + 2, 6, 5, C.P2, 'P');
    rotBox(gunX + 6, gunY, 16, 6, 0, C.P1, 'P');
    rotBox(gunX + 4, gunY - 8, 9, 10, 0, paintCol, 'B');
    rotBox(gunX + 2, gunY + 6, 5, 10, 12, C.P2, 'P');

    // 4. Анимированный факел распыления краски при покраске на ходу
    if (isPainting) {
      const len = 30 + (f % 2) * 10;
      for (let dx = 0; dx < len; dx += 2) {
        const spread = 2 + Math.floor(dx * 0.42);
        for (let dy = -spread; dy <= spread; dy += 2) {
          if ((dx + dy + f) % 3 !== 0) px(gunX + 15 + dx, gunY + dy, paintCol);
        }
      }
    }

    const out = applyOutline();
    return isLeft ? S.flipGrid(out) : out;
  };
})();
