/* ================= 1. СОХРАНЕНИЕ ПРОГРЕССА ЗАВОДА (LOCALSTORAGE) ================= */
const SAVE_STORAGE_KEY = "chlmz_tractor_factory_save_v3";

function serializeTimestamps(obj, now) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(item => serializeTimestamps(item, now));

  const copy = {};
  const timeKeys = [
    "startedAt", "endsAt", "phaseStartedAt", "pauseUpdatedAt",
    "pauseUntil", "nextExcursionAt", "nextServiceAt",
    "nextEventAt", "discountEndsAt", "expiresAt", "lastRefreshAt"
  ];

  for (const [k, v] of Object.entries(obj)) {
    if (timeKeys.includes(k) && typeof v === "number" && v > 0) {
      copy[`_rel_${k}`] = v - now;
      copy[k] = 0;
    } else if (v && typeof v === "object") {
      copy[k] = serializeTimestamps(v, now);
    } else {
      copy[k] = v;
    }
  }
  return copy;
}

function restoreTimestamps(obj, now) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) {
    obj.forEach(item => restoreTimestamps(item, now));
    return obj;
  }

  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith("_rel_") && typeof v === "number") {
      const realKey = k.slice(5);
      obj[realKey] = now + v;
      delete obj[k];
    } else if (v && typeof v === "object") {
      restoreTimestamps(v, now);
    }
  }
  return obj;
}

function saveGame() {
  try {
    const now = performance.now();
    const payload = {
      version: 3,
      savedAtWall: Date.now(),
      money,
      activeWorkshopId,
      nextTractorId,
      soundEnabled: Boolean(soundEnabled),
      musicEnabled: typeof musicEnabled === "boolean" ? musicEnabled : true,
      playerProfile: { ...playerProfile },
      stats: { ...stats },
      achievementsState: { ...achievementsState },
      retentionState: retentionState ? JSON.parse(JSON.stringify(retentionState)) : null,
      lines: serializeTimestamps(lines, now),
      retrofitShop: serializeTimestamps(retrofitShop, now),
      warehouseTractors: JSON.parse(JSON.stringify(warehouseTractors)),
      warehouseParts: { ...warehouseParts },
      warehouseAttachments: { ...warehouseAttachments },
      contractsState: serializeTimestamps(contractsState, now),
      activeDelivery: serializeTimestamps(activeDelivery, now),
      truckState: serializeTimestamps(truckState, now),
      forkliftState: { ...forkliftState },
      manualTransferQueue: Array.isArray(manualTransferQueue) ? [...manualTransferQueue] : [],
      incomeState: serializeTimestamps(incomeState, now),
      tutorialState: { ...tutorialState },
      factoryEventState: serializeTimestamps(factoryEventState, now)
    };

    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {}
}
/* ================= 2. ЗАГРУЗКА СОХРАНЕНИЯ И РАСЧЁТ ОФЛАЙН-ВЫРАБОТКИ ================= */
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return false;

    const now = performance.now();

    if (typeof data.money === "number") money = data.money;
    if (typeof data.activeWorkshopId === "string") activeWorkshopId = data.activeWorkshopId;
    if (typeof data.nextTractorId === "number") nextTractorId = data.nextTractorId;
    if (typeof data.soundEnabled === "boolean") soundEnabled = data.soundEnabled;
    if (typeof data.musicEnabled === "boolean") {
      musicEnabled = data.musicEnabled;
      window.musicEnabled = musicEnabled;
    }

    if (data.playerProfile) {
      playerProfile = { ...playerProfile, ...data.playerProfile };
    }
    if (data.stats) {
      stats = { ...stats, ...data.stats };
    }
    if (data.achievementsState) {
      achievementsState = { ...data.achievementsState };
    }
    if (data.retentionState) {
      retentionState = { ...retentionState, ...data.retentionState };
      window.retentionState = retentionState;
    }

    if (data.lines) {
      const restoredLines = restoreTimestamps(data.lines, now);
      WORKSHOPS_CONFIG.forEach(ws => {
        if (restoredLines[ws.id]) {
          lines[ws.id] = { ...lines[ws.id], ...restoredLines[ws.id] };
        }
      });
    }

    if (data.retrofitShop) {
      retrofitShop = { ...retrofitShop, ...restoreTimestamps(data.retrofitShop, now) };
    }
    if (Array.isArray(data.warehouseTractors)) warehouseTractors = data.warehouseTractors;
    if (data.warehouseParts) warehouseParts = { ...warehouseParts, ...data.warehouseParts };
    if (data.warehouseAttachments) warehouseAttachments = { ...warehouseAttachments, ...data.warehouseAttachments };

    if (data.contractsState) {
      contractsState = { ...contractsState, ...restoreTimestamps(data.contractsState, now) };
    }
    activeDelivery = data.activeDelivery ? restoreTimestamps(data.activeDelivery, now) : null;
    if (data.truckState) {
      truckState = { ...truckState, ...restoreTimestamps(data.truckState, now) };
    }
    if (data.forkliftState) {
      forkliftState = { ...forkliftState, ...data.forkliftState };
    }
    if (Array.isArray(data.manualTransferQueue)) {
      manualTransferQueue = data.manualTransferQueue;
    }
    if (data.incomeState) {
      incomeState = { ...incomeState, ...restoreTimestamps(data.incomeState, now) };
    }
    if (data.tutorialState) {
      tutorialState = { ...tutorialState, ...data.tutorialState };
    }
    if (data.factoryEventState) {
      factoryEventState = { ...factoryEventState, ...restoreTimestamps(data.factoryEventState, now) };
    }

    if (!lines[activeWorkshopId]?.unlocked && activeWorkshopId !== "retrofit") {
      activeWorkshopId = "line-1";
    }
    if (activeWorkshopId === "retrofit" && !retrofitShop?.unlocked) {
      activeWorkshopId = "line-1";
    }

    if (typeof ensureRetentionInitialized === "function") {
      ensureRetentionInitialized();
    }
    if (typeof data.savedAtWall === "number" && typeof calculateOfflineEarnings === "function") {
      calculateOfflineEarnings(data.savedAtWall);
    }

    return true;
  } catch {
    return false;
  }
}
