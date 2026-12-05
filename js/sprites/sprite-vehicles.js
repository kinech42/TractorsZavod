// js/sprites/sprite-vehicles.js — Спрайты автопогрузчика снабжения и фуры «ЧТМЗ СНАБ»
(function () {
  const S = window.CHTMZ_SPRITES;
  const C = S.PAL;

  function makeHelpers(W, H) {
    const buf = S.createBuffer(W, H);
    const rect = (x0, y0, w, h, col, grp) => {
      for (let y = Math.round(y0); y < Math.round(y0 + h); y++)
        for (let x = Math.round(x0); x < Math.round(x0 + w); x++) buf.px(x, y, col, grp);
    };
    const wheel = (cx, cy, rOut, rRim, frame, rimCol = C.H2) => {
      buf.oval(cx, cy, rOut, rOut, '#16181c', 'P');
      buf.oval(cx, cy, rOut - 3, rOut - 3, '#2b2f36', 'P');
      buf.oval(cx, cy, rRim, rRim, rimCol, 'H');
      buf.oval(cx, cy, rRim * 0.45, rRim * 0.45, '#4f5561', 'P');
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI / 2) + (frame * Math.PI / 4);
        buf.px(cx + Math.cos(a) * (rRim * 0.72), cy + Math.sin(a) * (rRim * 0.72), '#1e2024', 'P');
      }
    };
    return { ...buf, rect, wheel };
  }

  function buildForklift(mode, frame) {
    const { px, oval, limb, rect, wheel, applyOutline } = makeHelpers(280, 220);
    const hasBox = mode === 'load' || mode === 'lift';
    const bob = frame % 2 === 1 ? -1 : 0;
    const liftY = mode === 'lift' ? (frame === 1 ? -14 : frame === 2 ? -18 : -8) : (hasBox ? -8 : 0);

    // 1. Противовес и корпус погрузчика
    rect(24, 126 + bob, 44, 52, C.H3, 'H');
    rect(28, 130 + bob, 36, 44, C.H2, 'H');
    rect(24, 152 + bob, 44, 6, C.P3, 'H');
    rect(64, 136 + bob, 94, 44, C.H2, 'H');
    rect(68, 140 + bob, 86, 14, C.H1, 'H');
    rect(82, 146 + bob, 32, 16, C.H3, 'H');
    for (let y = 149; y <= 159; y += 3) rect(85, y + bob, 26, 1.5, C.P3, 'H');
    // 2. Детализированный водитель в синей робе, с лицом в профиль и объёмной каской
    rect(96, 108 + bob, 8, 28, C.P3, 'P');
    rect(98, 130 + bob, 24, 6, C.P2, 'P');
    limb(110, 106 + bob, 112, 132 + bob, 12, 11, C.B2, C.B1, C.B3, 'B');
    rect(108, 102 + bob, 10, 5, C.W1, 'B');
    rect(108, 97 + bob, 8, 6, C.S3, 'P');
    oval(115, 89 + bob, 10.5, 10.5, C.S2, 'P');
    oval(117, 88 + bob, 7.5, 7, C.S1, 'P');
    oval(107, 90 + bob, 2.5, 3.5, C.S3, 'P');
    limb(118, 84 + bob, 124, 85 + bob, 1.3, 1.1, C.R2, null, null, 'P');
    oval(121, 87 + bob, 2.2, 1.8, C.W1, 'P');
    px(122, 87 + bob, C.EY, 'P');
    rect(120, 93 + bob, 6, 2.5, C.R2, 'P');
    oval(114, 79 + bob, 13.5, 9, C.H3, 'H');
    oval(114, 77 + bob, 11.5, 7.5, C.H2, 'H');
    rect(108, 71 + bob, 12, 3, C.H1, 'H');
    rect(101, 81 + bob, 29, 3.5, C.H1, 'H');
    limb(114, 109 + bob, 127, 116 + bob, 5, 4.5, C.B2, C.B1, C.B3, 'B');
    limb(127, 116 + bob, 141, 118 + bob, 4, 3.5, C.S2, C.S1, C.S3, 'P');
    limb(146, 136 + bob, 138, 115 + bob, 2.5, 2.5, C.P3, null, null, 'P');

    // 3. Защитный каркас кабины и проблесковый маячок
    rect(76, 64 + bob, 6, 72, C.P2, 'P');
    rect(144, 64 + bob, 6, 72, C.P2, 'P');
    rect(72, 60 + bob, 84, 6, C.P1, 'P');
    for (let x = 84; x <= 136; x += 13) rect(x, 60 + bob, 3, 6, C.P3, 'P');
    const beaconCol = frame % 2 === 0 ? '#ff9e1b' : '#fff380';
    rect(98, 50 + bob, 10, 10, beaconCol, 'H');

    // 4. Гидравлическая мачта, цепь, вилы и фактурный ящик запчастей
    rect(162, 42, 8, 142, C.P2, 'P');
    rect(170, 48, 5, 134, C.P1, 'P');
    rect(166, 65, 2, 110, '#8c96a6', 'P');
    const forkY = 166 + liftY;
    rect(172, forkY - 22, 7, 32, C.P3, 'P');
    rect(175, forkY + 4, 82, 6, C.P1, 'P');

    if (hasBox) {
      rect(180, forkY - 4, 72, 8, '#6e4526', 'H');
      rect(184, forkY - 52, 64, 48, '#9e673b', 'H');
      rect(188, forkY - 48, 56, 40, '#b87b48', 'H');
      for (let y = forkY - 40; y <= forkY - 16; y += 8) rect(188, y, 56, 1.5, '#7a4b27', 'H');
      rect(184, forkY - 52, 64, 5, '#6e4526', 'H');
      rect(184, forkY - 9, 64, 5, '#6e4526', 'H');
      rect(202, forkY - 36, 28, 14, C.RD, 'H');
    }

    wheel(58, 184, 21, 10, frame, C.H2);
    wheel(138, 180, 26, 13, frame, C.H2);
    return applyOutline();
  }
    function buildTruck(mode, frame, opts = {}) {
    const { rect, wheel, applyOutline } = makeHelpers(360, 220);
    const isUnload = mode === 'unloading';
    const bob = isUnload ? 0 : (frame % 2 === 1 ? -1 : 0);

    // 1. Полуприцеп с тентом и логотипом «ЧТМЗ СНАБ»
    rect(18, 46 + bob, 224, 114, '#2e452d', 'B');
    rect(22, 50 + bob, 216, 106, '#4a6b48', 'B');
    for (let x = 44; x <= 216; x += 28) rect(x, 52 + bob, 4, 102, '#2e452d', 'B');
    rect(24, 86 + bob, 196, 26, C.W2, 'B');
    rect(26, 88 + bob, 192, 22, C.W1, 'B');
    rect(34, 93 + bob, 84, 12, C.RD, 'B');
    rect(126, 94 + bob, 80, 10, C.B2, 'B');

    // 2. Задний борт (открыт при разгрузке / закрыт в пути)
    if (isUnload) {
      rect(22, 54, 34, 102, '#16181c', 'P');
      rect(24, 112, 28, 42, '#9e673b', 'H');
      rect(24, 72, 26, 38, '#b87b48', 'H');
      rect(6, 156, 22, 6, C.P1, 'P');
    } else {
      rect(18, 50 + bob, 10, 108, C.P2, 'P');
      rect(20, 74 + bob, 6, 8, C.P1, 'P');
      rect(20, 126 + bob, 6, 8, C.P1, 'P');
    }

    // 3. Рама и седельный тягач
    rect(20, 160 + bob, 316, 10, C.P3, 'P');
    rect(248, 66 + bob, 84, 94, C.B2, 'B');
    rect(252, 70 + bob, 76, 86, C.B1, 'B');
    rect(252, 114 + bob, 80, 10, C.W1, 'B');
    rect(294, 76 + bob, 34, 32, '#1d2d3e', 'B');
    rect(298, 80 + bob, 26, 24, '#385775', 'B');
    rect(260, 78 + bob, 26, 26, '#263b52', 'B');
    rect(326, 126 + bob, 8, 26, C.P2, 'P');
    rect(324, 152 + bob, 14, 12, C.P1, 'P');
    rect(329, 140 + bob, 6, 8, frame % 2 === 0 ? '#fff380' : '#f5b841', 'H');

    const wf = isUnload ? 0 : frame;
    wheel(58, 182, 21, 10, wf, '#9aa5b4');
    wheel(106, 182, 21, 10, wf, '#9aa5b4');
    wheel(226, 182, 21, 10, wf, C.B1);
    wheel(304, 182, 21, 10, wf, C.B1);
    const out = applyOutline();
    return opts.flip ? S.flipGrid(out) : out;

  }

  S.generators.forklift = function (state, frame) {
    const f = frame % 4;
    if (state === 'loadL') return S.flipGrid(buildForklift('load', f));
    if (state === 'emptyL') return S.flipGrid(buildForklift('empty', f));
    return buildForklift(state || 'load', f);
  };

    S.generators.truck = function(state, frame, opts = {}) {
    return buildTruck(state || 'parked', frame % 4, opts);
  };
})();
