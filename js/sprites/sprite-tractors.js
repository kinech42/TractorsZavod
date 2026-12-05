// js/sprites/sprite-tractors.js — Спрайты 4 моделей тракторов ЧТМЗ (посты 1–5, малярка, навесное)
(function () {
  const S = window.CHTMZ_SPRITES;
  const C = S.PAL;

  const MODELS = [
    { c1: '#3b6ea5', c2: '#274d78', c3: '#183252', rim: '#e6ebf0', tracked: false, big: false },
    { c1: '#c93b2b', c2: '#9e291c', c3: '#6e1910', rim: '#f5b841', tracked: false, big: false },
    { c1: '#e08524', c2: '#b86612', c3: '#854608', rim: '#222429', tracked: true,  big: false },
    { c1: '#5b7049', c2: '#425433', c3: '#2a3620', rim: '#d4a638', tracked: true,  big: true }
  ];

  function makeHelpers(W, H) {
    const buf = S.createBuffer(W, H);
    const rect = (x0, y0, w, h, col, grp) => {
      for (let y = Math.round(y0); y < Math.round(y0 + h); y++)
        for (let x = Math.round(x0); x < Math.round(x0 + w); x++) buf.px(x, y, col, grp);
    };
    const tractorWheel = (cx, cy, rOut, rRim, frame, rimCol) => {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI / 6) + (frame * Math.PI / 12);
        buf.oval(cx + Math.cos(a) * (rOut + 1), cy + Math.sin(a) * (rOut + 1), 3.5, 3.5, '#16181c', 'P');
      }
      buf.oval(cx, cy, rOut, rOut, '#1b1d21', 'P');
      buf.oval(cx, cy, rOut - 4, rOut - 4, '#2d3138', 'P');
      buf.oval(cx, cy, rRim, rRim, rimCol, 'H');
      buf.oval(cx, cy, rRim * 0.45, rRim * 0.45, '#5a6069', 'P');
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI / 3) + (frame * Math.PI / 6);
        buf.px(cx + Math.cos(a) * (rRim * 0.72), cy + Math.sin(a) * (rRim * 0.72), '#1e2024', 'P');
      }
    };
    const tracks = (x0, y0, w, h, frame, rimCol) => {
      rect(x0, y0, w, h, '#1b1d21', 'P');
      buf.oval(x0 + 6, y0 + h / 2, h / 2 + 2, h / 2, '#1b1d21', 'P');
      buf.oval(x0 + w - 6, y0 + h / 2, h / 2 + 2, h / 2, '#1b1d21', 'P');
      rect(x0 + 8, y0 + 5, w - 16, h - 10, '#36383d', 'P');
      const off = (frame % 2) * 5;
      for (let x = x0 + off; x < x0 + w - 4; x += 10) {
        rect(x, y0 - 2, 5, 3, '#111214', 'P');
        rect(x, y0 + h - 1, 5, 3, '#111214', 'P');
      }
      buf.oval(x0 + 12, y0 + h / 2, 13, 13, rimCol, 'H');
      buf.oval(x0 + w - 12, y0 + h / 2, 13, 13, rimCol, 'H');
      for (let cx = x0 + 38; cx <= x0 + w - 38; cx += 24) buf.oval(cx, y0 + h - 11, 8, 8, '#5a6069', 'P');
    };
    return { ...buf, rect, tractorWheel, tracks };
  }
  function buildTractor(modelIdx, stageVal, isPainted, addon, frame) {
    const { rect, oval, tractorWheel, tracks, applyOutline } = makeHelpers(320, 220);
    const base = MODELS[modelIdx] || MODELS[0];
    const m = isPainted ? { ...base, grp: 'B' } : {
      c1: '#8c96a6', c2: '#6b7482', c3: '#7a4538', rim: '#7c8594', tracked: base.tracked, big: base.big, grp: 'P'
    };
    const stage = (stageVal !== undefined && stageVal !== null && stageVal !== "") ? parseFloat(stageVal) : 5;
    const bob = stage >= 5 ? (frame % 2 === 1 ? -1 : 0) : 0;
    const dx = m.big ? 0 : 12;
    const cabW = m.big ? 76 : 68;
    const hoodW = m.big ? 104 : 90;

    // Пост 1: Сборка кабины на стапеле
    if (stage < 2) {
      const cx = 122 + dx, cy = 84;
           if (stage > 0) {
        rect(cx - 6, cy + 86, cabW + 12, 8, C.P2, 'P');
        rect(cx + 4, cy + 94, 12, 24, '#b83228', 'H');
        rect(cx + cabW - 16, cy + 94, 12, 24, '#b83228', 'H');
      }
      rect(cx, cy, cabW, 86, m.c2, m.grp);
      rect(cx - 4, cy - 4, cabW + 8, 7, m.c1, m.grp);
      rect(cx + 6, cy + 8, cabW - 12, 36, '#1d2d3e', m.grp);
      rect(cx + 10, cy + 12, cabW - 20, 28, '#3d5f82', m.grp);
      rect(cx + 6 + Math.floor(cabW / 2), cy + 8, 4, 36, m.c3, m.grp);
      rect(cx, cy + 48, cabW, 38, m.c3, m.grp);
      if (m.big) rect(cx + cabW - 10, cy - 6, 8, 7, isPainted ? '#fff380' : '#9aa5b4', 'H');
      return applyOutline();
    }

    // Пост 2.1: Рама на рельсовой конвейерной тележке
    rect(66 + dx, 134 + bob, m.big ? 196 : 176, 14, C.P2, 'P');
    rect(70 + dx, 137 + bob, m.big ? 188 : 168, 5, C.P1, 'P');
    if (stage < 5) {
      const tx = 60 + dx, tw = m.big ? 208 : 188;
      rect(tx + 18, 148, 14, 16, C.P3, 'P');
      rect(tx + tw - 32, 148, 14, 16, C.P3, 'P');
      rect(tx, 164, tw, 12, C.P2, 'P');
      rect(tx + 4, 167, tw - 8, 4, C.YL, 'H');
      for (let wx = tx + 24; wx <= tx + tw - 24; wx += 48) {
        oval(wx, 184, 11, 11, C.P3, 'P');
        oval(wx, 184, 5, 5, '#7c8594', 'P');
      }
    }

    // Пост 2.2: + Дизельный двигатель
    if (stage >= 2.2) {
      rect(150 + dx, 94 + bob, m.big ? 76 : 66, 40, '#5a626e', 'P');
      for (let x = 156 + dx; x <= 204 + dx; x += 14) rect(x, 86 + bob, 9, 10, '#858e9c', 'P');
    }

    // Пост 2.3: + Трансмиссия / КПП
    if (stage >= 2.3) {
      rect(112 + dx, 108 + bob, 38, 26, '#434a54', 'P');
      rect(118 + dx, 102 + bob, 22, 6, '#697280', 'P');
    }
    // Пост 3: + Радиатор, выхлопная труба, топливный бак и рулевая колонка
    if (stage >= 3) {
      const radX = 144 + dx + hoodW - 14;
      rect(radX, 88 + bob, 14, 46, C.P2, 'P');
      rect(radX + 8, 92 + bob, 6, 38, C.P3, 'P');
      rect(164 + dx, 46 + bob, 8, 42, C.P3, 'P');
      rect(162 + dx, 42 + bob, 12, 5, C.P2, 'P');
      rect(82 + dx, 106 + bob, 28, 28, m.c3, m.grp);
      rect(134 + dx, 90 + bob, 5, 22, C.P3, 'P');
      oval(134 + dx, 89 + bob, 7, 3, '#1e2024', 'P');
    }

    // Пост 4: + Установка кабины, капота ЧТМЗ и фар
    if (stage >= 4) {
      rect(144 + dx, 84 + bob, hoodW, 50, m.c2, m.grp);
      rect(148 + dx, 88 + bob, hoodW - 8, 14, m.c1, m.grp);
      rect(148 + dx, 110 + bob, hoodW - 14, 12, isPainted ? C.W1 : '#9aa5b4', m.grp);
      if (isPainted) rect(154 + dx, 113 + bob, 36, 6, C.RD, 'B');
      rect(144 + dx + hoodW - 8, 88 + bob, 8, 42, C.P3, 'P');
      rect(144 + dx + hoodW - 2, 96 + bob, 7, 10, (isPainted && stage >= 5 && frame % 2 === 0) ? '#fff380' : '#9aa5b4', 'H');

      rect(72 + dx, 48 + bob, cabW, 86, m.c2, m.grp);
      rect(68 + dx, 44 + bob, cabW + 8, 7, m.c1, m.grp);
      rect(78 + dx, 56 + bob, cabW - 12, 36, '#1d2d3e', m.grp);
      rect(82 + dx, 60 + bob, cabW - 20, 28, '#3d5f82', m.grp);
      rect(78 + dx + Math.floor(cabW / 2), 56 + bob, 4, 36, m.c3, m.grp);
      rect(72 + dx, 96 + bob, cabW, 38, m.c3, m.grp);
      if (m.big) rect(138 + dx, 42 + bob, 8, 7, isPainted ? '#fff380' : '#9aa5b4', 'H');
    }

    // Пост 5: + Крылья, колёса/гусеницы и дым при обкатке
    if (stage >= 5) {
      if (m.tracked) {
        rect(66 + dx, 128 + bob, m.big ? 196 : 176, 8, m.c1, m.grp);
        tracks(68 + dx, 142, m.big ? 192 : 172, 42, frame, m.rim);
      } else {
        rect(62 + dx, 114 + bob, 72, 8, m.c1, m.grp);
        rect(62 + dx, 114 + bob, 8, 24, m.c2, m.grp);
        rect(180 + dx, 130 + bob, 52, 7, m.c1, m.grp);
        tractorWheel(98 + dx, 156, 36, 18, frame, m.rim);
        tractorWheel(206 + dx, 166, 26, 13, frame, m.rim);
      }
      const dy = (frame % 4) * 5;
      oval(166 + dx - frame * 3, 32 - dy, 7 + frame, 5 + frame * 0.5, 'rgba(180,190,200,0.65)');
      oval(158 + dx - frame * 4, 20 - dy, 9 + frame, 6 + frame * 0.5, 'rgba(150,160,170,0.45)');
    }

    if (addon === 'blade') {
      const bx = 248 + dx;
      rect(224 + dx, 136 + bob, 28, 7, C.P2, 'P');
      rect(bx, 108 + bob, 14, 72, C.H2, 'H');
      rect(bx + 10, 112 + bob, 6, 66, C.H1, 'H');
      rect(bx + 12, 174 + bob, 8, 8, C.P1, 'P');
      rect(54 + dx, 112 + bob, 18, 24, C.P3, 'P');
    }
    return applyOutline();
  }

  S.generators.tractor = function (state, frame, opts) {
    const o = opts || {};
    const grid = buildTractor(o.m || 0, state || '5', !!o.p, o.a || 'none', frame % 4);
    return o.flip ? S.flipGrid(grid) : grid;
  };
})();
