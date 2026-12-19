/* ================= 1. ПИКСЕЛЬНЫЙ ШРИФТ И БАЗОВЫЕ HD-ПРИМИТИВЫ ЦЕХА СВТЗ ================= */
const pxRect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const hdGroup = (x, y, body, sc = 0.325) => `<g transform="translate(${x} ${y}) scale(${sc})">${body}</g>`;

const PX_FONT_5X7 = {
  "А": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  "Б": ["11111", "10000", "10000", "11110", "10001", "10001", "11110"],
  "В": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  "Г": ["11111", "10000", "10000", "10000", "10000", "10000", "10000"],
  "Д": ["00110", "01010", "01010", "01010", "01010", "11111", "10001"],
  "Е": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  "Ж": ["10101", "10101", "01110", "01110", "10101", "10101", "10101"],
  "З": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "И": ["10001", "10001", "10011", "10101", "11001", "10001", "10001"],
  "Й": ["01110", "10001", "10011", "10101", "11001", "10001", "10001"],
  "К": ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  "Л": ["00111", "01001", "01001", "01001", "01001", "01001", "10001"],
  "М": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  "Н": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  "О": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "П": ["11111", "10001", "10001", "10001", "10001", "10001", "10001"],
  "Р": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  "С": ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  "Т": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  "У": ["10001", "10001", "10001", "01111", "00001", "10001", "01110"],
  "Х": ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  "Ш": ["10101", "10101", "10101", "10101", "10101", "10101", "11111"],
  "Ы": ["10001", "10001", "10001", "11101", "10011", "10011", "11101"],
  "Ь": ["10000", "10000", "10000", "11110", "10001", "10001", "11110"],
  "Ю": ["10010", "10101", "10101", "11101", "10101", "10101", "10010"],
  "Я": ["01111", "10001", "10001", "01111", "00101", "01001", "10001"],
  "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "•": ["00000", "00000", "01110", "01110", "01110", "00000", "00000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]
};

function pxWord(text, cx, y, sz = 2, col = "#f5c96b") {
  const step = sz * 6;
  let sx = Math.round(cx - (text.length * step - sz) / 2), out = "";
  for (const ch of text) {
    const g = PX_FONT_5X7[ch] || PX_FONT_5X7[" "];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) if (g[r][c] === "1") out += pxRect(sx + c * sz, y + r * sz, sz, sz, col);
    }
    sx += step;
  }
  return out;
}

function hdGauge(x, y, needleCol = "#b83228") {
  return `${pxRect(x, y, 22, 22, "#0d1012")}${pxRect(x + 2, y + 2, 18, 18, "#6c7b82")}${pxRect(x + 4, y + 4, 14, 14, "#d9d4c7")}${pxRect(x + 6, y + 6, 3, 2, "#181e21")}${pxRect(x + 13, y + 6, 3, 2, "#181e21")}${pxRect(x + 10, y + 10, 3, 3, "#111417")}${pxRect(x + 12, y + 7, 2, 4, needleCol)}${pxRect(x + 5, y + 5, 3, 2, "#ffffff")}`;
}

function hdWheel(x, y, col = "#8f2d22", hi = "#c94a3c") {
  return `${pxRect(x + 6, y, 16, 4, col)}${pxRect(x + 6, y + 24, 16, 4, col)}${pxRect(x, y + 6, 4, 16, col)}${pxRect(x + 24, y + 6, 4, 16, col)}${pxRect(x + 3, y + 3, 4, 4, col)}${pxRect(x + 21, y + 3, 4, 4, col)}${pxRect(x + 3, y + 21, 4, 4, col)}${pxRect(x + 21, y + 21, 4, 4, col)}${pxRect(x + 12, y + 4, 4, 20, "#48565e")}${pxRect(x + 4, y + 12, 20, 4, "#48565e")}${pxRect(x + 10, y + 10, 8, 8, "#181e21")}${pxRect(x + 7, y + 1, 8, 2, hi)}`;
}
function hdRivets(x0, y0, x1, y1, step = 12) {
  let s = "";
  for (let x = x0; x <= x1; x += step) {
    s += pxRect(x, y0, 2, 2, "#8c96a6") + pxRect(x + 1, y0 + 1, 2, 2, "#0f1214");
    s += pxRect(x, y1, 2, 2, "#8c96a6") + pxRect(x + 1, y1 + 1, 2, 2, "#0f1214");
  }
  return s;
}

function hdCorrugatedWall(x, y, w, h, cBase, cDark, cLight, step = 10) {
  let s = pxRect(x, y, w, h, cBase);
  for (let rx = x; rx <= x + w - 4; rx += step) s += pxRect(rx, y, 3, h, cDark) + pxRect(rx + 3, y, 2, h, cLight);
  return s;
}

function hdPosterFrame(w, h, headerCol, word, titleCol) {
  return `${pxRect(0, 0, w, h, "#0d1012")}${pxRect(4, 4, w - 8, h - 8, "#48565e")}${pxRect(7, 7, w - 14, h - 14, "#111417")}${pxRect(10, 10, w - 20, h - 20, "#b5a382")}${pxRect(14, 14, w - 28, h - 28, "#9e8b6a")}${pxRect(14, 14, 12, 8, "#7c6a4c")}${pxRect(w - 28, h - 26, 14, 12, "#7c6a4c")}${pxRect(18, 52, 6, 22, "#69583c")}${pxRect(10, 10, w - 20, 38, headerCol)}${pxRect(10, 46, w - 20, 4, "#0f1214")}${pxWord(word, w / 2, 18, 3, titleCol)}${hdRivets(12, 12, w - 16, h - 16, w - 28)}`;
}

function hdPosterBrakodel(x, y) {
  return hdGroup(x, y, `
    ${hdPosterFrame(220, 280, "#6e1912", "БРАКОДЕЛ!", "#f5c96b")}
    ${pxRect(72, 56, 76, 14, "#232b30")}${pxRect(104, 58, 14, 10, "#b83228")}${pxRect(64, 68, 92, 5, "#0f1214")}
    ${pxRect(76, 73, 68, 54, "#8f553b")}${pxRect(80, 75, 60, 48, "#dba282")}${pxRect(90, 77, 40, 12, "#f0c4a8")}
    ${pxRect(83, 84, 18, 5, "#1c1311")}${pxRect(119, 84, 18, 5, "#1c1311")}${pxRect(87, 91, 11, 7, "#ffffff")}${pxRect(122, 91, 11, 7, "#ffffff")}
    ${pxRect(91, 93, 5, 5, "#111417")}${pxRect(126, 93, 5, 5, "#111417")}${pxRect(106, 94, 8, 15, "#ba7d5d")}
    ${pxRect(84, 107, 4, 9, "#593e36")}${pxRect(132, 107, 4, 9, "#593e36")}${pxRect(92, 113, 36, 6, "#591812")}
    ${pxRect(44, 127, 132, 72, "#1c2e47")}${pxRect(50, 127, 120, 68, "#294163")}${pxRect(90, 127, 40, 20, "#cfd8dc")}
    ${pxRect(80, 147, 60, 48, "#1e2f42")}${pxRect(58, 166, 18, 20, "#181e21")}${pxRect(144, 166, 18, 20, "#181e21")}${pxRect(108, 138, 4, 54, "#0f1214")}
    ${pxRect(22, 138, 24, 42, "#294163")}${pxRect(18, 176, 24, 16, "#dba282")}${pxRect(12, 146, 22, 34, "#6c7b82")}${pxRect(18, 153, 10, 12, "#9e8b6a")}
    ${pxRect(174, 136, 24, 42, "#294163")}${pxRect(174, 174, 24, 16, "#dba282")}${pxRect(184, 116, 8, 58, "#8c96a6")}${pxRect(176, 108, 24, 11, "#48565e")}
    ${pxRect(20, 208, 180, 24, "#6e1912")}${pxWord("ПОЗОР", 110, 212, 2, "#f5c96b")}${pxRect(26, 240, 168, 6, "#232b30")}${pxRect(42, 251, 136, 6, "#232b30")}
  `, 0.25);
}

function hdPosterNeboltai(x, y) {
  return hdGroup(x, y, `
    ${hdPosterFrame(220, 280, "#1a2b3c", "НЕ БОЛТАЙ", "#e6ebf0")}
    ${pxRect(18, 72, 20, 82, "#232b30")}${pxRect(22, 56, 12, 16, "#48565e")}${pxRect(18, 154, 28, 42, "#181e21")}
    ${pxRect(182, 82, 20, 72, "#232b30")}${pxRect(186, 66, 12, 16, "#48565e")}${pxRect(174, 154, 28, 42, "#181e21")}
    ${pxRect(38, 126, 12, 22, "#0d1012")}${pxRect(42, 122, 4, 4, "#b83228")}
    ${pxRect(68, 54, 84, 20, "#d98a1c")}${pxRect(82, 57, 56, 8, "#f5b841")}${pxRect(60, 70, 100, 6, "#783b06")}
    ${pxRect(76, 76, 68, 54, "#8f553b")}${pxRect(80, 78, 60, 48, "#dba282")}
    ${pxRect(84, 87, 17, 5, "#1c1311")}${pxRect(119, 87, 17, 5, "#1c1311")}${pxRect(88, 94, 11, 6, "#ffffff")}${pxRect(121, 94, 11, 6, "#ffffff")}
    ${pxRect(92, 95, 5, 5, "#111417")}${pxRect(125, 95, 5, 5, "#111417")}${pxRect(52, 130, 116, 70, "#294163")}${pxRect(62, 130, 96, 64, "#3a5780")}
    ${pxRect(103, 101, 14, 58, "#dba282")}${pxRect(103, 101, 4, 58, "#8f553b")}${pxRect(107, 101, 8, 6, "#f0c4a8")}${pxRect(90, 142, 40, 22, "#dba282")}
    ${pxRect(20, 208, 180, 24, "#6e1912")}${pxWord("СТОП", 110, 212, 2, "#f5c96b")}${pxRect(30, 240, 160, 6, "#232b30")}${pxRect(46, 251, 128, 6, "#232b30")}
  `, 0.25);
}

function hdPosterPlan(x, y) {
  return hdGroup(x, y, `
    ${hdPosterFrame(220, 280, "#6e1912", "ПЛАН СВТЗ", "#f5c96b")}
    ${pxRect(24, 58, 96, 52, "#8f2d22")}${pxRect(28, 62, 88, 44, "#b83228")}${pxRect(38, 70, 22, 16, "#f5b841")}${pxRect(24, 58, 7, 112, "#4f3018")}
    ${pxRect(68, 126, 114, 50, "#232b30")}${pxRect(104, 94, 54, 34, "#3a474f")}${pxRect(114, 100, 32, 22, "#6ba3b8")}${pxRect(156, 76, 10, 22, "#181e21")}
    ${pxRect(154, 62, 14, 12, "#48565e")}${pxRect(148, 52, 18, 10, "#6c7b82")}${pxRect(74, 166, 32, 32, "#0d1012")}${pxRect(83, 175, 14, 14, "#d98a1c")}
    ${pxRect(138, 158, 40, 40, "#0d1012")}${pxRect(148, 168, 20, 20, "#d98a1c")}${pxRect(20, 208, 180, 24, "#6e1912")}${pxWord("СВТЗ", 110, 212, 2, "#f5c96b")}
    ${pxRect(30, 240, 160, 6, "#232b30")}${pxRect(46, 251, 128, 6, "#232b30")}
  `, 0.25);
}

function hdFireShield(x, y) {
  return hdGroup(x, y, `
    ${pxRect(0, 0, 124, 156, "#0d1012")}${pxRect(5, 5, 114, 146, "#6e1912")}${pxRect(12, 12, 100, 132, "#14181a")}
    ${pxRect(12, 12, 100, 18, "#8f2d22")}${pxRect(24, 36, 6, 100, "#7d5112")}${pxRect(18, 36, 20, 12, "#8c96a6")}${pxRect(18, 36, 20, 4, "#cfd8dc")}
    ${pxRect(46, 42, 6, 84, "#7d5112")}${pxRect(38, 118, 22, 24, "#3a474f")}${pxRect(42, 122, 14, 16, "#6c7b82")}${pxRect(66, 38, 5, 102, "#232b30")}
    ${pxRect(64, 36, 9, 6, "#b83228")}${pxRect(82, 48, 24, 14, "#7a1c15")}${pxRect(85, 62, 18, 22, "#8f2d22")}${pxRect(88, 84, 12, 22, "#591812")}${hdRivets(10, 10, 112, 144, 14)}
  `, 0.28);
}

function hdWallPropsMarkup(ox) {
  return hdPosterBrakodel(ox + 214, 100) + hdPosterNeboltai(ox + 490, 100) + hdPosterPlan(ox + 910, 100) + hdFireShield(ox + 852, 118);
}
function hdCabParts(x, y) {
  const frame = `${pxRect(x, y, 64, 54, "#111417")}${pxRect(x + 4, y + 4, 56, 6, "#5c6670")}${pxRect(x + 4, y + 44, 56, 6, "#48565e")}${pxRect(x + 4, y + 10, 6, 34, "#5c6670")}${pxRect(x + 30, y + 10, 5, 34, "#48565e")}${pxRect(x + 54, y + 10, 6, 34, "#5c6670")}`;
  const glass = `${pxRect(x + 72, y + 4, 54, 46, "#111417")}${pxRect(x + 76, y + 8, 46, 38, "#3b5e6b")}${pxRect(x + 80, y + 12, 16, 6, "#6ba3b8")}${pxRect(x + 84, y + 20, 10, 4, "#6ba3b8")}`;
  const dash = `${pxRect(x + 134, y + 10, 64, 40, "#111417")}${pxRect(x + 138, y + 14, 56, 32, "#232b30")}${pxRect(x + 144, y + 19, 10, 10, "#d9d4c7")}${pxRect(x + 158, y + 19, 10, 10, "#d9d4c7")}${pxRect(x + 174, y + 22, 4, 14, "#8f2d22")}${pxRect(x + 183, y + 20, 4, 16, "#d99e2b")}`;
  return frame + glass + dash;
}

function hdPowertrainParts(x, y) {
  let cyl = "";
  for (let cx = x + 12; cx <= x + 76; cx += 16) cyl += pxRect(cx, y + 2, 10, 8, "#6c7b82") + pxRect(cx + 2, y, 6, 3, "#b88220");
  const v12 = `${pxRect(x + 4, y + 10, 92, 34, "#111417")}${pxRect(x + 8, y + 14, 84, 26, "#2c353b")}${cyl}${pxRect(x + 14, y + 44, 72, 10, "#181e21")}${pxRect(x + 88, y + 18, 14, 14, "#8f2d22")}`;
  const gbx = `${pxRect(x + 112, y + 12, 82, 40, "#111417")}${pxRect(x + 116, y + 16, 46, 32, "#3a474f")}${pxRect(x + 166, y + 20, 24, 24, "#232b30")}${pxRect(x + 136, y + 4, 5, 12, "#8c96a6")}${pxRect(x + 134, y + 2, 9, 4, "#b83228")}${pxRect(x + 124, y + 24, 12, 12, "#7d5112")}${pxRect(x + 142, y + 24, 12, 12, "#6c7b82")}`;
  return v12 + gbx;
}

function hdCoolingHoodParts(x, y) {
  let fins = "", louvers = "";
  for (let ry = y + 14; ry <= y + 42; ry += 4) fins += pxRect(x + 12, ry, 52, 2, "#14191c");
  for (let lx = x + 104; lx <= x + 164; lx += 14) louvers += pxRect(lx, y + 20, 8, 18, "#14191c");
  const rad = `${pxRect(x + 30, y + 2, 16, 5, "#b88220")}${pxRect(x + 6, y + 7, 64, 46, "#111417")}${pxRect(x + 10, y + 11, 56, 38, "#3a474f")}${fins}${pxRect(x + 36, y + 11, 4, 38, "#48565e")}`;
  const hood = `${pxRect(x + 84, y + 8, 112, 42, "#111417")}${pxRect(x + 88, y + 12, 104, 8, "#6c7b82")}${pxRect(x + 88, y + 20, 104, 26, "#48565e")}${louvers}${pxRect(x + 176, y + 18, 12, 24, "#7d5112")}`;
  return rad + hood;
}

function hdVibroMountsParts(x, y) {
  let out = "";
  for (let i = 0; i < 4; i++) {
    const mx = x + 6 + i * 49;
    out += `${pxRect(mx + 16, y + 2, 10, 10, "#8c96a6")}${pxRect(mx + 14, y + 6, 14, 4, "#b88220")}${pxRect(mx + 4, y + 12, 34, 7, "#6c7b82")}${pxRect(mx + 7, y + 19, 28, 18, "#111417")}${pxRect(mx + 10, y + 21, 22, 6, "#232b30")}${pxRect(mx + 10, y + 29, 22, 6, "#181e21")}${pxRect(mx + 2, y + 37, 38, 8, "#48565e")}${pxRect(mx + 5, y + 45, 6, 6, "#8c96a6")}${pxRect(mx + 31, y + 45, 6, 6, "#8c96a6")}`;
  }
  return out;
}

function hdChassisParts(x, y) {
  let wheels = "";
  for (let i = 0; i < 2; i++) {
    const wx = x + 6 + i * 62;
    wheels += `${pxRect(wx + 6, y + 4, 44, 48, "#0d1012")}${pxRect(wx + 10, y + 8, 36, 40, "#1e2428")}${pxRect(wx + 3, y + 12, 4, 6, "#2c353b")}${pxRect(wx + 3, y + 26, 4, 6, "#2c353b")}${pxRect(wx + 3, y + 40, 4, 6, "#2c353b")}${pxRect(wx + 49, y + 12, 4, 6, "#2c353b")}${pxRect(wx + 49, y + 26, 4, 6, "#2c353b")}${pxRect(wx + 49, y + 40, 4, 6, "#2c353b")}${pxRect(wx + 18, y + 16, 20, 24, "#7d5112")}${pxRect(wx + 23, y + 22, 10, 12, "#232b30")}`;
  }
  const fender = `${pxRect(x + 132, y + 8, 64, 14, "#111417")}${pxRect(x + 136, y + 12, 56, 8, "#5c6670")}${pxRect(x + 132, y + 22, 14, 26, "#111417")}${pxRect(x + 136, y + 22, 8, 22, "#48565e")}${pxRect(x + 182, y + 22, 14, 30, "#111417")}${pxRect(x + 185, y + 38, 9, 12, "#7d5112")}`;
  return wheels + fender;
}

function hdMachinesA(ox, hasStopPost = false) {
  let vents = "";
  for (let vy = 56; vy <= 88; vy += 8) vents += pxRect(28, vy, 78, 4, "#111417") + pxRect(30, vy + 1, 74, 2, "#181e21");
  const m1 = hdGroup(ox + 6, 198, `${pxRect(12, 34, 110, 142, "#111417")}${pxRect(18, 40, 98, 130, "#232b30")}${pxRect(18, 40, 98, 8, "#3a474f")}${hdRivets(22, 44, 110, 164, 14)}${vents}${pxRect(0, 10, 36, 9, "#48565e")}${pxRect(0, 19, 9, 28, "#48565e")}${pxRect(26, 100, 38, 28, "#111417")}${pxRect(29, 103, 32, 22, "#9e8c6c")}${pxRect(43, 106, 4, 13, "#591812")}${pxRect(43, 121, 4, 3, "#591812")}${pxRect(74, 100, 32, 32, "#111417")}${pxRect(78, 104, 24, 24, "#591812")}${pxRect(83, 109, 14, 14, "#8f2d22")}${pxRect(86, 112, 6, 6, "#d9534f")}${pxRect(30, 48, 6, 6, "#4ade80")}${pxRect(42, 48, 6, 6, hasStopPost ? "#ef4444" : "#7f1d1d")}${pxRect(24, 144, 24, 18, "#3a2216")}${pxRect(84, 148, 24, 16, "#3a2216")}${pxRect(36, 140, 12, 12, "#9e6718")}${pxRect(40, 152, 8, 20, "#111417")}${pxRect(48, 168, 42, 8, "#111417")}${pxRect(90, 176, 48, 8, "#111417")}${pxRect(28, 174, 24, 18, "#111417")}${pxRect(88, 174, 24, 18, "#111417")}`);
  const m2 = hdGroup(ox + 208, 210, `${pxRect(6, 42, 160, 18, "#111417")}${pxRect(9, 45, 154, 12, "#5e3a1c")}${pxRect(12, 45, 148, 4, "#8f5b2d")}${pxRect(18, 60, 15, 98, "#111417")}${pxRect(21, 60, 9, 94, "#232b30")}${pxRect(86, 60, 68, 92, "#111417")}${pxRect(89, 63, 62, 24, "#283136")}${pxRect(89, 91, 62, 24, "#232b30")}${pxRect(89, 119, 62, 28, "#1e2428")}${hdRivets(93, 66, 147, 143, 18)}${pxRect(110, 72, 20, 6, "#9e6718")}${pxRect(110, 100, 20, 6, "#9e6718")}${pxRect(110, 128, 20, 6, "#9e6718")}${pxRect(33, 115, 53, 12, "#232b30")}${pxRect(28, 14, 40, 28, "#111417")}${pxRect(31, 17, 34, 22, "#323d42")}${pxRect(37, 8, 22, 8, "#48565e")}${pxRect(15, 26, 64, 6, "#8c96a6")}${pxRect(12, 23, 6, 12, "#48565e")}${pxRect(79, 23, 6, 12, "#48565e")}`);
  return m1 + m2;
}

function hdMachinesB(ox) {
  const m3 = hdGroup(ox + 408, 200, `${pxRect(9, 24, 44, 160, "#111417")}${pxRect(15, 30, 32, 148, "#1e2f42")}${pxRect(18, 36, 9, 136, "#2e4866")}${pxRect(53, 36, 44, 148, "#111417")}${pxRect(59, 42, 32, 136, "#591812")}${pxRect(62, 48, 9, 124, "#7a1c15")}${pxRect(3, 80, 98, 12, "#111417")}${pxRect(6, 83, 92, 6, "#48565e")}${hdRivets(10, 85, 92, 85, 16)}${hdGauge(16, 4, "#2d7a47")}${hdGauge(62, 14, "#b83228")}${pxRect(95, 86, 18, 24, "#111417")}${pxRect(98, 92, 12, 12, "#232b30")}`);
  let fins = "";
  for (let fx = 18; fx <= 86; fx += 8) fins += pxRect(fx, 12, 4, 18, "#181e21");
  const m4 = hdGroup(ox + 610, 188, `${pxRect(0, 136, 105, 92, "#111417")}${pxRect(6, 142, 93, 80, "#1e2428")}${hdRivets(10, 146, 94, 216, 14)}${pxRect(12, 185, 24, 18, "#3a2216")}${pxRect(22, 24, 34, 112, "#111417")}${pxRect(28, 30, 22, 100, "#2c353b")}${pxRect(31, 30, 6, 100, "#48565e")}${pxRect(9, 3, 92, 36, "#111417")}${pxRect(15, 9, 80, 24, "#283136")}${fins}${pxRect(74, 39, 15, 30, "#6c7b82")}${pxRect(80, 69, 6, 24, "#9eb0b8")}${hdWheel(48, 52)}${pxRect(15, 104, 74, 15, "#111417")}${pxRect(18, 107, 68, 9, "#48565e")}`);
  const m5 = hdGroup(ox + 812, 198, `${pxRect(0, 0, 130, 104, "#111417")}${pxRect(6, 6, 118, 92, "#181e21")}${hdRivets(10, 10, 118, 92, 18)}${pxRect(18, 18, 9, 56, "#6c7b82")}${pxRect(15, 18, 15, 6, "#8c96a6")}${pxRect(15, 68, 15, 6, "#8c96a6")}${pxRect(43, 18, 9, 62, "#48565e")}${pxRect(40, 18, 15, 6, "#6c7b82")}${pxRect(65, 21, 18, 12, "#323d42")}${pxRect(71, 33, 6, 50, "#5e3a1c")}${pxRect(95, 21, 9, 44, "#7d5112")}${pxRect(89, 58, 21, 9, "#7d5112")}${pxRect(0, 104, 130, 80, "#111417")}${pxRect(6, 110, 118, 22, "#591812")}${pxRect(6, 135, 118, 22, "#4a140f")}${pxRect(6, 160, 118, 18, "#3b100c")}${pxRect(55, 116, 18, 6, "#9e6718")}${pxRect(55, 141, 18, 6, "#9e6718")}${pxRect(92, 163, 18, 12, "#3a2216")}${pxRect(15, 184, 18, 12, "#111417")}${pxRect(95, 184, 18, 12, "#111417")}`);
  return m3 + m4 + m5;
}

function hdCrateMarkup(isFull) {
  let planks = "";
  for (let py = 32; py <= 116; py += 14) planks += pxRect(14, py, 120, 2, "#4a2e18");
  if (!isFull) {
    return hdGroup(135, 292, `
      ${pxRect(0, 132, 148, 18, "#111417")}${pxRect(3, 135, 142, 12, "#3a2210")}${pxRect(12, 141, 24, 6, "#111417")}${pxRect(110, 141, 24, 6, "#111417")}
      ${pxRect(6, 28, 136, 104, "#111417")}${pxRect(12, 34, 124, 92, "#2b1c11")}${pxRect(18, 34, 112, 30, "#120c07")}
      ${pxRect(12, 68, 124, 6, "#181009")}${pxRect(12, 98, 124, 6, "#181009")}${pxRect(12, 34, 16, 92, "#4a301c")}${pxRect(120, 34, 16, 92, "#4a301c")}
      ${pxRect(-9, 9, 136, 9, "#5e3a1c")}${pxRect(-3, 18, 136, 9, "#3a2210")}${hdRivets(18, 40, 126, 120, 108)}
      <text x="74" y="112" text-anchor="middle" font-size="22" font-weight="bold" fill="#7c8b94" font-family="Courier New, monospace">ПУСТО</text>
    `);
  }
  return hdGroup(135, 292, `
    ${pxRect(0, 132, 148, 18, "#111417")}${pxRect(3, 135, 142, 12, "#3a2210")}${pxRect(12, 141, 24, 6, "#111417")}${pxRect(110, 141, 24, 6, "#111417")}
    ${pxRect(6, 15, 136, 117, "#111417")}${pxRect(12, 21, 124, 105, "#6e4526")}${planks}
    ${pxRect(12, 46, 124, 6, "#3a2210")}${pxRect(12, 74, 124, 6, "#3a2210")}${pxRect(12, 102, 124, 6, "#3a2210")}
    ${pxRect(12, 21, 16, 105, "#8f5b2d")}${pxRect(120, 21, 16, 105, "#8f5b2d")}${hdRivets(18, 27, 126, 118, 108)}
    ${pxRect(0, 0, 148, 18, "#111417")}${pxRect(3, 3, 142, 12, "#5e3a1c")}${pxRect(6, 3, 136, 4, "#8f5b2d")}
    ${pxRect(36, 48, 76, 48, "#111417")}${pxRect(40, 52, 68, 40, "#9e8c6c")}${pxRect(44, 56, 60, 12, "#591812")}
    ${pxRect(46, 74, 50, 5, "#232b30")}${pxRect(46, 83, 34, 5, "#232b30")}
    ${pxRect(9, 18, 22, 22, "#232b30")}${pxRect(16, 25, 6, 6, "#8c96a6")}${pxRect(117, 18, 22, 22, "#232b30")}${pxRect(125, 25, 6, 6, "#8c96a6")}${pxRect(68, 18, 12, 12, "#7a1c15")}
  `);
}

function hdRackSvg(postIndex, rackUsed, rackCap) {
  const fns = [hdCabParts, hdPowertrainParts, hdCoolingHoodParts, hdVibroMountsParts, hdChassisParts];
  const drawShelf = fns[postIndex] || hdCabParts;
  const fillRows = rackUsed <= 0 ? 0 : Math.min(3, Math.ceil((rackUsed / Math.max(1, rackCap)) * 3));
  const shelfYs = new Array(162, 88, 14);
  let shelvesHtml = "";
  for (let r = 0; r < fillRows; r++) shelvesHtml += drawShelf(28, shelfYs[r]);
  const labelCol = rackUsed <= 0 ? "#ff8070" : "#d9b25f";
  return hdGroup(0, 280, `
    ${pxRect(0, 0, 258, 240, "#0f1214")}${pxRect(6, 6, 246, 228, "#181e22")}
    ${pxRect(0, 0, 15, 240, "#2c353b")}${pxRect(243, 0, 15, 240, "#2c353b")}${hdRivets(6, 12, 249, 228, 243)}
    ${pxRect(0, 74, 258, 12, "#3c4a52")}${pxRect(0, 148, 258, 12, "#3c4a52")}${pxRect(0, 222, 258, 15, "#3c4a52")}
    ${shelvesHtml}
  `) + `<text x="42" y="370" text-anchor="middle" fill="${labelCol}" font-size="10" font-weight="bold" font-family="Courier New, monospace">Стеллаж: ${rackUsed}/${rackCap}</text>`;
}

function hdPostSignMarkup(px, idx) {
  return `
    <g id="post-sign-${idx}" aria-label="Табличка поста ${idx + 1}">
      <rect x="${px + 152}" y="130" width="42" height="44" rx="2" fill="#14181a" stroke="#48565e" stroke-width="1.5"/>
      <circle id="post-led-${idx}" cx="${px + 188}" cy="136" r="2.5" fill="#b88220"/>
      <text x="${px + 173}" y="148" text-anchor="middle" fill="#d9b25f" font-size="14" font-weight="bold" font-family="Courier New, monospace">${idx + 1}</text>
      <text x="${px + 173}" y="159" text-anchor="middle" fill="#7c8b94" font-size="8" font-weight="bold" font-family="Courier New, monospace">ПОСТ</text>
      <rect x="${px + 157}" y="164" width="32" height="4" fill="#0a0c0e"/>
      <rect id="post-bar-${idx}" x="${px + 157}" y="164" width="0" height="4" fill="#b88220"/>
      <text id="timer-${idx}" x="${px + 173}" y="185" text-anchor="middle" fill="#b88220" font-size="10" font-weight="bold" font-family="Courier New, monospace"></text>
    </g>
  `;
}

function hdDepotMarkup(rx, depotCount, maxTrolleys) {
  let cable = "";
  for (let cy = 224; cy <= 388; cy += 8) cable += pxRect(54, cy, 10, 5, "#111417") + pxRect(56, cy + 1, 6, 3, "#3a474f");
  return hdGroup(rx + 1365, 135, `
    ${pxRect(0, 0, 570, 415, "#111417")}${pxRect(8, 8, 554, 399, "#1b2124")}
    ${hdCorrugatedWall(14, 14, 542, 386, "#1f262b", "#14191c", "#2a3338", 10)}${hdRivets(18, 18, 546, 396, 14)}
    ${pxRect(40, 14, 8, 56, "#111417")}${pxRect(160, 14, 10, 84, "#141917")}${pxRect(430, 14, 8, 64, "#111417")}
    ${pxRect(14, 86, 542, 14, "#111417")}${pxRect(14, 89, 542, 6, "#3a474f")}
    ${pxRect(210, 100, 150, 14, "#111417")}${pxRect(222, 106, 126, 6, "#f5c96b")}
    <polygon points="222,112 348,112 430,390 140,390" fill="url(#lamp-cone)"/>
    ${pxRect(24, 122, 76, 102, "#111417")}${pxRect(30, 128, 64, 90, "#2c353b")}${pxRect(32, 130, 60, 6, "#5c6670")}${hdRivets(34, 134, 88, 212, 14)}
    ${pxRect(38, 140, 16, 16, "#111417")}${pxRect(41, 143, 10, 10, "#2d7a47")}${pxRect(62, 140, 16, 16, "#111417")}${pxRect(65, 143, 10, 10, "#b88220")}
    ${pxRect(38, 164, 48, 42, "#111417")}${pxRect(42, 168, 40, 34, "#181e21")}${pxRect(46, 174, 16, 10, "#8c96a6")}${pxRect(66, 174, 12, 10, "#b83228")}
    ${cable}${pxRect(50, 388, 18, 12, "#111417")}${pxRect(52, 390, 14, 8, "#6c7b82")}
    ${pxRect(114, 254, 86, 136, "#111417")}${pxRect(120, 260, 74, 124, "#232b30")}${pxRect(120, 300, 74, 8, "#48565e")}${pxRect(120, 344, 74, 8, "#48565e")}
    ${pxRect(128, 270, 24, 30, "#111417")}${pxRect(131, 273, 18, 24, "#7d5112")}${pxRect(133, 275, 6, 20, "#b88220")}
    ${pxRect(160, 268, 28, 32, "#111417")}${pxRect(163, 271, 22, 26, "#8f2d22")}${pxRect(165, 273, 7, 22, "#c94a3c")}
    ${pxRect(128, 314, 30, 30, "#111417")}${pxRect(131, 317, 24, 24, "#2d7a47")}${pxRect(164, 318, 24, 26, "#111417")}${pxRect(167, 321, 18, 20, "#5e3a1c")}
    ${pxRect(472, 304, 76, 86, "#111417")}${pxRect(478, 310, 64, 74, "#7d5112")}${pxRect(480, 312, 60, 6, "#b88220")}${hdRivets(482, 316, 534, 378, 14)}
    ${pxRect(442, 330, 30, 38, "#111417")}${pxRect(448, 336, 18, 26, "#48565e")}${pxRect(426, 334, 16, 30, "#111417")}${pxRect(428, 336, 12, 26, "#b83228")}
    ${pxRect(476, 244, 68, 50, "#111417")}${pxRect(480, 248, 60, 42, "#8f2d22")}${pxWord("СТОП", 510, 262, 2, "#f5c96b")}${pxRect(16, 390, 538, 18, "#111417")}${pxRect(16, 386, 538, 4, "#8c96a6")}
  `, 0.325) + `<text x="${rx + 1380}" y="157" fill="#e6be6a" font-size="13" font-weight="bold" font-family="Courier New, monospace">Отстойник: ${depotCount}/${maxTrolleys}</text>`;
}

function hdPaintCan(x, y, col, hi, shadow) {
  return `${pxRect(x, y + 6, 36, 40, "#111417")}${pxRect(x + 3, y + 9, 30, 34, col)}${pxRect(x + 5, y + 11, 7, 30, hi)}${pxRect(x + 24, y + 11, 7, 30, shadow)}${pxRect(x + 4, y, 28, 7, "#111417")}${pxRect(x + 7, y + 2, 22, 4, "#cfd8dc")}${pxRect(x - 2, y + 12, 3, 16, "#8c96a6")}${pxRect(x + 35, y + 12, 3, 16, "#8c96a6")}`;
}

function hdPaintBoothMarkup(rx, isPainting = false) {
  let ducts = "";
  for (let i = 0; i < 3; i++) {
    const dx = 186 + i * 224;
    ducts += `${pxRect(dx, 206, 102, 28, "#111417")}${pxRect(dx + 4, 210, 94, 20, "#3a474f")}${pxRect(dx + 12, 214, 78, 12, "#0d1012")}${pxRect(dx + 16, 218, 16, 4, "#8c96a6")}${pxRect(dx + 44, 218, 16, 4, "#8c96a6")}${pxRect(dx + 70, 218, 16, 4, "#8c96a6")}`;
  }
  const rack = `
    ${pxRect(894, 326, 122, 218, "#111417")}${pxRect(900, 332, 110, 206, "#1e2428")}${pxRect(900, 398, 110, 8, "#48565e")}${pxRect(900, 466, 110, 8, "#48565e")}
    ${hdPaintCan(910, 350, "#2d7a47", "#4ade80", "#164225")}${hdPaintCan(960, 350, "#b88220", "#fde68a", "#6b490c")}
    ${hdPaintCan(910, 418, "#8f2d22", "#f87171", "#4d140e")}${hdPaintCan(960, 418, "#294163", "#60a5fa", "#162438")}
    ${pxRect(910, 484, 86, 48, "#111417")}${pxRect(914, 488, 78, 40, "#48565e")}${pxRect(918, 492, 16, 32, "#8c96a6")}${pxRect(914, 504, 78, 6, "#111417")}
    ${pxRect(946, 468, 12, 18, "#111417")}${pxRect(949, 470, 6, 14, "#cfd8dc")}${pxRect(938, 464, 28, 6, "#b83228")}
  `;
  return `
    <g aria-label="Покрасочная камера">
      ${hdGroup(rx + 1660, 72, `
        ${pxRect(220, 46, 620, 56, "#111417")}${hdCorrugatedWall(228, 52, 604, 44, "#232b30", "#181e21", "#323d42", 10)}${hdRivets(236, 56, 822, 90, 16)}
        ${pxRect(260, 0, 68, 46, "#111417")}${pxRect(264, 4, 60, 42, "#2c353b")}${pxRect(250, 0, 88, 9, "#48565e")}
        ${pxRect(720, 0, 68, 46, "#111417")}${pxRect(724, 4, 60, 42, "#2c353b")}${pxRect(710, 0, 88, 9, "#48565e")}
        ${pxRect(0, 102, 1046, 470, "#111417")}${hdCorrugatedWall(12, 114, 1022, 446, "#262f34", "#1b2226", "#333e45", 10)}${hdRivets(20, 122, 1020, 550, 14)}
        ${pxRect(154, 198, 712, 362, "#0d1012")}${hdCorrugatedWall(164, 208, 692, 342, isPainting ? "#241c18" : "#14191c", "#111417", "#232b30", 12)}
        ${ducts}
        ${pxRect(168, 256, 20, 132, "#111417")}${pxRect(172, 262, 12, 120, isPainting ? "#f5c96b" : "#3c4a52")}
        ${pxRect(832, 256, 20, 132, "#111417")}${pxRect(836, 262, 12, 120, isPainting ? "#f5c96b" : "#3c4a52")}
        <g id="paint-chamber-cones" visibility="${isPainting ? "visible" : "hidden"}"><polygon points="184,268 380,232 380,535 184,382" fill="url(#lamp-cone)"/><polygon points="832,268 636,232 636,535 832,382" fill="url(#lamp-cone)"/></g>
        ${rack}${hdGauge(918, 212, isPainting ? "#b83228" : "#2d7a47")}${hdGauge(962, 212, "#2d7a47")}
        ${pxRect(914, 248, 82, 54, "#111417")}${pxRect(920, 254, 70, 42, "#6e1912")}${pxWord("СУШКА", 955, 268, 2, "#f5c96b")}
      `, 0.325)}
      <rect x="${rx + 1660}" y="138" width="18" height="120" fill="#181e21"/>
      <g id="paint-gate"><rect x="${rx + 1678}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/></g>
      <g id="paint-exit-gate"><rect x="${rx + 1980}" y="138" width="20" height="120" fill="#2a3438" stroke="#14181a" stroke-width="2"/></g>
    </g>
  `;
}

function hdExitAirlockMarkup(rx) {
  let slats = "";
  for (let sy = 192; sy <= 520; sy += 24) {
    slats += `${pxRect(78, sy, 114, 18, "#111417")}${pxRect(81, sy + 2, 108, 12, "#3a474f")}${pxRect(81, sy + 2, 108, 3, "#6c7b82")}`;
  }
  return `
    <g aria-label="Выездной шлюз">
      ${hdGroup(rx + 2210, 78, `
        ${pxRect(0, 34, 892, 28, "#111417")}${pxRect(6, 38, 880, 20, "#3a474f")}${pxRect(6, 38, 880, 5, "#6c7b82")}
        ${pxRect(350, 0, 180, 34, "#111417")}${pxRect(354, 4, 172, 30, "#232b30")}${pxRect(336, 0, 208, 10, "#48565e")}
        ${pxRect(0, 62, 892, 112, "#111417")}${hdCorrugatedWall(12, 74, 868, 100, "#22292e", "#161b1f", "#2f383f", 10)}
        ${pxRect(0, 174, 68, 380, "#111417")}${hdCorrugatedWall(12, 174, 40, 380, "#22292e", "#161b1f", "#2f383f", 10)}
        <g id="final-exit-gate">${slats}</g>
        ${pxRect(48, 170, 20, 384, "#111417")}${pxRect(52, 174, 12, 376, "#7d5112")}${pxRect(52, 174, 4, 376, "#b88220")}
        ${pxRect(202, 170, 20, 384, "#111417")}${pxRect(206, 174, 12, 376, "#7d5112")}${pxRect(206, 174, 4, 376, "#b88220")}
        ${pxRect(222, 174, 444, 380, "#0d1012")}${hdCorrugatedWall(246, 188, 406, 352, "#161c20", "#0f1316", "#1f272c", 12)}
        ${pxRect(268, 214, 176, 114, "#090c0e")}${pxRect(276, 222, 160, 98, "#1b2429")}${pxRect(280, 226, 48, 28, "#26333a")}
        ${pxRect(404, 464, 22, 90, "#111417")}${pxRect(408, 468, 14, 82, "#3a474f")}${pxRect(410, 480, 10, 12, "#ef4444")}
        ${pxRect(666, 174, 226, 380, "#111417")}${hdCorrugatedWall(692, 184, 188, 360, "#232b30", "#181e21", "#323d42", 10)}${hdRivets(700, 192, 778, 532, 14)}
        ${pxRect(204, 86, 484, 52, "#111417")}${pxRect(210, 92, 472, 40, "#181e21")}${hdRivets(214, 96, 674, 126, 24)}
        ${hdGroup(446, 104, pxWord("ВЫЕЗДНОЙ ШЛЮЗ", 0, 0, 2, "#f5c96b"), 0.72)}
        ${pxRect(812, 114, 58, 118, "#111417")}${pxRect(818, 120, 46, 106, "#232b30")}
        ${pxRect(824, 128, 34, 34, "#111417")}<rect id="exit-light-red" x="828" y="132" width="26" height="26" fill="#ef4444"/>
        ${pxRect(824, 178, 34, 34, "#111417")}<rect id="exit-light-green" x="828" y="182" width="26" height="26" fill="#181e21"/>
        ${pxRect(18, 524, 42, 30, "#111417")}${pxRect(22, 528, 34, 22, "#b88220")}${pxRect(832, 524, 42, 30, "#111417")}${pxRect(836, 528, 34, 22, "#b88220")}
      `, 0.325)}
    </g>
  `;
}




function dustAndMistLayerMarkup(rx) {
  const beams = [516, 716, 916, 1116, 1316, rx + 1390];
  let html = '<g id="dust-layer" pointer-events="none">';
  beams.forEach((bx, bi) => {
    for (let k = 0; k < 5; k++) html += `<rect class="dust-mote" data-bx="${bx}" data-seed="${bi * 5 + k}" x="${bx}" y="120" width="1.5" height="1.5" fill="${k % 2 === 0 ? "#e6be6a" : "#9e8c6c"}"/>`;
  });
  html += '<g id="paint-fx-group" visibility="hidden">';
  for (let i = 0; i < 3; i++) html += `<rect class="fan-rotor" data-idx="${i}" x="${rx + 1730 + i * 73}" y="143" width="22" height="2.5" fill="#cfd8dc"/>`;
  for (let m = 0; m < 48; m++) {
    const col = m % 3 === 0 ? "#fde68a" : (m % 2 === 0 ? "#f59e0b" : "#d97706");
    html += `<circle class="paint-mist" data-seed="${m}" cx="${rx + 1810}" cy="195" r="${5 + (m % 5) * 3}" fill="${col}" opacity="0.06"/>`;
  }
  for (let p = 0; p < 8; p++) html += `<circle class="exhaust-puff" data-seed="${p}" cx="${rx + (p % 2 === 0 ? 1756 : 1905)}" cy="70" r="${3.5 + (p % 3) * 1.5}" fill="#9eb0b8" opacity="0.22"/>`;
  html += '</g><g id="exit-air-group" visibility="hidden">';
  for (let w = 0; w < 8; w++) html += `<rect class="air-curtain" data-seed="${w}" x="${rx + 2236}" y="135" width="28" height="2" fill="#6ba3b8" opacity="0.34"/>`;
  return html + "</g></g>";
}
