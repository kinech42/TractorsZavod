// js/sprites/sprite-staff.js — Спрайты Бригадира, Мастера цеха, Экскурсовода и Туристов ЧТМЗ
(function () {
  const S = window.CHTMZ_SPRITES;
  const C = S.PAL;

  function drawForemanTool(hx, hy, ang, lvl, rotBox, limb, oval) {
    const rad = ang * Math.PI / 180, dx = Math.cos(rad), dy = Math.sin(rad);
    if (lvl === 1) {
      limb(hx - dx * 6, hy - dy * 6, hx + dx * 22, hy + dy * 22, 2.4, 2.2, '#7a4526', '#9e5c34', '#4f2a14', 'P');
      oval(hx + dx * 24, hy + dy * 24, 6, 5, '#6b3b1e', 'P');
    } else if (lvl === 2) {
      limb(hx - dx * 6, hy - dy * 6, hx + dx * 24, hy + dy * 26, 2.5, 2.5, '#aeb8c7', '#e6edf5', '#6e7785', 'P');
      oval(hx + dx * 26, hy + dy * 26, 6.2, 5.2, '#cfd8e6', 'P');
    } else if (lvl === 3) {
      rotBox(hx + dx * 8, hy + dy * 8, 22, 12, ang, '#2d5c45', 'P');
      rotBox(hx + dx * 21, hy + dy * 21, 10, 5, ang, '#9aa5b4', 'P');
    } else {
      rotBox(hx + dx * 9, hy + dy * 9, 25, 14, ang, '#c97504', 'H');
      rotBox(hx + dx * 24, hy + dy * 24, 12, 6, ang, '#dce3ed', 'P');
    }
  }

  function drawStaffHead(role, lvl, isAct, frame, bob, lean, headX, helpers) {
    const { oval, profile, limb } = helpers;
    profile([[57 + bob, 72 + lean, 88 + lean], [68 + bob, 70 + lean, 90 + lean]], C.S3, C.S2, C.S4, 'S');
    profile([
      [33 + bob, headX - 18, headX + 18], [45 + bob, headX - 20, headX + 20],
      [56 + bob, headX - 16, headX + 16], [63 + bob, headX - 7, headX + 7]
    ], C.S2, C.S1, C.S3, 'S');
    oval(headX - 1, 43 + bob, 13, 9.5, C.S1, 'S');
    if (role === 'master' && isAct) {
      limb(headX - 15, 37 + bob, headX - 4, 41 + bob, 1.6, 1.4, C.R3, null, null, 'S');
      limb(headX + 4, 41 + bob, headX + 15, 37 + bob, 1.4, 1.6, C.R3, null, null, 'S');
    }
    oval(headX - 9, 44 + bob, 4, 2.8, C.W1, 'S');
    oval(headX + 9, 44 + bob, 4, 2.8, C.W1, 'S');
    oval(headX - 8, 44 + bob, 2.1, 2.3, C.EY, 'S');
    oval(headX + 10, 44 + bob, 2.1, 2.3, C.EY, 'S');
    if (role === 'master' && lvl >= 3) {
      limb(headX - 14, 40 + bob, headX - 4, 40 + bob, 0.9, 0.9, C.P3, null, null, 'S');
      limb(headX - 14, 48 + bob, headX - 4, 48 + bob, 0.9, 0.9, C.P3, null, null, 'S');
      limb(headX + 4, 40 + bob, headX + 14, 40 + bob, 0.9, 0.9, C.P3, null, null, 'S');
      limb(headX + 4, 48 + bob, headX + 14, 48 + bob, 0.9, 0.9, C.P3, null, null, 'S');
      limb(headX - 4, 43 + bob, headX + 4, 43 + bob, 0.9, 0.9, C.P3, null, null, 'S');
    }
    const mouthH = ((role === 'master' || role === 'guide') && isAct && frame % 2 === 1) ? 3.2 : 1.2;
    oval(headX + 1, 55 + bob, 4.5, mouthH, C.S4, 'S');

    if (role === 'tourist' && lvl >= 3) {
      profile([[16 + bob, headX - 18, headX + 18], [28 + bob, headX - 21, headX + 21]], C.P2, C.P1, C.P3, 'P');
      profile([[27 + bob, headX - 30, headX + 30], [31 + bob, headX - 30, headX + 30]], C.P3, null, C.P2, 'P');
    } else if (role === 'foreman' || role === 'master') {
      const whiteH = (role === 'foreman' && lvl >= 3) || (role === 'master' && lvl >= 2);
      const [h1, h2, h3, h4] = whiteH ? [C.W1, C.W2, C.W3, C.WO] : [C.H1, C.H2, C.H3, C.H4];
      const hg = whiteH ? 'W' : 'H';
      oval(headX, 23 + bob, 25, 18, h3, hg);
      oval(headX, 20 + bob, 22, 15, h2, hg);
      if (role === 'foreman' && lvl === 1) profile([[18 + bob, headX - 18, headX + 18], [21 + bob, headX - 19, headX + 19]], C.RD, null, null, hg);
      if (role === 'master' && lvl === 4) oval(headX, 17 + bob, 4.5, 4.5, C.YL, hg);
      profile([[26 + bob, headX - 28, headX + 28], [32 + bob, headX - 30, headX + 30]], h2, h1, h3, hg);
      profile([[32 + bob, headX - 26, headX + 26], [34 + bob, headX - 26, headX + 26]], h4, null, null, hg);
    } else oval(headX, 28 + bob, 21, 13, C.R2, 'R');
  }
  function buildStaffRight(role, mode, frame, lvl) {
    const helpers = S.createBuffer();
    const { px, oval, profile, limb, rotBox, applyOutline } = helpers;
    lvl = +lvl || 1;
    const isAct = mode === 'action';
    const isWalk = mode === 'walkR' || (role === 'master' && isAct);
    const isForemanWork = role === 'foreman' && isAct;
    const isKid = role === 'tourist' && lvl === 1;
    const yOff = isKid ? 26 : 0;
    const bob = (isWalk ? (frame % 2 === 1 ? -2 : 1) : (isForemanWork ? (frame === 1 ? -2 : frame === 2 ? 3 : 0) : (frame === 1 ? 1 : 0))) + yOff;
    const lean = isWalk ? 5 : (isForemanWork ? (frame === 1 ? 2 : frame === 2 ? 7 : 4) : 0);
    const headX = 80 + lean;

    let [c1, c2, c3, grp] = [C.B1, C.B2, C.B3, 'B'];
    if (role === 'foreman') {
      if (lvl === 1) [c1, c2, c3, grp] = ['#637856', '#4a5c3f', '#32402a', 'B'];
      if (lvl === 2) [c1, c2, c3, grp] = ['#687280', '#4c5461', '#323842', 'P'];
      if (lvl === 3) [c1, c2, c3, grp] = ['#2e6f73', '#1f5154', '#123436', 'B'];
      if (lvl === 4) [c1, c2, c3, grp] = ['#8a3b32', '#662821', '#421611', 'B'];
    } else if (role === 'master') {
      if (lvl === 1) [c1, c2, c3, grp] = ['#8a94a0', '#69727d', '#4b525c', 'P'];
      if (lvl === 2) [c1, c2, c3, grp] = [C.B1, C.B2, C.B3, 'B'];
      if (lvl === 3) [c1, c2, c3, grp] = ['#4a525e', '#323842', '#1f232b', 'P'];
      if (lvl === 4) [c1, c2, c3, grp] = ['#233b66', '#172847', '#0d182b', 'B'];
    } else if (role === 'guide') {
      if (lvl >= 3) [c1, c2, c3] = ['#9e3b33', '#7a2922', '#521813'];
    } else if (role === 'tourist') {
      if (lvl === 1) [c1, c2, c3] = ['#3b5984', '#294163', '#192940'];
      if (lvl === 2) [c1, c2, c3] = ['#54755c', '#3d5743', '#27382b'];
      if (lvl >= 3) [c1, c2, c3, grp] = ['#594a3c', '#403429', '#292018', 'P'];
    }

    const strides = [[-8, 9, 0, -3], [-2, 2, -2, 0], [9, -8, -3, 0], [2, -2, 0, -2]];
    const [sL, sR, liftL, liftR] = isWalk ? strides[frame % 4] : [0, isForemanWork ? 4 : 0, 0, 0];
    const legY = 120 + yOff;
    limb(68 + lean * 0.3, legY, 66 + sL, 208 + liftL, 13, 10.5, c2, c1, c3, grp);
    oval(63 + sL, 212 + liftL, 16, 8.2, C.P3, 'P');
    oval(62 + sL, 210 + liftL, 12.5, 5.4, C.P2, 'P');
    limb(92 + lean * 0.3, legY, 94 + sR, 208 + liftR, 13, 10.5, c2, c1, c3, grp);
    oval(97 + sR, 212 + liftR, 16, 8.2, C.P3, 'P');
    oval(98 + sR, 210 + liftR, 12.5, 5.4, C.P2, 'P');

    const coatBot = (role === 'master' && lvl <= 2) || (role === 'tourist' && lvl >= 3) ? 156 : 122 + yOff;
    profile([
      [68 + bob, 59 + lean, 101 + lean], [75 + bob, 49 + lean, 111 + lean],
      [98 + bob, 52 + lean, 108 + lean], [coatBot, 51 + lean * 0.4, 109 + lean * 0.4]
    ], c2, c1, c3, grp);
    profile([[66 + bob, 71 + lean, 89 + lean], [83 + bob, 75 + lean, 85 + lean]], C.W1, null, C.W2, grp);

    if (role === 'foreman') {
      profile([[111 + bob, 54 + lean * 0.5, 106 + lean * 0.5], [116 + bob, 54 + lean * 0.5, 106 + lean * 0.5]], C.P3, null, null, grp);
      profile([[111 + bob, 77 + lean * 0.5, 83 + lean * 0.5], [116 + bob, 77 + lean * 0.5, 83 + lean * 0.5]], C.YL, null, null, grp);
      if (lvl >= 3) profile([[86 + bob, 51 + lean, 109 + lean], [90 + bob, 51 + lean, 109 + lean]], C.YL, null, null, grp);
      if (lvl === 4) profile([[80 + bob, 86 + lean, 100 + lean], [85 + bob, 86 + lean, 100 + lean]], C.YL, null, C.RD, grp);
    } else if (isKid) {
      profile([[75 + bob, 72 + lean, 88 + lean], [92 + bob, 78 + lean, 82 + lean]], C.RD, null, C.RD2, grp);
    } else if ((role === 'master' && lvl >= 3) || role === 'guide') {
      profile([[74 + bob, 78 + lean, 82 + lean], [98 + bob, 77 + lean, 83 + lean]], C.RD, null, C.RD2, grp);
      if (role === 'master' && lvl === 4) {
        px(74 + lean, 94 + bob, C.YL, grp); px(86 + lean, 94 + bob, C.YL, grp);
        px(74 + lean, 104 + bob, C.YL, grp); px(86 + lean, 104 + bob, C.YL, grp);
      }
    }

    drawStaffHead(role, lvl, isAct, frame, bob, lean, headX, helpers);
    // 4. Руки и уникальные действия по ролям и уровням (1–4)
    const swing = isWalk ? (frame === 0 ? -6 : frame === 2 ? 6 : 0) : 0;
    limb(52 + lean, 77 + bob, 48 + lean + swing, 102 + bob, 7.5, 6.5, c2, c1, c3, grp);
    limb(48 + lean + swing, 102 + bob, 50 + lean + swing * 1.4, 122 + bob, 6.2, 5.2, C.S2, C.S1, C.S3, 'S');
    if (role === 'foreman' && lvl === 4) rotBox(50 + lean, 88 + bob, 11, 6, 0, C.RD, 'B');
    if (role === 'tourist' && lvl >= 3) rotBox(48 + lean + swing * 1.4, 134 + bob, 14, 22, 0, '#4f3524', 'P');

    if (role === 'foreman') {
      const ang = isForemanWork ? (frame === 1 ? -45 : frame === 2 ? 25 : -10) : (isWalk ? swing * 2 : 15);
      const hx = isForemanWork ? (frame === 1 ? 118 : 132) + lean : 112 + lean - swing * 1.4;
      const hy = isForemanWork ? (frame === 1 ? 76 : frame === 2 ? 96 : 86) + bob : 120 + bob;
      limb(108 + lean, 77 + bob, 115 + lean - swing * 0.5, 96 + bob, 7.5, 6.5, c2, c1, c3, grp);
      limb(115 + lean - swing * 0.5, 96 + bob, hx, hy, 6.2, 5.2, C.S2, C.S1, C.S3, 'S');
      drawForemanTool(hx, hy, ang, lvl, rotBox, limb, oval);
      oval(hx, hy, 6.2, 4.8, C.S2, 'S');
    } else if (role === 'master') {
      const jab = isAct ? (frame % 2 === 1 ? 12 : 4) : 0;
      const hx = (isAct ? 126 + jab : 112 - swing * 1.4) + lean;
      const hy = (isAct ? 88 - (frame % 2) * 4 : 120) + bob;
      limb(108 + lean, 77 + bob, 114 + lean, 94 + bob, 7.5, 6.5, c2, c1, c3, grp);
      limb(114 + lean, 94 + bob, hx, hy, 6.2, 5.2, C.S2, C.S1, C.S3, 'S');
      oval(hx, hy, 6.2, 4.8, C.S2, 'S');
      if (lvl === 1) limb(hx, hy, hx + 16, hy - 10, 1.8, 1.5, '#aeb8c7', null, null, 'P');
      else if (lvl === 2) rotBox(hx + 8, hy - 4, 22, 7, -12, '#3b82f6', 'B');
      else if (lvl === 3) limb(hx + 2, hy, hx + 14, hy - 2, 2.2, 1.4, C.S1, null, null, 'S');
      else rotBox(hx + 6, hy - 4, 15, 20, -15, C.RD, 'B');
    } else {
      const liftY = isAct ? (frame === 1 ? -14 : -10) : 0;
      const hx = (isAct ? 122 : 112 - swing * 1.4) + lean;
      const hy = (isAct ? 86 + liftY : 120) + bob;
      limb(108 + lean, 77 + bob, 114 + lean - swing * 0.5, 96 + bob, 7.5, 6.5, c2, c1, c3, grp);
      limb(114 + lean - swing * 0.5, 96 + bob, hx, hy, 6.2, 5.2, C.S2, C.S1, C.S3, 'S');
      oval(hx, hy, 6.2, 4.8, C.S2, 'S');
      if (role === 'guide') {
        if (lvl === 1) limb(hx, hy, hx + 24, hy - 22, 1.3, 1.0, '#783b06', null, null, 'H');
        else if (lvl === 2) profile([[hy - 9, hx + 4, hx + 20], [hy - 3, hx + 4, hx + 20]], '#9aa5b4', C.W1, C.P3, 'P');
        else if (lvl === 3) rotBox(hx + 6, hy - 6, 14, 18, -12, C.W1, 'P');
        else { limb(hx + 2, hy + 4, hx + 2, hy - 28, 1.4, 1.4, '#783b06', null, null, 'H'); rotBox(hx + 12, hy - 22, 18, 12, 0, C.RD, 'B'); }
      } else if (role === 'tourist') {
        if (lvl === 1) rotBox(hx + 5, hy - 4, 12, 15, -10, '#3b82f6', 'B');
        else if (lvl === 2) rotBox(hx + 6, hy - 4, 14, 10, 0, C.P2, 'P');
        else if (lvl === 3) rotBox(hx + 6, hy - 5, 14, 18, -12, C.W1, 'P');
        else { rotBox(hx + 8, hy - 6, 18, 13, 0, C.P3, 'P'); oval(hx + 4, hy - 15, 5, 5, C.P2, 'P'); oval(hx + 13, hy - 15, 5, 5, C.P2, 'P'); }
      }
    }
    return applyOutline();
  }

  ['foreman', 'master', 'guide', 'tourist'].forEach(role => {
    S.generators[role] = function (state, frame, opts) {
      const f = frame % 4, lvl = +(opts && opts.r) || 1;
      if (state === 'walkL') return S.flipGrid(buildStaffRight(role, 'walkR', f, lvl));
      return buildStaffRight(role, state || 'idle', f, lvl);
    };
  });
})();
