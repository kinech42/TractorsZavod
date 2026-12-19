// js/sprites/sprite-fitter.js — Спрайты слесаря-сборщика ЧТМЗ (4 разряда, 4 обуви, 4 инструмента)
(function () {
  const S = window.CHTMZ_SPRITES;
  const C = S.PAL;

  function buildFitterRight(mode, frame, opts) {
    const { px, oval, profile, limb, rotBox, applyOutline } = S.createBuffer();
    const rank = +(opts && opts.r) || 1;
    const boots = +(opts && opts.b) || 1;
    const tool = +(opts && opts.t) || 1;
    const isWalk = mode === 'walkR' || mode === 'walkEmptyR' || mode === 'carryBoxR' || mode === 'carryPartsR';
    const isCarry = mode === 'carryBoxR' || mode === 'carryPartsR';
    const isWork = mode === 'work';
    const bob = isWalk ? (frame % 2 === 1 ? -2 : 1) : (isWork ? (frame === 1 ? -2 : frame === 2 ? 3 : 0) : (frame % 2 === 1 ? 1 : 0));
    const lean = isWalk ? 5 : (isWork ? (frame === 1 ? 2 : frame === 2 ? 7 : 4) : 0);
    const headX = 80 + lean;

    // 1. Ноги и 4 уровня обуви
    const strides = [[-9, 10, 0, -3], [-2, 2, -2, 0], [10, -9, -3, 0], [2, -2, 0, -2]];
    const [sL, sR, liftL, liftR] = isWalk ? strides[frame] : [0, isWork ? 4 : 0, 0, 0];
    const legMain = rank === 4 ? '#1d355e' : (rank === 1 ? '#243854' : C.B2);
    const legLight = rank === 4 ? '#2f528f' : C.B1;
    const legDark = rank === 4 ? '#11213d' : C.B3;

    const drawBoot = (cx, lift, isRight) => {
      const dir = isRight ? 1 : -1;
      const bCol = boots === 1 ? '#363230' : (boots === 4 ? '#1f2630' : C.P2);
      oval(cx + dir * 2, 211 + lift, 17, 9, C.P3, 'P');
      oval(cx + dir * 3, 209 + lift, 13.5, 6, bCol, 'P');
      if (boots >= 2) profile([[194 + lift, cx - 10, cx + 10], [206 + lift, cx - 11, cx + 11]], bCol, C.P1, C.P3, 'P');
      if (boots === 3) oval(cx + dir * 10, 210 + lift, 6, 4.5, '#8c96a6', 'P');
      if (boots === 4) {
        oval(cx + dir * 10, 210 + lift, 6.5, 4.5, '#3b4659', 'P');
        limb(cx - 11, 214 + lift, cx + 14, 214 + lift, 1.1, 1.1, C.YL, null, null, 'P');
      }
      profile([[215 + lift, cx - 14, cx + 16], [223 + lift, cx - 14, cx + 16]], C.P3, null, C.P2, 'P');
    };

    limb(67 + lean * 0.3, 120, 65 + sL, 206 + liftL, 14, 11.5, legMain, legLight, legDark, 'B');
    drawBoot(64 + sL, liftL, false);
    limb(93 + lean * 0.3, 120, 95 + sR, 206 + liftR, 14, 11.5, legMain, legLight, legDark, 'B');
    drawBoot(96 + sR, liftR, true);
    if (rank === 1) { oval(62 + sL, 172, 4.5, 3.5, C.OIL, 'B'); oval(96 + sR, 165, 4, 4, '#3c5478', 'B'); }

    // 2. Торс и 4 разряда одежды
    profile([
      [66 + bob, 58 + lean, 102 + lean], [74 + bob, 47 + lean, 113 + lean],
      [96 + bob, 51 + lean, 109 + lean], [122 + bob, 53 + lean * 0.4, 107 + lean * 0.4]
    ], legMain, legLight, legDark, 'B');
    profile([[64 + bob, 71 + lean, 89 + lean], [83 + bob, 75 + lean, 85 + lean]], C.W1, null, C.W2, 'B');
    if (rank === 1) oval(68 + lean, 96 + bob, 5, 4, C.OIL, 'B');
    if (rank >= 3) {
      profile([[111 + bob, 54 + lean * 0.5, 106 + lean * 0.5], [116 + bob, 54 + lean * 0.5, 106 + lean * 0.5]], C.P3, null, null, 'B');
      profile([[111 + bob, 77 + lean * 0.5, 83 + lean * 0.5], [116 + bob, 77 + lean * 0.5, 83 + lean * 0.5]], C.YL, null, null, 'B');
    }
    if (rank === 4) {
      profile([[85 + bob, 88 + lean, 101 + lean], [91 + bob, 88 + lean, 101 + lean]], C.RD, null, C.YL, 'B');
      limb(52 + lean, 82 + bob, 62 + lean, 86 + bob, 2.5, 2.5, C.YL, null, null, 'B');
    }
    // 3. Голова, усы, густые брови и каска
    profile([[56 + bob, 71 + lean, 89 + lean], [68 + bob, 69 + lean, 91 + lean]], C.S3, C.S2, C.S4, 'S');
    oval(headX - 24, 46 + bob, 4.2, 5.8, C.S2, 'S');
    oval(headX + 24, 46 + bob, 4.2, 5.8, C.S2, 'S');
    profile([
      [32 + bob, headX - 19, headX + 19], [44 + bob, headX - 21, headX + 21],
      [55 + bob, headX - 18, headX + 18], [63 + bob, headX - 8, headX + 8]
    ], C.S2, C.S1, C.S3, 'S');
    oval(headX - 1, 42 + bob, 13.5, 9.5, C.S1, 'S');
    limb(headX - 15, 38 + bob, headX - 4, 39.5 + bob, 1.8, 1.5, C.R3, null, null, 'S');
    limb(headX + 4, 39.5 + bob, headX + 15, 38 + bob, 1.5, 1.8, C.R3, null, null, 'S');
    const lx = isWalk || isWork ? 2.2 : 0;
    oval(headX - 9, 43.5 + bob, 4.2, 2.8, C.W1, 'S');
    oval(headX + 9, 43.5 + bob, 4.2, 2.8, C.W1, 'S');
    oval(headX - 9 + lx, 43.5 + bob, 2.4, 2.5, C.EY, 'S');
    oval(headX + 9 + lx, 43.5 + bob, 2.4, 2.5, C.EY, 'S');
    oval(headX, 49.5 + bob, 2.8, 1.7, C.S4, 'S');
    profile([[52 + bob, headX - 10, headX + 10], [56 + bob, headX - 12, headX + 12]], C.R2, C.R1, C.R3, 'R');

    const hGrp = rank === 4 ? 'W' : 'H';
    const [h1, h2, h3, h4] = rank === 4 ? [C.W1, C.W2, C.W3, C.WO] : [C.H1, C.H2, C.H3, C.H4];
    oval(headX, 23 + bob, 26, 18.5, h3, hGrp);
    oval(headX, 20 + bob, 23, 15.5, h2, hGrp);
    oval(headX - 2, 15 + bob, 13, 7.5, h1, hGrp);
    profile([[8 + bob, headX - 6, headX + 6], [27 + bob, headX - 7, headX + 7]], h1, null, h2, hGrp);
    profile([[26 + bob, headX - 28, headX + 28], [32 + bob, headX - 31, headX + 31]], h2, h1, h3, hGrp);
    profile([[32 + bob, headX - 27, headX + 27], [34 + bob, headX - 27, headX + 27]], h4, null, null, hGrp);

    // 4. Руки: ящик / тракторная деталь / пустые руки (разгрузка) / инструмент (пост)
    const swing = isWalk ? (frame === 0 ? -6 : frame === 2 ? 6 : 0) : 0;
    if (mode === 'carryBoxR' || mode === 'carryPartsR') {
      limb(50 + lean, 76 + bob, 56 + lean, 102 + bob, 8.2, 7.2, legMain, legLight, legDark, 'B');
      limb(56 + lean, 102 + bob, 82 + lean, 106 + bob, 7.2, 6.2, C.S2, C.S1, C.S3, 'S');
      if (mode === 'carryBoxR') {
        rotBox(98 + lean, 96 + bob, 32, 24, 0, '#6e4526', 'H');
        rotBox(98 + lean, 96 + bob, 28, 20, 0, '#9e673b', 'H');
        profile([[85 + bob, 84 + lean, 112 + lean], [88 + bob, 84 + lean, 112 + lean]], '#4f3018', null, null, 'H');
      } else {
        // Тракторный узел / шестерня при разгрузке комплектации
        oval(98 + lean, 96 + bob, 14, 14, '#5a6370', 'P');
        oval(98 + lean, 96 + bob, 9, 9, '#8b96a6', 'P');
        oval(98 + lean, 96 + bob, 4, 4, '#1d2124');
      }
      limb(110 + lean, 76 + bob, 114 + lean, 100 + bob, 8.2, 7.2, legMain, legLight, legDark, 'B');
      oval(104 + lean, 106 + bob, 7, 5.5, C.S2, 'S');
    } else {
      limb(50 + lean, 76 + bob, 46 + lean + swing, 102 + bob, 8.2, 7.2, legMain, legLight, legDark, 'B');
      limb(46 + lean + swing, 102 + bob, 48 + lean + swing * 1.5, 123 + bob, 7, 5.8, C.S2, C.S1, C.S3, 'S');
      oval(48 + lean + swing * 1.5, 126 + bob, 6.5, 5.2, C.S2, 'S');
      const ang = isWork ? (frame === 1 ? -45 : frame === 2 ? 25 : -10) : (isWalk ? swing * 2 : 15);
      const hx = isWork ? (frame === 1 ? 118 : 132) + lean : 114 + lean - swing * 1.4;
      const hy = isWork ? (frame === 1 ? 76 : frame === 2 ? 96 : 86) + bob : 122 + bob;
      limb(110 + lean, 76 + bob, 118 + lean - swing * 0.5, 98 + bob, 8.2, 7.2, legMain, legLight, legDark, 'B');
      limb(118 + lean - swing * 0.5, 98 + bob, hx, hy, 7, 5.8, C.S2, C.S1, C.S3, 'S');
      if (mode !== 'walkEmptyR') drawTool(hx, hy, ang, tool, rotBox, limb, oval);
      oval(hx, hy, 6.8, 5.4, C.S2, 'S');
    }
    return applyOutline();
  }
  function drawTool(hx, hy, ang, tool, rotBox, limb, oval) {
    const rad = ang * Math.PI / 180, dx = Math.cos(rad), dy = Math.sin(rad);
    if (tool === 1) {
      limb(hx - dx * 6, hy - dy * 6, hx + dx * 22, hy + dy * 22, 2.4, 2.2, '#7a4526', '#9e5c34', '#4f2a14', 'P');
      oval(hx + dx * 24, hy + dy * 24, 6, 5, '#6b3b1e', 'P');
      oval(hx + dx * 26, hy + dy * 26, 3, 2.5, '#1d2124');
    } else if (tool === 2) {
      limb(hx - dx * 6, hy - dy * 6, hx + dx * 24, hy + dy * 24, 2.5, 2.5, '#aeb8c7', '#e6edf5', '#6e7785', 'P');
      oval(hx + dx * 26, hy + dy * 26, 6.2, 5.2, '#cfd8e6', 'P');
      oval(hx + dx * 26, hy + dy * 26, 2.8, 2.8, '#1d2124');
    } else if (tool === 3) {
      rotBox(hx + dx * 8, hy + dy * 8, 22, 12, ang, '#2d5c45', 'P');
      rotBox(hx + dx * 21, hy + dy * 21, 10, 5, ang, '#9aa5b4', 'P');
      limb(hx - dx * 4, hy + 4, hx - 10, hy + 24, 1.5, 1.5, '#181a1f', null, null, 'P');
    } else {
      rotBox(hx + dx * 9, hy + dy * 9, 25, 14, ang, '#c97504', 'H');
      rotBox(hx + dx * 24, hy + dy * 24, 12, 6, ang, '#dce3ed', 'P');
      limb(hx - dx * 4, hy + 5, hx - 12, hy + 26, 1.8, 1.8, '#f5b841', null, null, 'H');
    }
  }

     S.generators.fitter = function (state, frame, opts) {
    const f = frame % 4;
    if (state === 'walkToShelf' || state === 'walkFromTest' || state === 'walkEmptyL') {
      return S.flipGrid(buildFitterRight('walkEmptyR', f, opts));
    }
    if (state === 'walkEmptyR') return buildFitterRight('walkEmptyR', f, opts);
    if (state === 'walkFromShelf' || state === 'carryBoxR') return buildFitterRight('carryBoxR', f, opts);
    if (state === 'carryBoxL') return S.flipGrid(buildFitterRight('carryBoxR', f, opts));
    if (state === 'carryPartsR') return buildFitterRight('carryPartsR', f, opts);
    if (state === 'carryPartsL') return S.flipGrid(buildFitterRight('carryPartsR', f, opts));
    if (state === 'walkToTest' || state === 'walkR') return buildFitterRight('walkR', f, opts);
    if (state === 'walkL') return S.flipGrid(buildFitterRight('walkR', f, opts));
    return buildFitterRight(state || 'idle', f, opts);
  };

  })();
