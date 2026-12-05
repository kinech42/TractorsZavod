// js/sprites/sprite-welder.js — Спрайты сварщика Цеха дооснащения ЧТМЗ (костюм, маска, аппарат)
(function () {
  const S = window.CHTMZ_SPRITES;
  const C = S.PAL;

  function buildWelderRight(mode, frame, opts) {
    const { px, oval, profile, limb, rotBox, applyOutline } = S.createBuffer();
    const rank = +(opts && opts.r) || 1;
    const mask = +(opts && opts.m) || 1;
    const tool = +(opts && opts.t) || 1;
    const isWalk = mode === 'walkR', isWeld = mode === 'weld';
    const bob = isWalk ? (frame % 2 === 1 ? -2 : 1) : (isWeld ? (frame % 2 === 1 ? 1 : 0) : (frame === 1 ? 1 : 0));
    const lean = isWalk ? 5 : (isWeld ? 8 : 0);
    const headX = 80 + lean;

    const [s1, s2, s3] = rank === 4 ? ['#4a525e', '#323842', '#1f232b']
      : (rank === 3 ? ['#9e7b3b', '#7d5f29', '#574119'] : [C.B1, C.B2, C.B3]);

    // 1. Ноги и ботинки
    const strides = [[-9, 10, 0, -3], [-2, 2, -2, 0], [10, -9, -3, 0], [2, -2, 0, -2]];
    const [sL, sR, liftL, liftR] = isWalk ? strides[frame] : [0, isWeld ? 5 : 0, 0, 0];
    limb(67 + lean * 0.3, 120, 65 + sL, 206 + liftL, 14.5, 12, s2, s1, s3, 'B');
    oval(64 + sL, 212 + liftL, 17, 9, C.P3, 'P');
    oval(65 + sL, 210 + liftL, 13, 6, C.P2, 'P');
    profile([[215 + liftL, 49 + sL, 80 + sL], [223 + liftL, 49 + sL, 80 + sL]], C.P3, null, C.P2, 'P');

    limb(93 + lean * 0.3, 120, 95 + sR, 206 + liftR, 14.5, 12, s2, s1, s3, 'B');
    oval(96 + sR, 212 + liftR, 17, 9, C.P3, 'P');
    oval(97 + sR, 210 + liftR, 13, 6, C.P2, 'P');
    profile([[215 + liftR, 81 + sR, 112 + sR], [223 + liftR, 81 + sR, 112 + sR]], C.P3, null, C.P2, 'P');
    if (rank === 1) oval(63 + sL, 175, 4, 3, C.OIL, 'B');
    if (rank >= 3) {
      profile([[182 + liftL, 53 + sL, 77 + sL], [186 + liftL, 53 + sL, 77 + sL]], C.YL, null, null, 'B');
      profile([[182 + liftR, 83 + sR, 107 + sR], [186 + liftR, 83 + sR, 107 + sR]], C.YL, null, null, 'B');
    }

    // 2. Торс и 4 уровня защитного костюма
    profile([
      [66 + bob, 57 + lean, 103 + lean], [74 + bob, 46 + lean, 114 + lean],
      [98 + bob, 50 + lean, 110 + lean], [123 + bob, 52 + lean * 0.4, 108 + lean * 0.4]
    ], s2, s1, s3, 'B');
    if (rank === 1) oval(72 + lean, 94 + bob, 5, 4, C.OIL, 'B');
    if (rank >= 2) profile([[78 + bob, 63 + lean, 97 + lean], [120 + bob, 60 + lean * 0.6, 100 + lean * 0.6]], '#4f3524', '#6b4933', '#362216', 'B');
    if (rank >= 3) profile([[92 + bob, 50 + lean, 110 + lean], [96 + bob, 50 + lean, 110 + lean]], C.YL, null, null, 'B');
    if (rank === 4) {
      oval(105 + lean, 76 + bob, 11, 8, '#697280', 'P');
      profile([[85 + bob, 86 + lean, 99 + lean], [90 + bob, 86 + lean, 99 + lean]], C.RD, null, C.YL, 'B');
    }
    // 3. Голова и 4 уровня защитной маски
    profile([[56 + bob, 71 + lean, 89 + lean], [68 + bob, 69 + lean, 91 + lean]], C.S3, C.S2, C.S4, 'S');
    profile([
      [33 + bob, headX - 18, headX + 18], [45 + bob, headX - 20, headX + 20],
      [58 + bob, headX - 14, headX + 14], [63 + bob, headX - 7, headX + 7]
    ], C.S2, C.S1, C.S3, 'S');
    const mCol = mask === 1 ? '#6e4526' : (mask === 4 ? '#1e293b' : C.P2);
    const gW = mask === 1 ? 18 : (mask === 2 ? 22 : (mask === 3 ? 28 : 32));
    const gH = mask === 4 ? 16 : 12;

    if (!isWeld) {
      limb(headX - 14, 39 + bob, headX - 4, 40 + bob, 1.6, 1.4, C.R3, null, null, 'S');
      limb(headX + 4, 40 + bob, headX + 14, 39 + bob, 1.4, 1.6, C.R3, null, null, 'S');
      oval(headX - 8, 44 + bob, 3.8, 2.5, '#ffffff', 'S');
      oval(headX + 8, 44 + bob, 3.8, 2.5, '#ffffff', 'S');
      oval(headX - 7, 44 + bob, 2.2, 2.2, C.EY, 'S');
      oval(headX + 9, 44 + bob, 2.2, 2.2, C.EY, 'S');
      limb(headX - 7, 55 + bob, headX + 7, 55 + bob, 1.2, 1.2, C.S4, null, null, 'S');
      rotBox(headX + 4, 18 + bob, 44, 24, -18, C.P3, 'P');
      rotBox(headX + 4, 18 + bob, 38, 18, -18, mCol, 'P');
    } else {
      rotBox(headX + 6, 38 + bob, 44, 48, 6, C.P3, 'P');
      rotBox(headX + 8, 38 + bob, 38, 42, 6, mCol, 'P');
      if (mask >= 3) rotBox(headX + 12, 25 + bob, 34, 5, 6, C.YL, 'H');
      rotBox(headX + 14, 37 + bob, gW, gH, 6, mask === 4 ? '#0f2942' : '#143829', 'P');
      const glow = mask === 4 ? (frame % 2 === 0 ? '#7df9ff' : '#e0f2fe') : (frame % 2 === 0 ? '#ffd166' : '#fff3b0');
      rotBox(headX + 16, 37 + bob, gW - 6, gH - 6, 6, glow, 'P');
    }

    // 4. Руки в крагах и 4 уровня сварочного держака/аппарата
    const swing = isWalk ? (frame === 0 ? -6 : frame === 2 ? 6 : 0) : 0;
    const g1 = rank >= 3 ? '#9e6b3b' : (rank === 2 ? '#6e4526' : '#4a4e57');
    const g2 = rank >= 2 ? '#4a2c16' : '#2e3138';
    limb(50 + lean, 76 + bob, 46 + lean + swing, 102 + bob, 8.5, 7.5, s2, s1, s3, 'B');
    limb(46 + lean + swing, 102 + bob, 49 + lean + swing * 1.5, 124 + bob, 7.5, 6.8, g1, null, g2, 'P');
    oval(49 + lean + swing * 1.5, 127 + bob, 7.2, 5.8, g1, 'P');

    const hx = isWeld ? (130 + (frame % 2) * 2) + lean : 114 + lean - swing * 1.4;
    const hy = isWeld ? (88 + (frame === 1 ? -3 : frame === 3 ? 3 : 0)) + bob : 122 + bob;
    limb(110 + lean, 76 + bob, 118 + lean - swing * 0.5, 96 + bob, 8.5, 7.5, s2, s1, s3, 'B');
    limb(118 + lean - swing * 0.5, 96 + bob, hx, hy, 7.5, 6.8, g1, null, g2, 'P');
    oval(hx, hy, 7.2, 5.8, g1, 'P');
    const cableCol = tool === 4 ? '#2563eb' : (tool === 3 ? '#d97706' : '#181a1f');
    const holderCol = tool === 1 ? '#6e4526' : (tool === 2 ? '#b83228' : (tool === 3 ? '#2d5c45' : '#1e3a8a'));
    limb(hx - 10, hy + 18, hx - 2, hy + 2, tool >= 3 ? 3.0 : 2.0, 2.2, cableCol, null, null, 'P');
    limb(hx - 2, hy + 2, hx + 14, hy - 8, 2.8, 2.5, holderCol, null, '#181a1f', 'P');
    limb(hx + 14, hy - 8, hx + 24, hy - 14, 1.4, 1.4, tool === 4 ? '#7dd3fc' : '#c5ced9', null, null, 'P');

    const out = applyOutline();

    // 5. Искры (разная интенсивность и цвет по уровню аппарата 1–4)
    if (isWeld) {
      const sx = Math.min(S.W - 8, Math.round(hx + 25)), sy = Math.round(hy - 15);
      const arcCols = tool === 4 ? ['#ffffff', '#7df9ff', '#38bdf8']
        : (tool === 3 ? ['#ffffff', '#fff380', '#fb923c', '#ef4444'] : ['#fff380', '#f59e0b', '#d97706']);
      const rays = [
        [[4,-6],[8,-14],[12,-9],[6,5],[11,11],[3,14],[-5,9],[-7,-8]],
        [[6,-9],[13,-5],[9,3],[14,9],[7,15],[-2,12],[-8,5],[-4,-12]],
        [[3,-12],[11,-11],[15,-2],[8,7],[12,14],[1,16],[-6,11],[-9,-4]],
        [[7,-7],[14,-13],[10,1],[13,12],[4,13],[-4,15],[-7,2],[-6,-10]]
      ][frame % 4];
      const count = tool === 1 ? 4 : (tool === 2 ? 6 : 8);
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++)
          if (dx * dx + dy * dy <= 9 && sy + dy > 0 && sx + dx < S.W)
            out[sy + dy][sx + dx] = (dx * dx + dy * dy <= 3) ? '#ffffff' : arcCols[1];
      rays.slice(0, count).forEach(([rx, ry], idx) => {
        const pxX = sx + rx, pxY = sy + ry;
        if (pxX >= 1 && pxX < S.W - 1 && pxY >= 1 && pxY < S.H - 1) {
          out[pxY][pxX] = arcCols[idx % arcCols.length];
          if (tool >= 3 && pxX + 1 < S.W - 1) out[pxY][pxX + 1] = arcCols[(idx + 1) % arcCols.length];
        }
      });
    }
    return out;
  }

  S.generators.welder = function (state, frame, opts) {
    const f = frame % 4;
    if (state === 'walkL') return S.flipGrid(buildWelderRight('walkR', f, opts));
    return buildWelderRight(state || 'idle', f, opts);
  };
})();
