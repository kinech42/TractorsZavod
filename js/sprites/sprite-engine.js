// js/sprites/sprite-engine.js — Движок HD пиксель-арт спрайтов ЧТМЗ (160x240 px)
window.CHTMZ_SPRITES = window.CHTMZ_SPRITES || {
  W: 160,
  H: 240,
  cache: {},
  generators: {},
  PAL: {
    HO: '#4a2308', H1: '#f5b841', H2: '#d98a1c', H3: '#ad5e0e', H4: '#783b06',
    WO: '#3a414a', W1: '#e6ebf0', W2: '#c5ced9', W3: '#9aa5b4',
    SO: '#4f271a', S1: '#f0c4a8', S2: '#dba282', S3: '#ba7d5d', S4: '#8f553b',
    RO: '#1c1311', R1: '#593e36', R2: '#3d2822', R3: '#261713',
    BO: '#0c1629', B1: '#3a5780', B2: '#294163', B3: '#1c2e47', B4: '#121f33',
    PO: '#111214', P1: '#4f5259', P2: '#36383d', P3: '#222429',
    RD: '#b83228', RD2: '#7a1c15', YL: '#d4a638', OIL: '#1a1c1e', EY: '#182421'
  },

  createBuffer(customW, customH) {
    const W = customW || this.W, H = customH || this.H, PAL = this.PAL;
    const grid = Array.from({ length: H }, () => Array(W).fill(null));
    const tag  = Array.from({ length: H }, () => Array(W).fill(null));
    const px = (x, y, col, grp = null) => {
      x = Math.round(x); y = Math.round(y);
      if (x >= 2 && x < W - 2 && y >= 2 && y < H - 2) {
        grid[y][x] = col; if (grp) tag[y][x] = grp;
      }
    };
    const oval = (cx, cy, rx, ry, col, grp) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const nx = (x - cx) / rx, ny = (y - cy) / ry;
          if (nx * nx + ny * ny <= 1) px(x, y, col, grp);
        }
      }
    };
    const profile = (pts, cMain, cLight, cDark, grp) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [y0, l0, r0] = pts[i], [y1, l1, r1] = pts[i + 1];
        for (let y = Math.round(y0); y <= Math.round(y1); y++) {
          const t = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
          const xl = Math.round(l0 + (l1 - l0) * t);
          const xr = Math.round(r0 + (r1 - r0) * t);
          for (let x = xl; x <= xr; x++) {
            let col = cMain;
            if (cDark && (x <= xl + 2 || x >= xr - 3)) col = cDark;
            else if (cLight && x >= xl + 3 && x <= xl + (xr - xl) * 0.42) col = cLight;
            px(x, y, col, grp);
          }
        }
      }
    };
    const limb = (x0, y0, x1, y1, r0, r1, cMain, cLight, cDark, grp) => {
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        const r = r0 + (r1 - r0) * t;
        oval(x, y, r, r, cMain, grp);
        if (cDark) oval(x + r * 0.28, y + r * 0.24, r * 0.78, r * 0.78, cDark, grp);
        if (cLight) oval(x - r * 0.24, y - r * 0.24, r * 0.5, r * 0.5, cLight, grp);
      }
    };
    const rotBox = (cx, cy, w, h, deg, col, grp) => {
      const rad = deg * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
      const lim = Math.ceil(Math.hypot(w, h));
      for (let dy = -lim; dy <= lim; dy++) {
        for (let dx = -lim; dx <= lim; dx++) {
          const lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
          if (Math.abs(lx) <= w / 2 && Math.abs(ly) <= h / 2) px(cx + dx, cy + dy, col, grp);
        }
      }
    };
    const applyOutline = () => {
      const out = grid.map(r => [...r]);
      const map = { H: PAL.HO, W: PAL.WO, S: PAL.SO, R: PAL.RO, B: PAL.BO, P: PAL.PO };
      const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
      for (let y = 1; y < H - 1; y++)
        for (let x = 1; x < W - 1; x++)
          if (!grid[y][x])
            for (const [dx, dy] of dirs) {
              const g = tag[y + dy][x + dx];
              if (g) { out[y][x] = map[g] || PAL.PO; break; }
            }
      return out;
    };
    return { px, oval, profile, limb, rotBox, applyOutline };
  },

  flipGrid(g) { return g.map(row => [...row].reverse()); },

  toDataURL(grid) {
    const h = grid.length, w = grid[0].length;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (grid[y][x]) { ctx.fillStyle = grid[y][x]; ctx.fillRect(x, y, 1, 1); }
    return c.toDataURL('image/png');
  },

  getFrame(role, state, frame = 0, opts = {}) {
    const isRun = opts.run === false ? 0 : 1;
        const key = [
      role,
      state,
      frame,
      opts.r || 0,
      opts.b || 0,
      opts.t || 0,
      opts.m || 0,
      opts.p ? 1 : 0,
      opts.a || '',
      opts.flip ? 1 : 0,
      isRun,
      opts.mov ? 1 : 0
    ].join('|');
    if (!this.cache[key] && this.generators[role]) {
      const grid = this.generators[role](state, frame, opts);
      this.cache[key] = grid ? this.toDataURL(grid) : '';
    }
    return this.cache[key] || '';
  }

};
