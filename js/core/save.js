/* ================= 1. СБОРКА СНИМКА СОХРАНЕНИЯ И МИГРАЦИЯ БРЕНДА ================= */
const SAVE_KEY = "tractor_factory_save_v1";
const SAVE_BACKUP_KEY = "tractor_factory_save_v1_backup";
let isGameStateReady = false;

const LEGACY_MODEL_MAP = {
  "chlmz-310": "svtz-310",
  "chlmz-310.1": "svtz-310.1",
  "chlmz-320": "svtz-320",
  "chlmz-410g": "svtz-410g",
  "chlmz-500": "svtz-500"
};

function mapLegacyModelId(id) {
  return LEGACY_MODEL_MAP[id] || id;
}

function migrateLegacyBrandData(data) {
  if (!data || typeof data !== "object") return data;
  if (data.playerProfile && typeof data.playerProfile.nickname === "string") {
    if (data.playerProfile.nickname.trim() === "Директор ЧТМЗ") {
      data.playerProfile.nickname = "Директор СВТЗ";
    }
  }
  if (Array.isArray(data.warehouseTractors)) {
    data.warehouseTractors.forEach(tr => {
      if (tr && tr.modelId) tr.modelId = mapLegacyModelId(tr.modelId);
    });
  }
  if (data.contractsState) {
    ["active", "available"].forEach(listKey => {
      if (!Array.isArray(data.contractsState[listKey])) return;
      data.contractsState[listKey].forEach(c => {
        if (!c) return;
        if (c.modelId) c.modelId = mapLegacyModelId(c.modelId);
        if (Array.isArray(c.items)) {
          c.items.forEach(it => { if (it && it.modelId) it.modelId = mapLegacyModelId(it.modelId); });
        }
      });
    });
  }
  if (data.retrofitShop && Array.isArray(data.retrofitShop.bays)) {
    data.retrofitShop.bays.forEach(b => {
      if (b?.tractor?.modelId) b.tractor.modelId = mapLegacyModelId(b.tractor.modelId);
    });
  }
  if (data.lines && typeof data.lines === "object") {
    for (const sl of Object.values(data.lines)) {
      if (!sl) continue;
      if (sl.modelId) sl.modelId = mapLegacyModelId(sl.modelId);
      if (Array.isArray(sl.activeTractors)) {
        sl.activeTractors.forEach(tr => { if (tr && tr.modelId) tr.modelId = mapLegacyModelId(tr.modelId); });
      }
    }
  }
  return data;
}

function newGame() {
  initDefaultState();
  if (typeof ensureWeeklyBaseline === "function") ensureWeeklyBaseline();
  if (typeof ensureRetentionInitialized === "function") ensureRetentionInitialized();
  if (typeof refreshAvailableContracts === "function") refreshAvailableContracts(true);
  if (factoryEventState) {
    factoryEventState.nextEventAt = performance.now() + FACTORY_EVENTS_CONFIG.minIntervalMs;
  }
  isGameStateReady = true;
}
function buildSavePayload() {
  const now = performance.now();
  const saveLines = {};

  for (const [lineId, line] of Object.entries(lines)) {
    saveLines[lineId] = {
      id: line.id, modelId: line.modelId, unlocked: Boolean(line.unlocked),
      cabinsReady: line.cabinsReady, inventory: line.inventory, postContainers: line.postContainers,
      trolleys: line.trolleys.map(t => ({
        id: t.id, state: t.state, rem: t.endsAt > now ? t.endsAt - now : 0, dur: t.endsAt > t.startedAt ? t.endsAt - t.startedAt : 0
      })),
      post0: {
        state: line.post0.state, rem: line.post0.endsAt > now ? line.post0.endsAt - now : 0,
        dur: line.post0.endsAt > line.post0.startedAt ? line.post0.endsAt - line.post0.startedAt : 0,
        fetchDuration: line.post0.fetchDuration || BASE_FETCH_DURATION
      },
      workers: line.workers, masterState: line.masterState, foremanState: line.foremanState, equipment: line.equipment,
      activeTractors: line.activeTractors.map(tr => ({
        id: tr.id, modelId: tr.modelId, stage: tr.stage, status: tr.status, trolleyId: tr.trolleyId,
        rem: tr.endsAt > now ? tr.endsAt - now : 0, dur: tr.endsAt > tr.startedAt ? tr.endsAt - tr.startedAt : 0,
        transportDuration: tr.transportDuration || 0, cabinTransferDuration: tr.cabinTransferDuration || 0,
        trolleyReturnStarted: Boolean(tr.trolleyReturnStarted), isPainted: Boolean(tr.isPainted), hadDefects: Boolean(tr.hadDefects),
        inspection: tr.inspection ? {
          phase: tr.inspection.phase, defects: tr.inspection.defects || [], index: tr.inspection.index || 0,
          workerPost: tr.inspection.workerPost, elapsedInPhase: Math.max(0, now - (tr.inspection.phaseStartedAt || now))
        } : null
      }))
    };
  }

  return {
    savedAtWallClock: Date.now(), soundEnabled: typeof soundEnabled === "boolean" ? soundEnabled : true,
    musicEnabled: typeof musicEnabled === "boolean" ? musicEnabled : true, activeWorkshopId, money,
    chervontsy: Number.isFinite(chervontsy) ? chervontsy : 10, vipUpgrades,
    activeBoostersRem: {
      rushShift: activeBoosters?.rushShiftEndsAt > now ? activeBoosters.rushShiftEndsAt - now : 0,
      profitBoost: activeBoosters?.profitBoostEndsAt > now ? activeBoosters.profitBoostEndsAt - now : 0,
      xpBoost: activeBoosters?.xpBoostEndsAt > now ? activeBoosters.xpBoostEndsAt - now : 0
    },
    dailyAdLimits, nextTractorId, playerProfile, stats, rndUpgrades, dailyXpState, achievementsState,
    contractsState: {
      active: (contractsState?.active || []).map(c => ({ ...c, remMs: c.expiresAt > now ? c.expiresAt - now : 0 })),
      available: (contractsState?.available || []).map(c => ({ ...c, remMs: c.expiresAt > now ? c.expiresAt - now : 0 }))
    },
    incomeState: { excursionLevel: incomeState.excursionLevel || 0, serviceLevel: incomeState.serviceLevel || 0 },
    factoryEventState: { discountRemMs: factoryEventState?.discountEndsAt > now ? factoryEventState.discountEndsAt - now : 0 },
    tutorialState, retentionState, warehouseTractors, warehouseParts, warehouseAttachments,
    activeDelivery: activeDelivery ? { remMs: activeDelivery.endsAt > now ? activeDelivery.endsAt - now : 0, totalItems: activeDelivery.totalItems || 0, cargo: activeDelivery.cargo || [] } : null,
    truckState: { phase: truckState?.phase || "absent", x: truckState?.x ?? -240, cargo: truckState?.cargo || [] },
    forkliftCarrying: forkliftState?.carrying || null,
    manualTransferQueue: typeof manualTransferQueue !== "undefined" ? manualTransferQueue : [],
    retrofitShop: {
      unlocked: Boolean(retrofitShop.unlocked), rackLevel: retrofitShop.rackLevel || 1, inventory: retrofitShop.inventory || {},
      bays: retrofitShop.bays.map(b => ({
        id: b.id, unlocked: Boolean(b.unlocked), status: b.status, tractor: b.tractor || null,
        frontAttachment: b.frontAttachment || b.selectedFront || null, rearAttachment: b.rearAttachment || b.selectedRear || null,
        selectedFront: b.selectedFront || b.frontAttachment || null, selectedRear: b.selectedRear || b.rearAttachment || null,
        rem: b.endsAt > now ? b.endsAt - now : 0, dur: b.endsAt > b.startedAt ? b.endsAt - b.startedAt : 0, worker: b.worker
      }))
    },
    lines: saveLines
  };
}
/* ================= 2. СОХРАНЕНИЕ И ЗАГРУЗКА СНИМКА ПРОГРЕССА ================= */
function saveGame(forceCloud = false) {
  if (!isGameStateReady) return;
  try {
    const payload = buildSavePayload();
    const serialized = JSON.stringify(payload);
    const prevRaw = localStorage.getItem(SAVE_KEY);
    if (prevRaw && prevRaw.length > 100) localStorage.setItem(SAVE_BACKUP_KEY, prevRaw);
    localStorage.setItem(SAVE_KEY, serialized);

    if (typeof syncLeaderboardScore === "function") syncLeaderboardScore(false);
    if (typeof pushSaveToCloud === "function") pushSaveToCloud(false);
    if (typeof saveToPlatformNativeCloud === "function") saveToPlatformNativeCloud(serialized, forceCloud);
  } catch (err) {
    console.warn("Не удалось сохранить игру:", err);
  }
}


function shouldShowVersionUpdateModal() {
  if (typeof GAME_VERSION === "undefined" || !playerProfile || !playerProfile.profileCreated) return false;
  return playerProfile.lastSeenVersion !== GAME_VERSION;
}

function markVersionUpdateSeen() {
  if (typeof GAME_VERSION !== "undefined" && playerProfile) {
    playerProfile.lastSeenVersion = GAME_VERSION;
    saveGame();
  }
}

function applySavePayload(rawData) {
  const sanitized = typeof sanitizeIncomingSavePayload === "function" ? sanitizeIncomingSavePayload(rawData) : rawData;
  const data = migrateLegacyBrandData(sanitized);
  if (!data || typeof data !== "object") return false;
  const now = performance.now();

  if (typeof data.soundEnabled === "boolean") soundEnabled = data.soundEnabled;
  if (typeof data.musicEnabled === "boolean") { musicEnabled = data.musicEnabled; window.musicEnabled = musicEnabled; }
  money = Number.isFinite(data.money) ? data.money : 3000;
  chervontsy = Number.isFinite(data.chervontsy) ? data.chervontsy : 10;
  nextTractorId = Number.isFinite(data.nextTractorId) ? data.nextTractorId : 1;

  if (data.vipUpgrades && typeof vipUpgrades !== "undefined") vipUpgrades = { ...vipUpgrades, ...data.vipUpgrades };
  if (data.activeBoostersRem && typeof activeBoosters !== "undefined") {
    activeBoosters.rushShiftEndsAt = Number(data.activeBoostersRem.rushShift || 0) > 0 ? now + Number(data.activeBoostersRem.rushShift) : 0;
    activeBoosters.profitBoostEndsAt = Number(data.activeBoostersRem.profitBoost || 0) > 0 ? now + Number(data.activeBoostersRem.profitBoost) : 0;
    activeBoosters.xpBoostEndsAt = Number(data.activeBoostersRem.xpBoost || 0) > 0 ? now + Number(data.activeBoostersRem.xpBoost) : 0;
  }
  if (data.dailyAdLimits && typeof dailyAdLimits !== "undefined") dailyAdLimits = { ...dailyAdLimits, ...data.dailyAdLimits };
  if (data.playerProfile) {
    playerProfile = { ...playerProfile, ...data.playerProfile };
    if (typeof getXpRequiredForLevel === "function") playerProfile.nextLevelXp = getXpRequiredForLevel(playerProfile.level || 1);
  }
  if (data.stats) stats = { ...stats, ...data.stats };
  if (data.rndUpgrades && typeof rndUpgrades !== "undefined") rndUpgrades = { ...rndUpgrades, ...data.rndUpgrades };
  if (data.dailyXpState && typeof dailyXpState !== "undefined") dailyXpState = { ...dailyXpState, ...data.dailyXpState };
  if (data.achievementsState) achievementsState = { ...achievementsState, ...data.achievementsState };
  if (data.contractsState) {
    const restoreContract = (c) => {
      if (!c) return null;
      const { remMs, ...rest } = c;
      const expiresAt = typeof remMs === "number" ? (remMs > 0 ? now + remMs : (c.type === "state" ? now : 0)) : (c.expiresAt > 0 ? now + 180000 : 0);
      const items = Array.isArray(rest.items) && rest.items.length > 0 ? rest.items : [{ modelId: rest.modelId, qty: rest.qty || 1, delivered: rest.delivered || 0, reqFront: rest.reqFront || null, reqRear: rest.reqRear || null }];
      return { ...rest, items, expiresAt };
    };
    contractsState = {
      active: Array.isArray(data.contractsState.active) ? data.contractsState.active.map(restoreContract).filter(Boolean) : [],
      available: Array.isArray(data.contractsState.available) ? data.contractsState.available.map(restoreContract).filter(Boolean) : [],
      lastRefreshAt: now
    };
  }
  if (data.incomeState) { incomeState.excursionLevel = data.incomeState.excursionLevel || 0; incomeState.serviceLevel = data.incomeState.serviceLevel || 0; }
  if (data.factoryEventState && factoryEventState) factoryEventState.discountEndsAt = Number(data.factoryEventState.discountRemMs || 0) > 0 ? now + Number(data.factoryEventState.discountRemMs) : 0;
  if (data.tutorialState) tutorialState = { ...tutorialState, ...data.tutorialState };
  if (data.retentionState && typeof retentionState !== "undefined") retentionState = { ...retentionState, ...data.retentionState };
  if (Array.isArray(data.warehouseTractors)) warehouseTractors = data.warehouseTractors;
  if (data.warehouseParts) warehouseParts = { ...warehouseParts, ...data.warehouseParts };
  if (data.warehouseAttachments) warehouseAttachments = { ...warehouseAttachments, ...data.warehouseAttachments };

  if (data.activeDelivery && data.activeDelivery.remMs > 0) activeDelivery = { startedAt: now, endsAt: now + data.activeDelivery.remMs, totalItems: data.activeDelivery.totalItems || 0, cargo: data.activeDelivery.cargo || [] };
  if (data.truckState && typeof truckState !== "undefined") truckState = { phase: data.truckState.phase || "absent", x: Number.isFinite(data.truckState.x) ? data.truckState.x : -240, cargo: data.truckState.cargo || [] };
  if (data.forkliftCarrying && data.forkliftCarrying.parts) {
    for (const [id, qty] of Object.entries(data.forkliftCarrying.parts)) {
      if (data.forkliftCarrying.lineId === "retrofit") warehouseAttachments[id] = (warehouseAttachments[id] || 0) + (qty || 0);
      else warehouseParts[id] = (warehouseParts[id] || 0) + (qty || 0);
    }
  }
  if (Array.isArray(data.manualTransferQueue) && typeof manualTransferQueue !== "undefined") manualTransferQueue = data.manualTransferQueue;

  if (data.retrofitShop && retrofitShop) {
    retrofitShop.unlocked = Boolean(data.retrofitShop.unlocked); retrofitShop.rackLevel = data.retrofitShop.rackLevel || 1;
    retrofitShop.inventory = { ...retrofitShop.inventory, ...(data.retrofitShop.inventory || {}) };
    if (Array.isArray(data.retrofitShop.bays)) {
      data.retrofitShop.bays.forEach((sb, idx) => {
        const bay = retrofitShop.bays[idx];
        if (!bay) return;
        bay.unlocked = Boolean(sb.unlocked); bay.status = sb.status || "idle"; bay.tractor = sb.tractor || null;
        bay.frontAttachment = sb.frontAttachment || sb.selectedFront || null; bay.rearAttachment = sb.rearAttachment || sb.selectedRear || null;
        bay.selectedFront = sb.selectedFront || bay.frontAttachment; bay.selectedRear = sb.selectedRear || sb.rearAttachment;
        bay.startedAt = sb.rem > 0 ? now - Math.max(0, (sb.dur || sb.rem) - sb.rem) : 0; bay.endsAt = sb.rem > 0 ? now + sb.rem : 0;
        if (sb.worker) bay.worker = { ...bay.worker, ...sb.worker };
      });
    }
  }

  if (data.lines) {
    for (const [lineId, sl] of Object.entries(data.lines)) {
      const line = lines[lineId];
      if (!line || !sl) continue;
      line.unlocked = Boolean(sl.unlocked); line.cabinsReady = Number.isFinite(sl.cabinsReady) ? sl.cabinsReady : 0;
      line.inventory = { ...line.inventory, ...(sl.inventory || {}) };
      if (Array.isArray(sl.postContainers)) line.postContainers = sl.postContainers;
      if (sl.masterState) line.masterState = { ...line.masterState, ...sl.masterState, x: SHOP_OFFSET_X + 120, dir: 1 };
      if (sl.foremanState) line.foremanState = { ...line.foremanState, ...sl.foremanState, assistingPost: null };
      if (sl.equipment) line.equipment = { ...line.equipment, ...sl.equipment };
      if (Array.isArray(sl.workers)) sl.workers.forEach((sw, i) => { if (line.workers[i] && sw) line.workers[i] = { ...line.workers[i], ...sw }; });
      if (Array.isArray(sl.trolleys)) sl.trolleys.forEach((st, i) => { if (line.trolleys[i] && st) { line.trolleys[i].state = st.state || "depot"; line.trolleys[i].startedAt = st.rem > 0 ? now - Math.max(0, (st.dur || st.rem) - st.rem) : 0; line.trolleys[i].endsAt = st.rem > 0 ? now + st.rem : 0; } });
      if (sl.post0) { line.post0.state = sl.post0.state || "idle"; line.post0.fetchDuration = sl.post0.fetchDuration || BASE_FETCH_DURATION; line.post0.startedAt = sl.post0.rem > 0 ? now - Math.max(0, (sl.post0.dur || sl.post0.rem) - sl.post0.rem) : 0; line.post0.endsAt = sl.post0.rem > 0 ? now + sl.post0.rem : 0; }
      if (Array.isArray(sl.activeTractors)) {
        line.activeTractors = sl.activeTractors.map(str => ({
          id: str.id, modelId: str.modelId || line.modelId, stage: str.stage, status: str.status, trolleyId: str.trolleyId,
          startedAt: str.rem > 0 ? now - Math.max(0, (str.dur || str.rem) - str.rem) : now, endsAt: str.rem > 0 ? now + str.rem : now,
          transportDuration: str.transportDuration || 0, cabinTransferDuration: str.cabinTransferDuration || 0,
          transportShown: true, trolleyReturnStarted: Boolean(str.trolleyReturnStarted), isPainted: Boolean(str.isPainted), hadDefects: Boolean(str.hadDefects),
          inspection: str.inspection ? { phase: str.inspection.phase, defects: str.inspection.defects || [], index: str.inspection.index || 0, workerPost: str.inspection.workerPost ?? null, phaseStartedAt: now - (str.inspection.elapsedInPhase || 0), pauseUpdatedAt: now } : null
        }));
      }
    }
  }

  activeWorkshopId = (data.activeWorkshopId === "retrofit" && retrofitShop.unlocked) ? "retrofit" : (data.activeWorkshopId && lines[data.activeWorkshopId]?.unlocked ? data.activeWorkshopId : "line-1");
  if (typeof ensureWeeklyBaseline === "function") ensureWeeklyBaseline();
  if (typeof ensureRetentionInitialized === "function") ensureRetentionInitialized();
  if (typeof refreshAvailableContracts === "function") refreshAvailableContracts(false);
  return true;
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(SAVE_BACKUP_KEY);
    if (!raw) { isGameStateReady = true; return false; }
    const data = JSON.parse(raw);
    if (!applySavePayload(data)) { isGameStateReady = true; return false; }

    const savedWall = Number(data.savedAtWallClock || 0);
    if (savedWall > 0 && typeof getOfflineHourlyRate === "function") {
      const awaySec = Math.max(0, Math.floor((Date.now() - savedWall) / 1000));
      const maxHours = vipUpgrades?.nightShift24h ? 24 : 8;
      const cappedSec = Math.min(awaySec, maxHours * 3600);
      const hourlyRate = getOfflineHourlyRate();
      const maxCap = (typeof getOfflineMax8hCap === "function" ? getOfflineMax8hCap() : 4000) * (vipUpgrades?.nightShift24h ? 3 : 1);
      if (cappedSec >= 60 && hourlyRate > 0) {
        const earned = Math.min(maxCap, Math.round((hourlyRate / 3600) * cappedSec));
        if (earned > 0) pendingOfflineReport = { awaySec: cappedSec, earned, hourlyRate: Math.round(hourlyRate), cap8h: maxCap, capped: awaySec > maxHours * 3600, doubled: false };
      }
    }
    isGameStateReady = true;
    return true;
  } catch (err) {
    console.warn("Не удалось загрузить сохранение:", err);
    isGameStateReady = true;
    return false;
  }
}
