// js/sprites/sprite-walk-4dir.js — Объёмная 4-направленная ходьба (walkU / walkD / carryU / carryD) для ЧТМЗ
(function () {
  const S = window.CHTMZ_SPRITES;
  const C = S.PAL;

  function resolvePalette(role, lvl) {
    if (role === 'fitter') {
      return lvl === 4
        ? { c1: '#2f528f', c2: '#1d355e', c3: '#11213d', grp: 'B', hat: 'W', stripe: true, stache: true }
        : { c1: C.B1, c2: lvl === 1 ? '#243854' : C.B2, c3: C.B3, grp: 'B', hat: 'H', stripe: lvl >= 3, stache: true };
    }
    if (role === 'welder') {
      const [c1, c2, c3] = lvl === 4 ? ['#4a525e', '#323842', '#1f232b']
        : (lvl === 3 ? ['#9e7b3b', '#7d5f29', '#574119'] : [C.B1, C.B2, C.B3]);
      return { c1, c2, c3, grp: 'B', hat: 'M', apron: lvl >= 2, stripe: lvl >= 3 };
    }
    if (role === 'foreman') {
      const map = { 1: ['#637856', '#4a5c3f', '#32402a', 'B'], 2: ['#687280', '#4c5461', '#323842', 'P'],
        3: ['#2e6f73', '#1f5154', '#123436', 'B'], 4: ['#8a3b32', '#662821', '#421611', 'B'] };
      const [c1, c2, c3, grp] = map[lvl] || map[1];
      return { c1, c2, c3, grp, hat: lvl >= 3 ? 'W' : 'H', belt: true, stripe: lvl >= 3 };
    }
    if (role === 'master') {
      const map = { 1: ['#8a94a0', '#69727d', '#4b525c', 'P'], 2: [C.B1, C.B2, C.B3, 'B'],
        3: ['#4a525e', '#323842', '#1f232b', 'P'], 4: ['#233b66', '#172847', '#0d182b', 'B'] };
      const [c1, c2, c3, grp] = map[lvl] || map[1];
      return { c1, c2, c3, grp, hat: lvl >= 2 ? 'W' : 'H', coat: lvl <= 2, folder: true };
    }
    if (role === 'guide') {
      const [c1, c2, c3] = lvl >= 3 ? ['#9e3b33', '#7a2922', '#521813'] : [C.B1, C.B2, C.B3];
      return { c1, c2, c3, grp: 'B', hat: 'HAIR', tie: true };
    }
    const [c1, c2, c3] = lvl === 1 ? ['#3b5984', '#294163', '#192940']
      : (lvl === 2 ? ['#54755c', '#3d5743', '#27382b'] : ['#594a3c', '#403429', '#292018']);
    return { c1, c2, c3, grp: lvl >= 3 ? 'P' : 'B', hat: lvl >= 3 ? 'HAT' : 'HAIR', kid: lvl === 1, coat: lvl >= 3 };
  }

  S.buildVerticalWalk = function (role, state, frame, opts) {
    const { oval, profile, limb, rotBox, applyOutline } = S.createBuffer();
    const f = frame % 4, lvl = +(opts && opts.r) || 1;
    const cfg = resolvePalette(role, lvl);
    const isBack = state === 'walkU' || state === 'carryU';
    const isCarry = state === 'carryU' || state === 'carryD';
    const yOff = cfg.kid ? 26 : 0;
    const bob = (f % 2 === 1 ? -4 : 1) + yOff;
    const sway = f === 0 ? -3 : (f === 2 ? 3 : 0);
    const headX = 80 + sway;

    const steps = [
      { ly: 10, ry: -12 }, { ly: 0, ry: 0 },
      { ly: -12, ry: 10 }, { ly: 0, ry: 0 }
    ][f];
    const [lOff, rOff] = isBack ? [-steps.ly, -steps.ry] : [steps.ly, steps.ry];
    const legY = 120 + yOff;

    const drawLeg = (hipX, footX, yDelta, isForward) => {
      const fy = 204 + yDelta;
      const cMain = isForward ? cfg.c1 : cfg.c3;
      const cHi = isForward ? cfg.c1 : cfg.c2;
      limb(hipX + sway * 0.4, legY, footX, fy, 14, 11.5, cMain, cHi, cfg.c3, cfg.grp);
      if (isForward && !isBack) oval(footX, 166 + yDelta * 0.5, 11, 9, cfg.c1, cfg.grp);
      oval(footX, fy + 6, 14.5, 9, C.P3, 'P');
      oval(footX, fy + 4, 11, 5.5, isBack && yDelta < -4 ? '#6e7785' : C.P2, 'P');
    };
    if (lOff < rOff) { drawLeg(67, 65, lOff, lOff > 2); drawLeg(93, 95, rOff, rOff > 2); }
    else { drawLeg(93, 95, rOff, rOff > 2); drawLeg(67, 65, lOff, lOff > 2); }
    const coatBot = cfg.coat ? 156 : 122 + yOff;
    profile([
      [66 + bob, 57 + sway, 103 + sway], [74 + bob, 46 + sway, 114 + sway],
      [98 + bob, 50 + sway, 110 + sway], [coatBot + bob, 52 + sway * 0.5, 108 + sway * 0.5]
    ], cfg.c2, cfg.c1, cfg.c3, cfg.grp);

    if (!isBack) {
      profile([[64 + bob, 71 + sway, 89 + sway], [83 + bob, 75 + sway, 85 + sway]], C.W1, null, C.W2, cfg.grp);
      if (cfg.belt) profile([[111 + bob, 53 + sway, 107 + sway], [116 + bob, 53 + sway, 107 + sway]], C.P3, null, null, cfg.grp);
      if (cfg.tie) profile([[74 + bob, 78 + sway, 82 + sway], [98 + bob, 77 + sway, 83 + sway]], C.RD, null, C.RD2, cfg.grp);
      if (cfg.apron) profile([[78 + bob, 63 + sway, 97 + sway], [120 + bob, 60 + sway, 100 + sway]], '#4f3524', '#6b4933', '#362216', cfg.grp);
    }
    if (cfg.stripe) profile([[92 + bob, 50 + sway, 110 + sway], [97 + bob, 50 + sway, 110 + sway]], C.YL, null, null, cfg.grp);

    profile([[56 + bob, 71 + sway, 89 + sway], [68 + bob, 69 + sway, 91 + sway]], C.S3, C.S2, C.S4, 'S');
    oval(headX - 24, 46 + bob, 4.2, 5.8, C.S2, 'S');
    oval(headX + 24, 46 + bob, 4.2, 5.8, C.S2, 'S');
    profile([
      [32 + bob, headX - 19, headX + 19], [44 + bob, headX - 21, headX + 21],
      [55 + bob, headX - 18, headX + 18], [63 + bob, headX - 8, headX + 8]
    ], C.S2, C.S1, C.S3, 'S');

    if (!isBack) {
      oval(headX - 1, 42 + bob, 13.5, 9.5, C.S1, 'S');
      limb(headX - 15, 38 + bob, headX - 4, 39.5 + bob, 1.8, 1.5, C.R3, null, null, 'S');
      limb(headX + 4, 39.5 + bob, headX + 15, 38 + bob, 1.5, 1.8, C.R3, null, null, 'S');
      oval(headX - 9, 43.5 + bob, 4.2, 2.8, C.W1, 'S');
      oval(headX + 9, 43.5 + bob, 4.2, 2.8, C.W1, 'S');
      oval(headX - 9, 43.5 + bob, 2.3, 2.4, C.EY, 'S');
      oval(headX + 9, 43.5 + bob, 2.3, 2.4, C.EY, 'S');
      if (cfg.stache) profile([[52 + bob, headX - 10, headX + 10], [56 + bob, headX - 12, headX + 12]], C.R2, C.R1, C.R3, 'R');
      else oval(headX, 55 + bob, 4.5, 1.3, C.S4, 'S');
    } else {
      profile([[32 + bob, headX - 19, headX + 19], [54 + bob, headX - 17, headX + 17]], C.R2, C.R1, C.R3, 'R');
    }

    if (cfg.hat === 'H' || cfg.hat === 'W' || cfg.hat === 'M') {
      const hg = cfg.hat === 'W' ? 'W' : 'H';
      const [h1, h2, h3, h4] = cfg.hat === 'W' ? [C.W1, C.W2, C.W3, C.WO] : [C.H1, C.H2, C.H3, C.H4];
      oval(headX, 23 + bob, 26, 18.5, h3, hg);
      oval(headX, 20 + bob, 23, 15.5, h2, hg);
      profile([[8 + bob, headX - 6, headX + 6], [27 + bob, headX - 7, headX + 7]], h1, null, h2, hg);
      if (!isBack) {
        profile([[26 + bob, headX - 28, headX + 28], [32 + bob, headX - 31, headX + 31]], h2, h1, h3, hg);
        profile([[32 + bob, headX - 27, headX + 27], [34 + bob, headX - 27, headX + 27]], h4, null, null, hg);
      } else {
        profile([[29 + bob, headX - 25, headX + 25], [34 + bob, headX - 24, headX + 24]], h4, null, null, hg);
      }
      if (cfg.hat === 'M') rotBox(headX, 15 + bob, 36, 16, 0, C.P2, 'P');
    } else {
      oval(headX, 28 + bob, 21, 13, C.R2, 'R');
    }

    if (isCarry) {
      limb(46 + sway, 76 + bob, 54 + sway, 102 + bob, 8.2, 7.2, cfg.c2, cfg.c1, cfg.c3, cfg.grp);
      limb(114 + sway, 76 + bob, 106 + sway, 102 + bob, 8.2, 7.2, cfg.c2, cfg.c1, cfg.c3, cfg.grp);
      if (!isBack) {
        oval(80 + sway, 104 + bob, 15, 15, '#5a6370', 'P');
        oval(80 + sway, 104 + bob, 9.5, 9.5, '#8b96a6', 'P');
        oval(80 + sway, 104 + bob, 4, 4, '#1d2124');
        oval(64 + sway, 106 + bob, 6.8, 5.5, C.S2, 'S');
        oval(96 + sway, 106 + bob, 6.8, 5.5, C.S2, 'S');
      }
    } else {
      const armShift = f === 0 ? -8 : f === 2 ? 8 : 0;
      limb(45 + sway, 76 + bob, 41 + sway, 103 + bob + armShift, 8.2, 7.2, cfg.c2, cfg.c1, cfg.c3, cfg.grp);
      oval(41 + sway, 123 + bob + armShift * 1.3, 6.8, 5.8, C.S2, 'S');
      limb(115 + sway, 76 + bob, 119 + sway, 103 + bob - armShift, 8.2, 7.2, cfg.c2, cfg.c1, cfg.c3, cfg.grp);
      oval(119 + sway, 123 + bob - armShift * 1.3, 6.8, 5.8, C.S2, 'S');
    }
    return applyOutline();
  };

  ['fitter', 'welder', 'foreman', 'master', 'guide', 'tourist'].forEach(role => {
    const orig = S.generators[role];
    if (!orig) return;
    S.generators[role] = function (state, frame, opts) {
      if (state === 'walkU' || state === 'walkD' || state === 'carryU' || state === 'carryD' || state === 'carryPartsD') {
        return S.buildVerticalWalk(role, state === 'carryPartsD' ? 'carryD' : state, frame, opts);
      }
      return orig(state, frame, opts);
    };
  });
})();
