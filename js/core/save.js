/* ================= 1. СОХРАНЕНИЕ, ЗАГРУЗКА И СБРОС ПРОГРЕССА ================= */
const SAVE_KEY = "tractor_factory_save_v1";

function newGame() {
  initDefaultState();
  if (typeof ensureWeeklyBaseline === "function") ensureWeeklyBaseline();
  if (typeof ensureRetentionInitialized === "function") ensureRetentionInitialized();
  if (typeof refreshAvailableContracts === "function") refreshAvailableContracts(true);
  if (factoryEventState) {
    factoryEventState.nextEventAt = performance.now() + FACTORY_EVENTS_CONFIG.minIntervalMs;
  }
}

function saveGame() {
  try {
    const now = performance.now();
    const saveLines = {};

    for (const [lineId, line] of Object.entries(lines)) {
      saveLines[lineId] = {
        id: line.id,
        modelId: line.modelId,
        unlocked: Boolean(line.unlocked),
        cabinsReady: line.cabinsReady,
        inventory: line.inventory,
        postContainers: line.postContainers,
        trolleys: line.trolleys.map(t => ({
          id: t.id,
          state: t.state,
          rem: t.endsAt > now ? t.endsAt - now : 0,
          dur: t.endsAt > t.startedAt ? t.endsAt - t.startedAt : 0
        })),
        post0: {
          state: line.post0.state,
          rem: line.post0.endsAt > now ? line.post0.endsAt - now : 0,
          dur: line.post0.endsAt > line.post0.startedAt ? line.post0.endsAt - line.post0.startedAt : 0,
          fetchDuration: line.post0.fetchDuration || BASE_FETCH_DURATION
        },
        workers: line.workers,
        masterState: line.masterState,
        foremanState: line.foremanState,
        equipment: line.equipment,
        activeTractors: line.activeTractors.map(tr => ({
          id: tr.id,
          modelId: tr.modelId,
          stage: tr.stage,
          status: tr.status,
          trolleyId: tr.trolleyId,
          rem: tr.endsAt > now ? tr.endsAt - now : 0,
          dur: tr.endsAt > tr.startedAt ? tr.endsAt - tr.startedAt : 0,
          transportDuration: tr.transportDuration || 0,
          cabinTransferDuration: tr.cabinTransferDuration || 0,
          trolleyReturnStarted: Boolean(tr.trolleyReturnStarted),
          isPainted: Boolean(tr.isPainted),
          hadDefects: Boolean(tr.hadDefects),
          inspection: tr.inspection ? {
            phase: tr.inspection.phase,
            defects: tr.inspection.defects || [],
            index: tr.inspection.index || 0,
            workerPost: tr.inspection.workerPost,
            elapsedInPhase: Math.max(0, now - (tr.inspection.phaseStartedAt || now))
          } : null
        }))
      };
    }

    const payload = {
      savedAtWallClock: Date.now(),
      activeWorkshopId,
      money,
      nextTractorId,
      playerProfile,
      stats,
      rndUpgrades,
      dailyXpState,
      achievementsState,
      contractsState,
      incomeState: {
        excursionLevel: incomeState.excursionLevel || 0,
        serviceLevel: incomeState.serviceLevel || 0
      },
      tutorialState,
      retentionState,
      warehouseTractors,
      warehouseParts,
      warehouseAttachments,
      retrofitShop: {
        unlocked: Boolean(retrofitShop.unlocked),
        rackLevel: retrofitShop.rackLevel || 1,
        inventory: retrofitShop.inventory || {},
        bays: retrofitShop.bays.map(b => ({
          id: b.id,
          unlocked: Boolean(b.unlocked),
          status: b.status,
          tractor: b.tractor || null,
          frontAttachment: b.frontAttachment || null,
          rearAttachment: b.rearAttachment || null,
          rem: b.endsAt > now ? b.endsAt - now : 0,
          dur: b.endsAt > b.startedAt ? b.endsAt - b.startedAt : 0,
          worker: b.worker
        }))
      },
      lines: saveLines
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    if (typeof syncLeaderboardScore === "function") syncLeaderboardScore(false);
  } catch (err) {
    console.warn("Не удалось сохранить игру:", err);
  }
}
/* ================= 2. ЗАГРУЗКА СОХРАНЕНИЯ И ПРОВЕРКА НОВОЙ ВЕРСИИ ================= */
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

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return false;

    const now = performance.now();
    money = Number.isFinite(data.money) ? data.money : 1150;
    nextTractorId = Number.isFinite(data.nextTractorId) ? data.nextTractorId : 1;

    if (data.playerProfile) {
      playerProfile = { ...playerProfile, ...data.playerProfile };
      if (typeof getXpRequiredForLevel === "function") {
        playerProfile.nextLevelXp = getXpRequiredForLevel(playerProfile.level || 1);
      }
    }
    if (data.stats) stats = { ...stats, ...data.stats };
    if (data.rndUpgrades && typeof rndUpgrades !== "undefined") {
      rndUpgrades = { ...rndUpgrades, ...data.rndUpgrades };
    }
    if (data.dailyXpState && typeof dailyXpState !== "undefined") {
      dailyXpState = { ...dailyXpState, ...data.dailyXpState };
    }
    if (data.achievementsState) achievementsState = { ...achievementsState, ...data.achievementsState };
    if (data.contractsState) {
      contractsState = {
        active: Array.isArray(data.contractsState.active) ? data.contractsState.active : [],
        available: Array.isArray(data.contractsState.available) ? data.contractsState.available : [],
        lastRefreshAt: now
      };
    }
    if (data.incomeState) {
      incomeState.excursionLevel = data.incomeState.excursionLevel || 0;
      incomeState.serviceLevel = data.incomeState.serviceLevel || 0;
    }
    if (data.tutorialState) tutorialState = { ...tutorialState, ...data.tutorialState };
    if (data.retentionState && typeof retentionState !== "undefined") {
      retentionState = { ...retentionState, ...data.retentionState };
    }

    if (Array.isArray(data.warehouseTractors)) warehouseTractors = data.warehouseTractors;
    if (data.warehouseParts) warehouseParts = { ...warehouseParts, ...data.warehouseParts };
    if (data.warehouseAttachments) warehouseAttachments = { ...warehouseAttachments, ...data.warehouseAttachments };

    if (data.retrofitShop && retrofitShop) {
      retrofitShop.unlocked = Boolean(data.retrofitShop.unlocked);
      retrofitShop.rackLevel = data.retrofitShop.rackLevel || 1;
      retrofitShop.inventory = { ...retrofitShop.inventory, ...(data.retrofitShop.inventory || {}) };
      if (Array.isArray(data.retrofitShop.bays)) {
        data.retrofitShop.bays.forEach((sb, idx) => {
          const bay = retrofitShop.bays[idx];
          if (!bay) return;
          bay.unlocked = Boolean(sb.unlocked);
          bay.status = sb.status || "idle";
          bay.tractor = sb.tractor || null;
          bay.frontAttachment = sb.frontAttachment || null;
          bay.rearAttachment = sb.rearAttachment || null;
          bay.startedAt = sb.rem > 0 ? now - Math.max(0, (sb.dur || sb.rem) - sb.rem) : 0;
          bay.endsAt = sb.rem > 0 ? now + sb.rem : 0;
          if (sb.worker) bay.worker = { ...bay.worker, ...sb.worker };
        });
      }
    }

    if (data.lines) {
      for (const [lineId, sl] of Object.entries(data.lines)) {
        const line = lines[lineId];
        if (!line || !sl) continue;
        line.unlocked = Boolean(sl.unlocked);
        line.cabinsReady = Number.isFinite(sl.cabinsReady) ? sl.cabinsReady : 0;
        line.inventory = { ...line.inventory, ...(sl.inventory || {}) };
        if (Array.isArray(sl.postContainers)) line.postContainers = sl.postContainers;
        if (sl.masterState) line.masterState = { ...line.masterState, ...sl.masterState, x: SHOP_OFFSET_X + 120, dir: 1 };
        if (sl.foremanState) line.foremanState = { ...line.foremanState, ...sl.foremanState, assistingPost: null };
        if (sl.equipment) line.equipment = { ...line.equipment, ...sl.equipment };
        if (Array.isArray(sl.workers)) {
          sl.workers.forEach((sw, i) => {
            if (line.workers[i] && sw) line.workers[i] = { ...line.workers[i], ...sw };
          });
        }
        if (Array.isArray(sl.trolleys)) {
          sl.trolleys.forEach((st, i) => {
            if (!line.trolleys[i] || !st) return;
            line.trolleys[i].state = st.state || "depot";
            line.trolleys[i].startedAt = st.rem > 0 ? now - Math.max(0, (st.dur || st.rem) - st.rem) : 0;
            line.trolleys[i].endsAt = st.rem > 0 ? now + st.rem : 0;
          });
        }
        if (sl.post0) {
          line.post0.state = sl.post0.state || "idle";
          line.post0.fetchDuration = sl.post0.fetchDuration || BASE_FETCH_DURATION;
          line.post0.startedAt = sl.post0.rem > 0 ? now - Math.max(0, (sl.post0.dur || sl.post0.rem) - sl.post0.rem) : 0;
          line.post0.endsAt = sl.post0.rem > 0 ? now + sl.post0.rem : 0;
        }
        if (Array.isArray(sl.activeTractors)) {
          line.activeTractors = sl.activeTractors.map(str => ({
            id: str.id, modelId: str.modelId || line.modelId, stage: str.stage, status: str.status, trolleyId: str.trolleyId,
            startedAt: str.rem > 0 ? now - Math.max(0, (str.dur || str.rem) - str.rem) : now,
            endsAt: str.rem > 0 ? now + str.rem : now,
            transportDuration: str.transportDuration || 0, cabinTransferDuration: str.cabinTransferDuration || 0,
            transportShown: true, trolleyReturnStarted: Boolean(str.trolleyReturnStarted),
            isPainted: Boolean(str.isPainted), hadDefects: Boolean(str.hadDefects),
            inspection: str.inspection ? {
              phase: str.inspection.phase, defects: str.inspection.defects || [], index: str.inspection.index || 0,
              workerPost: str.inspection.workerPost ?? null, phaseStartedAt: now - (str.inspection.elapsedInPhase || 0), pauseUpdatedAt: now
            } : null
          }));
        }
      }
    }

    if (data.activeWorkshopId === "retrofit" && retrofitShop.unlocked) activeWorkshopId = "retrofit";
    else if (data.activeWorkshopId && lines[data.activeWorkshopId]?.unlocked) activeWorkshopId = data.activeWorkshopId;
    else activeWorkshopId = "line-1";

    if (typeof ensureWeeklyBaseline === "function") ensureWeeklyBaseline();
    if (typeof ensureRetentionInitialized === "function") ensureRetentionInitialized();
    if (typeof refreshAvailableContracts === "function") refreshAvailableContracts(false);

    const savedWall = Number(data.savedAtWallClock || 0);
    if (savedWall > 0 && typeof getOfflineHourlyRate === "function") {
      const awaySec = Math.max(0, Math.floor((Date.now() - savedWall) / 1000));
      const maxAwaySec = 8 * 3600;
      const cappedSec = Math.min(awaySec, maxAwaySec);
      const hourlyRate = getOfflineHourlyRate();
      const cap8h = typeof getOfflineMax8hCap === "function" ? getOfflineMax8hCap() : 4000;
      if (cappedSec >= 60 && hourlyRate > 0) {
        const earned = Math.min(cap8h, Math.round((hourlyRate / 3600) * cappedSec));
        if (earned > 0) {
          pendingOfflineReport = { awaySec: cappedSec, earned, hourlyRate: Math.round(hourlyRate), cap8h, capped: awaySec > maxAwaySec };
        }
      }
    }

    return true;
  } catch (err) {
    console.warn("Не удалось загрузить сохранение:", err);
    return false;
  }
}
