// js/sprites/sprite-otk.js — Спрайты сотрудницы ОТК ЧТМЗ (idle, walkR, inspect, walkL)
(function () {
  const S = window.CHTMZ_SPRITES;
  const C = S.PAL;

  function buildOTK(mode, frame) {
    const { px, oval, profile, limb, rotBox, applyOutline } = S.createBuffer();
    const isInsp = mode === 'inspect';
    const isWalk = mode === 'walkR';
    const bob = isWalk ? (frame % 2 === 1 ? -2 : 1) : ((frame === 1 || frame === 3) ? 2 : 0);
    const lean = isWalk ? 4 : (isInsp ? (frame < 2 ? 4 : 1) : 0);
    const headX = 80 + lean;

    // 1. Волосы сзади и строгий пучок
    oval(headX + (isWalk ? 12 : 17), 53 + bob, 9.5, 10, C.R3, 'R');
    oval(headX + (isWalk ? 11 : 16), 52 + bob, 7.5, 8, C.R2, 'R');
    oval(headX, 40 + bob, 23, 19, C.R2, 'R');
    limb(headX - 22, 42 + bob, headX - 24, 62 + bob, 2.2, 1.2, C.R2, C.R1, C.R3, 'R');
    limb(headX + 22, 42 + bob, headX + 24, 60 + bob, 2.2, 1.2, C.R2, C.R1, C.R3, 'R');

    // 2. Ноги (4-фазная походка или стойка/шаг осмотра) и кирзовые ботинки
    const strides = [[-8, 9, 0, -3], [-2, 2, -2, 0], [9, -8, -3, 0], [2, -2, 0, -2]];
    const [sL, sR, liftL, liftR] = isWalk ? strides[frame] : [0, isInsp && frame < 2 ? 3 : 0, 0, 0];

    limb(68 + lean * 0.3, 122, 66 + sL, 208 + liftL, 12.5, 10.5, C.B2, C.B1, C.B3, 'B');
    oval(63 + sL, 212 + liftL, 15.5, 8.5, C.P3, 'P');
    oval(62 + sL, 210 + liftL, 12, 5.5, C.P2, 'P');
    oval(59 + sL, 208 + liftL, 6, 2, C.P1, 'P');
    profile([[215 + liftL, 46 + sL, 78 + sL], [222 + liftL, 46 + sL, 78 + sL]], C.P3, null, C.P2, 'P');

    limb(92 + lean * 0.3, 122, 94 + sR, 208 + liftR, 12.5, 10.5, C.B2, C.B1, C.B3, 'B');
    oval(97 + sR, 212 + liftR, 15.5, 8.5, C.P3, 'P');
    oval(98 + sR, 210 + liftR, 12, 5.5, C.P2, 'P');
    oval(102 + sR, 208 + liftR, 6, 2, C.P1, 'P');
    profile([[215 + liftR, 82 + sR, 114 + sR], [222 + liftR, 82 + sR, 114 + sR]], C.P3, null, C.P2, 'P');
    // 3. Куртка спецовки, ремень и красный значок ОТК
    profile([
      [69 + bob, 62 + lean, 98 + lean], [75 + bob, 51 + lean, 109 + lean],
      [94 + bob, 55 + lean, 105 + lean], [121 + bob, 54 + lean * 0.4, 106 + lean * 0.4]
    ], C.B2, C.B1, C.B3, 'B');
    profile([[112 + bob, 57 + lean * 0.5, 103 + lean * 0.5], [116 + bob, 57 + lean * 0.5, 103 + lean * 0.5]], C.P3, null, C.P2, 'B');
    profile([[112 + bob, 77 + lean * 0.5, 83 + lean * 0.5], [116 + bob, 77 + lean * 0.5, 83 + lean * 0.5]], C.YL, null, null, 'B');
    profile([[66 + bob, 71 + lean, 89 + lean], [83 + bob, 75 + lean, 85 + lean]], C.W1, null, C.W2, 'B');
    limb(66 + lean, 68 + bob, 79 + lean, 86 + bob, 3.2, 2.2, C.B2, C.B1, C.B4, 'B');
    limb(94 + lean, 68 + bob, 81 + lean, 86 + bob, 3.2, 2.2, C.B2, C.B1, C.B4, 'B');
    profile([[82 + bob, 88 + lean, 99 + lean], [86 + bob, 88 + lean, 99 + lean]], C.RD, null, C.RD2, 'B');

    // 4. Голова и направление взгляда
    const lookX = isWalk ? 2.5 : (isInsp ? (frame < 2 ? 2.2 : -0.8) : 0);
    const lookY = isInsp && frame >= 2 ? 1.5 : 0;
    profile([[58 + bob, 73 + lean, 87 + lean], [69 + bob, 71 + lean, 89 + lean]], C.S3, C.S2, C.S4, 'S');
    oval(headX - 23.5, 47 + bob, 4, 5.5, C.S2, 'S');
    oval(headX + 23.5, 47 + bob, 4, 5.5, C.S2, 'S');
    profile([
      [33 + bob, headX - 18, headX + 18], [43 + bob, headX - 20, headX + 20],
      [53 + bob, headX - 17, headX + 17], [63 + bob, headX - 5, headX + 5]
    ], C.S2, C.S1, C.S3, 'S');
    oval(headX - 1, 43 + bob, 13, 10, C.S1, 'S');
    oval(headX - 10, 32 + bob, 10, 4.5, C.R2, 'R');
    oval(headX + 10, 32 + bob, 10, 4.5, C.R2, 'R');
    limb(headX - 15, 38 + bob, headX - 5, 40 + bob, 1.5, 1.3, C.R3, null, null, 'S');
    limb(headX + 5, 40 + bob, headX + 15, 38 + bob, 1.3, 1.5, C.R3, null, null, 'S');

    if (!isWalk && frame === 3) {
      limb(headX - 14, 44 + bob, headX - 5, 44 + bob, 1.2, 1.2, C.RO, null, null, 'S');
      limb(headX + 5, 44 + bob, headX + 14, 44 + bob, 1.2, 1.2, C.RO, null, null, 'S');
    } else {
      const sq = (!isWalk && frame === 1) ? 2.3 : 3.1;
      oval(headX - 9.5, 44 + bob, 4.5, sq, C.W1, 'S');
      oval(headX + 9.5, 44 + bob, 4.5, sq, C.W1, 'S');
      oval(headX - 9.5 + lookX, 44 + bob + lookY, 2.5, sq * 0.88, C.EY, 'S');
      oval(headX + 9.5 + lookX, 44 + bob + lookY, 2.5, sq * 0.88, C.EY, 'S');
      px(headX - 10.5 + lookX, 43 + bob + lookY, C.W1, 'S');
      px(headX + 8.5 + lookX, 43 + bob + lookY, C.W1, 'S');
      limb(headX - 14.5, 41.8 + bob, headX - 5, 42.2 + bob, 1.2, 1.0, C.RO, null, null, 'S');
      limb(headX + 5, 42.2 + bob, headX + 14.5, 41.8 + bob, 1.0, 1.2, C.RO, null, null, 'S');
    }
    oval(headX, 50.5 + bob, 2.3, 1.3, C.S4, 'S');
    limb(headX - 6, 56 + bob, headX + 1, 56.5 + bob, 1.1, 1.1, C.S4, null, null, 'S');
    limb(headX + 1, 56.5 + bob, headX + 6, 54.5 + bob, 1.1, 1.0, C.S4, null, null, 'S');
    // 5. Янтарная строительная каска
    oval(headX, 24 + bob, 25.5, 18.5, C.H3, 'H');
    oval(headX, 21 + bob, 22.5, 15.5, C.H2, 'H');
    oval(headX - 2, 16 + bob, 13, 7.5, C.H1, 'H');
    profile([[9 + bob, headX - 6, headX + 6], [28 + bob, headX - 7, headX + 7]], C.H1, null, C.H2, 'H');
    limb(headX - 8, 11 + bob, headX - 9, 27 + bob, 1.3, 1.3, C.H4, null, null, 'H');
    limb(headX + 8, 11 + bob, headX + 9, 27 + bob, 1.3, 1.3, C.H4, null, null, 'H');
    profile([[27 + bob, headX - 28, headX + 28], [33 + bob, headX - 30, headX + 30]], C.H2, C.H1, C.H3, 'H');
    profile([[33 + bob, headX - 27, headX + 27], [35 + bob, headX - 27, headX + 27]], C.H4, null, null, 'H');

    // 6. Планшет ОТК и руки (ходьба / осмотр узлов трактора / запись в журнал)
    const swing = isWalk ? (frame === 0 ? -5 : frame === 2 ? 5 : 0) : 0;
    const boardX = (isInsp || isWalk ? 64 : 68) + lean * 0.6;
    const boardY = ((isInsp && frame < 2) || isWalk ? 105 : 97) + bob;
    rotBox(boardX, boardY, 27, 35, -14, C.P3, 'P');
    rotBox(boardX, boardY, 22, 30, -14, C.W1, 'P');
    rotBox(boardX - 4, boardY - 16, 11, 4, -14, C.P1, 'P');
    rotBox(boardX, boardY + 5, 12, 5, -14, C.RD, 'P');

    limb(52 + lean, 78 + bob, 45 + lean, 102 + bob, 7.8, 6.8, C.B2, C.B1, C.B3, 'B');
    limb(47 + lean, 86 + bob, 57 + lean, 88 + bob, 3.2, 3.2, C.RD, null, C.RD2, 'B');
    limb(45 + lean, 102 + bob, boardX - 2, boardY + 3, 6.8, 6.2, C.B2, C.B1, C.B3, 'B');
    oval(boardX + 3, boardY + 1, 7.2, 5.8, C.S2, 'S');

    if (isWalk) {
      limb(108 + lean, 78 + bob, 114 + lean - swing, 102 + bob, 7.8, 6.8, C.B2, C.B1, C.B3, 'B');
      limb(114 + lean - swing, 102 + bob, 116 + lean - swing * 1.6, 122 + bob, 6.2, 5.4, C.S2, C.S1, C.S3, 'S');
      oval(116 + lean - swing * 1.6, 125 + bob, 6.2, 5.0, C.S2, 'S');
    } else if (isInsp && frame < 2) {
      const lift = frame === 1 ? -4 : 0;
      limb(108 + lean, 78 + bob, 118 + lean, 96 + bob, 7.8, 6.6, C.B2, C.B1, C.B3, 'B');
      limb(118 + lean, 96 + bob, 132 + lean, 84 + bob + lift, 6.0, 5.2, C.S2, C.S1, C.S3, 'S');
      oval(135 + lean, 82 + bob + lift, 6.5, 5.0, C.S2, 'S');
      limb(133 + lean, 84 + bob + lift, 145 + lean, 74 + bob + lift, 1.4, 1.4, C.RD, null, C.RD2, 'P');
    } else {
      const ws = frame === 2 ? 3 : -1;
      limb(108 + lean, 78 + bob, 112 + lean, 101 + bob, 7.8, 6.8, C.B2, C.B1, C.B3, 'B');
      limb(112 + lean, 101 + bob, boardX + 21, boardY + 7 + ws, 6.2, 5.5, C.S2, C.S1, C.S3, 'S');
      limb(boardX + 7, boardY - 2 + ws, boardX + 22, boardY + 6 + ws, 1.4, 1.4, C.RD, null, C.RD2, 'P');
      oval(boardX + 16, boardY + 7 + ws, 6.8, 5.4, C.S2, 'S');
    }
    return applyOutline();
  }

  S.generators.otk = function (state, frame) {
    if (state === 'walkL') return S.flipGrid(buildOTK('walkR', frame));
    return buildOTK(state || 'idle', frame % 4);
  };
})();
