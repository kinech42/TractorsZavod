/* ================= 1. КРОССПЛАТФОРМЕННЫЙ WEB AUDIO API (ЗВУКИ И ФОНОВАЯ МЕЛОДИЯ) ================= */
var audioCtx = window.audioCtx || null;
var audioUnlocked = window.audioUnlocked || false;
var musicEnabled = typeof window.musicEnabled === "boolean" ? window.musicEnabled : true;
var bgmTimer = window.bgmTimer || null;
var bgmStep = window.bgmStep || 0;

function getAudioContext() {
  if (!audioUnlocked) return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
        window.audioCtx = audioCtx;
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

// Спокойная аутентичная советская индустриальная мелодия (в стиле заводской кинохроники)
const FACTORY_BGM_NOTES = [
  146.83, 174.61, 220.00, 174.61, 196.00, 220.00, 261.63, 220.00,
  146.83, 174.61, 220.00, 246.94, 220.00, 196.00, 174.61, 164.81,
  130.81, 164.81, 196.00, 220.00, 196.00, 174.61, 164.81, 146.83,
  110.00, 146.83, 174.61, 196.00, 174.61, 164.81, 146.83, 146.83
];

function startFactoryMusicLoop() {
  if (bgmTimer) return;
  bgmTimer = setInterval(() => {
    if (!musicEnabled || !audioUnlocked || document.hidden) return;
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== "running") return;

    try {
      const now = ctx.currentTime;
      const freq = FACTORY_BGM_NOTES[bgmStep % FACTORY_BGM_NOTES.length];
      const isBassBeat = bgmStep % 4 === 0;
      bgmStep += 1;

      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);

      if (isBassBeat) {
        const bass = ctx.createOscillator();
        const bGain = ctx.createGain();
        bass.type = "sine";
        bass.frequency.setValueAtTime(freq / 2, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.linearRampToValueAtTime(0.032, now + 0.03);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        bass.connect(bGain);
        bGain.connect(ctx.destination);
        bass.start(now);
        bass.stop(now + 0.44);
      }
    } catch {}
  }, 540);
  window.bgmTimer = bgmTimer;
}
function unlockMobileAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  window.audioUnlocked = true;
  const ctx = getAudioContext();
  if (ctx) {
    try {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {}
  }
  startFactoryMusicLoop();
}

["touchstart", "pointerdown", "click", "keydown"].forEach(evt => {
  document.addEventListener(evt, unlockMobileAudio, { passive: true });
});

/* ================= 2. СИНТЕЗАТОР ЗВУКОВ ЗАВОДА ЧЛМЗ ================= */
function playFactorySound(type) {
  if (typeof soundEnabled !== "undefined" && !soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;

    // Дизельный рокот работающего трактора
    if (type === "tractor_engine") {
      for (let i = 0; i < 10; i++) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(i < 2 ? 42 + i * 6 : 54 + (i % 2) * 4, now + i * 0.11);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(190, now + i * 0.11);
        const peak = i < 2 ? 0.08 : Math.max(0.015, 0.095 - i * 0.008);
        gain.gain.setValueAtTime(0.001, now + i * 0.11);
        gain.gain.linearRampToValueAtTime(peak, now + i * 0.11 + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.1);
        osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.11); osc.stop(now + i * 0.11 + 0.11);
      }
      return;
    }

    // Треск электросварки при сборке на постах
    if (type === "weld") {
      for (let i = 0; i < 6; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(620 + ((i * 190) % 480), now + i * 0.045);
        gain.gain.setValueAtTime(0.032, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.035);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.045); osc.stop(now + i * 0.045 + 0.04);
      }
      return;
    }

    // Электромотор мостовой кран-балки
    if (type === "crane") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.linearRampToValueAtTime(132, now + 0.35);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.4);
      return;
    }

    // Стук колёс рельсовой тележки по стыкам
    if (type === "trolley") {
      [0, 0.14].forEach(offset => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(92, now + offset);
        gain.gain.setValueAtTime(0.065, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + offset); osc.stop(now + offset + 0.1);
      });
      return;
    }

    // Короткий сигнал и ход автопогрузчика
    if (type === "forklift") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.15);
      return;
    }
    // Звук монет / кассы
    if (type === "coin") {
      [987.77, 1318.51].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.11, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + idx * 0.08); osc.stop(now + idx * 0.08 + 0.26);
      });
      return;
    }

    // Пневмогайковёрт
    if (type === "wrench") {
      for (let i = 0; i < 4; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160 + i * 25, now + i * 0.055);
        gain.gain.setValueAtTime(0.075, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.045);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.055); osc.stop(now + i * 0.055 + 0.05);
      }
      return;
    }

    // Найм персонала
    if (type === "hire") {
      [440, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.09, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.22);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + idx * 0.07); osc.stop(now + idx * 0.07 + 0.23);
      });
      return;
    }

    // Улучшение оборудования и разряда
    if (type === "upgrade") {
      [392.0, 523.25, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.075);
        gain.gain.setValueAtTime(0.1, now + idx * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.24);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + idx * 0.075); osc.stop(now + idx * 0.075 + 0.25);
      });
      return;
    }

    // Дизельный гудок фуры
    if (type === "horn") {
      [130.81, 164.81].forEach(freq => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.065, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.44);
      });
      return;
    }

    // Сигнал ОТК
    if (type === "alert") {
      [440, 349.23].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.075, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.13);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + idx * 0.14); osc.stop(now + idx * 0.14 + 0.14);
      });
      return;
    }

    // Повышение уровня завода
    if (type === "levelup") {
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.1, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + idx * 0.09); osc.stop(now + idx * 0.09 + 0.3);
      });
    }
  } catch {}
}

function toggleFactorySound() {
  soundEnabled = !soundEnabled;
  if (soundEnabled) {
    unlockMobileAudio();
    playFactorySound("coin");
  }
  if (typeof saveGame === "function") saveGame();
  if (typeof render === "function") render();
}

function toggleFactoryMusic() {
  musicEnabled = !musicEnabled;
  window.musicEnabled = musicEnabled;
  if (musicEnabled) {
    unlockMobileAudio();
    startFactoryMusicLoop();
  }
  if (typeof saveGame === "function") saveGame();
  if (typeof render === "function") render();
}
