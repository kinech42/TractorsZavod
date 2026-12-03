/* ================= 1. КРОССПЛАТФОРМЕННЫЙ WEB AUDIO API (БЕЗ ПРЕДУПРЕЖДЕНИЙ В КОНСОЛИ) ================= */
var audioCtx = window.audioCtx || null;
var audioUnlocked = window.audioUnlocked || false;

function getAudioContext() {
  if (typeof soundEnabled !== "undefined" && !soundEnabled) return null;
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

// Разблокировка звука строго при первом жесте пользователя (клик, касание или клавиша)
function unlockMobileAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  window.audioUnlocked = true;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {}
}

["touchstart", "pointerdown", "click", "keydown"].forEach(evt => {
  document.addEventListener(evt, unlockMobileAudio, { passive: true });
});

/* ================= 2. СИНТЕЗАТОР ЗВУКОВ ЗАВОДА ЧЛМЗ ================= */
function playFactorySound(type) {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;

  try {
    const now = ctx.currentTime;

    // Звук монет / кассы (продажа трактора, сдача контракта, доход экскурсии и сервиса)
    if (type === "coin") {
      [987.77, 1318.51].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0.12, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.26);
      });
      return;
    }

    // Пневмогайковёрт / запуск сборочной операции
    if (type === "wrench") {
      for (let i = 0; i < 4; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(160 + i * 25, now + i * 0.055);
        gain.gain.setValueAtTime(0.09, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.045);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.05);
      }
      return;
    }
    // Найм персонала и принятие заказа на бирже
    if (type === "hire") {
      [440, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.1, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.23);
      });
      return;
    }

    // Улучшение оборудования, разряда, ТО и открытие новых цехов
    if (type === "upgrade") {
      [392.0, 523.25, 659.25].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.075);
        gain.gain.setValueAtTime(0.11, now + idx * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.075);
        osc.stop(now + idx * 0.075 + 0.25);
      });
      return;
    }

    // Дизельный гудок фуры снабжения при въезде в шлюз
    if (type === "horn") {
      [130.81, 164.81].forEach(freq => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.44);
      });
      return;
    }

    // Сигнал ОТК при обнаружении брака
    if (type === "alert") {
      [440, 349.23].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.08, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.13);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.14);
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
        gain.gain.setValueAtTime(0.11, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.3);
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
