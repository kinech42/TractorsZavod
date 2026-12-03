/* ================= 1. ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ СОСТОЯНИЯ ИГРЫ ================= */
let money = 4200;
let selectedPost = null;
let activeWorkshopId = "line-1";
let nextTractorId = 1;

let lines = {};
let retrofitShop = null;
let warehouseTractors = [];
let warehouseParts = {};
let warehouseAttachments = {};
var orderCart = window.orderCart || {};

/* Профиль директора завода (ник, аватарка, девиз, уровень до 100 и флаг создания профиля) */
let playerProfile = {
  nickname: "Директор ЧЛМЗ",
  avatar: "👨‍💼",
  motto: FACTORY_MOTTOS[0],
  profileCreated: false,
  level: 1,
  xp: 0,
  nextLevelXp: 420
};

/* Расширенная статистика завода и прогресс достижений */
let stats = {
  totalBuilt: 0,
  totalSold: 0,
  totalRetrofitted: 0,
  contractsDone: 0,
  otkChecks: 0,
  otkClean: 0,
  defectsFound: 0,
  repairsDone: 0,
  maintDone: 0,
  totalRevenue: 0,
  moneySpent: 0,
  totalIncomeEarned: 0
};

let achievementsState = {};
let contractsState = { active: [], available: [], lastRefreshAt: 0 };

let activeDelivery = null;
let truckState = { phase: "absent", x: -240, cargo: [], waitUntil: 0 };
let forkliftState = { x: 245, dir: 1, action: "idle", carrying: null, targetLineId: "line-1", targetPost: 0, pendingQty: 0, pendingPartId: null };

let incomeState = null;
let tutorialState = null;
let factoryEventState = null;
let soundEnabled = true;

/* ================= 2. ФАБРИКИ ПЕРСОНАЛА, ЛИНИЙ СБОРКИ И ЦЕХА ДООСНАЩЕНИЯ ================= */
function makeWorker(hired = false) {
  return { hired, rank: 1, tool: 1, shoes: 1, builtCount: 0 };
}

function makePost0() {
  return { state: "idle", startedAt: 0, endsAt: 0, fetchDuration: 0 };
}

function makeLine(id, modelId, unlocked = false) {
  const inventory = {};
  Object.keys(partsCatalog).forEach(k => { inventory[k] = 0; });

  return {
    id,
    modelId,
    unlocked,
    inventory,
    cabinsReady: 0,
    post0: makePost0(),
    trolleys: [
      { id: 0, state: "depot", startedAt: 0, endsAt: 0 },
      { id: 1, state: "depot", startedAt: 0, endsAt: 0 },
      { id: 2, state: "depot", startedAt: 0, endsAt: 0 }
    ],
    activeTractors: [],
    workers: [makeWorker(false), makeWorker(false), makeWorker(false), makeWorker(false), makeWorker(false)],
    postContainers: [null, null, null, null, null],
    workerLogistics: [null, null, null, null, null],
    equipment: { craneLevel: 1, trolleyLevel: 1, rackLevel: 1, warehouseLevel: 1, wear: 0, maintMode: "manual" },
    masterState: { hired: false, level: 1, x: SHOP_OFFSET_X + 120, dir: 1 },
    foremanState: { hired: false, rank: 1, assistingPost: null },
    returningWorker: null
  };
}
function makeRetrofitShop() {
  const inventory = {};
  Object.keys(ATTACHMENTS_CONFIG).forEach(k => { inventory[k] = 0; });

  return {
    unlocked: false,
    rackLevel: 1,
    inventory,
    bays: [
      { id: 0, unlocked: true, status: "idle", tractor: null, selectedFront: null, selectedRear: null, startedAt: 0, endsAt: 0, worker: makeWorker(false) },
      { id: 1, unlocked: false, status: "idle", tractor: null, selectedFront: null, selectedRear: null, startedAt: 0, endsAt: 0, worker: makeWorker(false) }
    ]
  };
}

/* ================= 3. ПОЛУЧЕНИЕ ДАННЫХ ЛИНИИ, ВРЕМЕНИ И ДЛИТЕЛЬНОСТИ ОПЕРАЦИЙ ================= */
function getLine(lineId = activeWorkshopId) {
  return lines[lineId] || lines["line-1"];
}

function getLineModel(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  return TRACTOR_MODELS[line.modelId] || TRACTOR_MODELS["chlmz-310"];
}

function getWarehouseCapacity() {
  const maxLvl = Math.max(1, ...Object.values(lines).map(l => l.equipment?.warehouseLevel || 1));
  return (WAREHOUSE_CONFIG[maxLvl] || WAREHOUSE_CONFIG[1]).capacity;
}

function getRackCapacity(lineId = activeWorkshopId) {
  const lvl = getLine(lineId).equipment?.rackLevel || 1;
  return (RACK_CONFIG[lvl] || RACK_CONFIG[1]).capacity;
}

function getPostNeeds(postIndex, lineId = activeWorkshopId) {
  return getLineModel(lineId).postRecipes[postIndex] || {};
}

function getPostRackCount(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const needs = getPostNeeds(postIndex, lineId);
  return Object.keys(needs).reduce((sum, pid) => sum + (line.inventory[pid] || 0), 0);
}

function formatTime(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  if (sec < 60) return `${sec} с`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}м ${s < 10 ? "0" : ""}${s}с`;
}

function durationText(ms) {
  return formatTime(ms);
}

function showMessage(text) {
  const el = document.getElementById("message");
  if (el) el.textContent = text;
}

function assemblyDuration(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const base = definitions[postIndex].time;
  const w = line.workers[postIndex];
  const rankFactor = w ? (RANK_CONFIG[w.rank]?.speedFactor || 1) : 1;
  const toolFactor = w ? (TOOL_CONFIG[w.tool]?.speedFactor || 1) : 1;
  const wear = Math.min(100, line.equipment.wear || 0);
  const wearFactor = 1 + (wear / 100) * 0.45;
  const foremanFactor = (line.foremanState?.hired && line.foremanState.assistingPost === postIndex)
    ? (FOREMAN_CONFIG[line.foremanState.rank]?.speedFactor || 1)
    : 1;
  return Math.round(base * rankFactor * toolFactor * wearFactor * foremanFactor);
}

function workerFetchDuration(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.round(BASE_FETCH_DURATION * shoesFactor);
}

function workerUnloadDuration(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.round(BASE_UNLOAD_DURATION * shoesFactor);
}
function workerWalkDuration(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.round(REPAIR_WALK_DURATION * shoesFactor);
}

function trolleyMoveDuration(baseMs, lineId = activeWorkshopId) {
  const lvl = getLine(lineId).equipment?.trolleyLevel || 1;
  return Math.round(baseMs * (TROLLEY_CONFIG[lvl]?.speedFactor || 1));
}

function craneMoveDuration(baseMs, lineId = activeWorkshopId) {
  const lvl = getLine(lineId).equipment?.craneLevel || 1;
  return Math.round(baseMs * (CRANE_CONFIG[lvl]?.speedFactor || 1));
}

function getModelFinalTotal(modelId = "chlmz-310") {
  const model = TRACTOR_MODELS[modelId] || TRACTOR_MODELS["chlmz-310"];
  return FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP +
    FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE +
    (model.paintDuration || FINAL_PAINT) +
    FINAL_PAINT_EXIT_OPEN + FINAL_EXIT_PAINT + FINAL_PAINT_EXIT_CLOSE +
    FINAL_APPROACH_EXIT + FINAL_EXIT_GATE_OPEN + FINAL_EXIT;
}

/* ================= 4. ПРОГРЕССИЯ 100 УРОВНЕЙ, НАГРАДЫ И ВЕТЕРАНСКИЕ БОНУСЫ ================= */
function getDirectorTitle(lvl = playerProfile.level) {
  let current = DIRECTOR_TITLES[0].title;
  for (const item of DIRECTOR_TITLES) {
    if (lvl >= item.minLvl) current = item.title;
  }
  return current;
}

function getVeteranIncomeMultiplier(lvl = playerProfile.level) {
  if (lvl <= 50) return 1;
  const steps = Math.min(10, Math.floor((lvl - 46) / 5));
  return 1 + steps * 0.02;
}

function getLevelRewardPreview(targetLevel) {
  const base = PLAYER_LEVEL_CONFIG.baseLevelReward || 320;
  const growth = PLAYER_LEVEL_CONFIG.rewardGrowthFactor || 1.075;
  const isMilestone = targetLevel % 5 === 0;
  const rawMoney = base * Math.pow(growth, Math.max(0, targetLevel - 2)) * (isMilestone ? 1.8 : 1);
  const moneyReward = Math.round(rawMoney / 10) * 10;

  const partPool = ["cabMounts", "radiator", "wheelStd", "hoodStd", "transStd", "engineStd"];
  const partId = partPool[targetLevel % partPool.length];
  const partQty = isMilestone ? 4 : 2;
  const partName = partsCatalog[partId]?.name || partId;

  const unlocks = [];
  if (targetLevel === RETROFIT_CONFIG.unlockLevel) unlocks.push("🔧 Цех дооснащения");
  if (targetLevel === RETROFIT_CONFIG.bay2UnlockLevel) unlocks.push("🏗️ 2-й стапель дооснащения");
  if (targetLevel === FOREMAN_UNLOCK_LEVEL) unlocks.push("🦺 Бригадир цеха");
  if (targetLevel === MASTER_UNLOCK_LEVEL) unlocks.push("📋 Мастер цеха");

  Object.values(TRACTOR_MODELS).forEach(m => { if (m.unlockLevel === targetLevel) unlocks.push(`🚜 Линия ${m.name}`); });
  Object.entries(SHOES_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`👢 Обувь (${lvl} lvl)`); });
  Object.entries(TOOL_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🔧 Инструмент (${lvl} lvl)`); });
  Object.entries(RANK_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🎓 ${lvl}-й разряд рабочих`); });
  Object.entries(TROLLEY_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🚃 Тележки (${lvl} lvl)`); });
  Object.entries(CRANE_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🏗️ Кран-балка (${lvl} lvl)`); });
  Object.entries(RACK_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🗄️ Стеллажи (${lvl} lvl)`); });
  Object.entries(WAREHOUSE_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🏭 Склад (${lvl} lvl)`); });
  Object.entries(EXCURSION_CONFIG).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🎟️ Экскурсии (${lvl} lvl)`); });
  Object.entries(SERVICE_CENTER_CONFIG.levels).forEach(([lvl, c]) => { if (Number(lvl) > 1 && c.unlockLevel === targetLevel) unlocks.push(`🏢 Сервисный центр (${lvl} lvl)`); });

  if (targetLevel > 50 && targetLevel % 5 === 0) {
    const pct = Math.round((getVeteranIncomeMultiplier(targetLevel) - 1) * 100);
    unlocks.push(`🎖️ Ветеранский бонус завода: +${pct}% к доходам`);
  }

  return { moneyReward, partId, partQty, partName, unlocks, isMilestone };
}
function addPlayerXp(amount, reasonText = "") {
  if (!amount || amount <= 0) return;
  const maxLvl = PLAYER_LEVEL_CONFIG.maxLevel || 100;
  if (playerProfile.level >= maxLvl) {
    if (reasonText) showMessage(reasonText);
    return;
  }

  playerProfile.xp += Math.round(amount);
  let leveledUp = false;
  let totalMoneyBonus = 0;
  const partsGained = [];
  const allUnlocks = [];

  while (playerProfile.level < maxLvl && playerProfile.xp >= playerProfile.nextLevelXp) {
    playerProfile.xp -= playerProfile.nextLevelXp;
    playerProfile.level += 1;
    playerProfile.nextLevelXp = Math.round(PLAYER_LEVEL_CONFIG.baseXp * Math.pow(PLAYER_LEVEL_CONFIG.growthFactor, playerProfile.level - 1));

    const reward = getLevelRewardPreview(playerProfile.level);
    totalMoneyBonus += reward.moneyReward;
    warehouseParts[reward.partId] = (warehouseParts[reward.partId] || 0) + reward.partQty;
    partsGained.push(`${reward.partName} ×${reward.partQty}`);
    allUnlocks.push(...reward.unlocks);
    leveledUp = true;
  }

  if (leveledUp) {
    money += totalMoneyBonus;
    if (typeof playFactorySound === "function") playFactorySound("levelup");
    const unlockStr = allUnlocks.length > 0 ? ` • Открыто: ${allUnlocks.join(", ")}` : "";
    showMessage(`⭐ Уровень ${playerProfile.level}! Награда: +${totalMoneyBonus} 💰 и ${partsGained.join(", ")}${unlockStr}`);
    if (typeof refreshAvailableContracts === "function") refreshAvailableContracts(true);
  } else if (reasonText) {
    showMessage(reasonText);
  }
}

function checkAchievements() {
  if (typeof ACHIEVEMENTS_CONFIG === "undefined") return;
  for (const ach of ACHIEVEMENTS_CONFIG) {
    const val = stats[ach.statKey] || 0;
    const prevTier = achievementsState[ach.id] || 0;
    let newTier = 0;
    ach.tiers.forEach((req, idx) => { if (val >= req) newTier = idx + 1; });

    if (newTier > prevTier) {
      achievementsState[ach.id] = newTier;
      const reward = ach.rewards[newTier - 1] || 200;
      money += reward;
      const tierNames = ["Бронза 🥉", "Серебро 🥈", "Золото 🥇", "Платина 💎"];
      showMessage(`🏆 Достижение «${ach.name}» (${tierNames[newTier - 1]})! Премия: +${reward} 💰`);
    }
  }
}

/* ================= 5. ИНИЦИАЛИЗАЦИЯ НОВОЙ ИГРЫ ================= */
function newGame() {
  money = 4200;
  selectedPost = null;
  activeWorkshopId = "line-1";
  nextTractorId = 1;

  lines = {};
  WORKSHOPS_CONFIG.forEach((ws, idx) => {
    lines[ws.id] = makeLine(ws.id, ws.modelId, idx === 0);
  });

  retrofitShop = makeRetrofitShop();
  warehouseTractors = [];
  warehouseParts = {};
  Object.keys(partsCatalog).forEach(k => { warehouseParts[k] = 0; });
  warehouseAttachments = {};
  Object.keys(ATTACHMENTS_CONFIG).forEach(k => { warehouseAttachments[k] = 0; });
  orderCart = {};

  playerProfile = {
    nickname: "Директор ЧЛМЗ",
    avatar: "👨‍💼",
    motto: FACTORY_MOTTOS[0],
    profileCreated: false,
    level: 1,
    xp: 0,
    nextLevelXp: PLAYER_LEVEL_CONFIG.baseXp
  };

  stats = {
    totalBuilt: 0, totalSold: 0, totalRetrofitted: 0, contractsDone: 0,
    otkChecks: 0, otkClean: 0, defectsFound: 0, repairsDone: 0,
    maintDone: 0, totalRevenue: 0, moneySpent: 0, totalIncomeEarned: 0
  };
  achievementsState = {};
  contractsState = { active: [], available: [], lastRefreshAt: 0 };

  activeDelivery = null;
  truckState = { phase: "absent", x: -240, cargo: [], waitUntil: 0 };
  forkliftState = { x: 245, dir: 1, action: "idle", carrying: null, targetLineId: "line-1", targetPost: 0, pendingQty: 0, pendingPartId: null };

  incomeState = {
    excursionLevel: 0,
    nextExcursionAt: performance.now() + 25000,
    excursion: { active: false, phase: "walkIn", x: 40, pauseUntil: 0, earnedTotal: 0 },
    serviceLevel: 0,
    serviceAccrued: 0,
    nextServiceAt: performance.now() + SERVICE_CENTER_CONFIG.intervalMs,
    totalPassiveEarned: 0
  };

  tutorialState = { completed: false, skipped: false, step: 0, defectTriggered: false };
  factoryEventState = { nextEventAt: performance.now() + 120000, discountEndsAt: 0, activeLabel: "" };
  soundEnabled = true;

  if (typeof refreshAvailableContracts === "function") refreshAvailableContracts(true);
}
/* ================= 6. СЕЛЕКТОРЫ ПОСТОВ И ПЕРСОНАЛА (БЕЗ ДУБЛИКАТОВ ОТК) ================= */
function getTractorAtPost(postIndex, lineId = activeWorkshopId) {
  return getLine(lineId).activeTractors.find(t => t.stage === postIndex) || null;
}

function getDepartingTractors(lineId = activeWorkshopId) {
  return getLine(lineId).activeTractors.filter(t => t.stage === "departing");
}

function isTestZoneBusy(lineId = activeWorkshopId) {
  return getDepartingTractors(lineId).some(t => t.inspection && t.inspection.phase !== "complete");
}

function isPostWorking(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (postIndex === 0) return line.post0.state === "working";
  const tr = getTractorAtPost(postIndex, lineId);
  return Boolean(tr && tr.status === "working");
}

/* Проверка занятости слесаря (работа, ремонт ОТК, ходьба к стеллажу или возвращение из отстойника) */
function isWorkerBusy(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const isReturning5 = postIndex === 4 && Boolean(line.returningWorker);
  const atRepair = typeof isWorkerAtRepair === "function" && isWorkerAtRepair(postIndex, lineId);
  return isPostWorking(postIndex, lineId) ||
    atRepair ||
    isReturning5 ||
    Boolean(line.workerLogistics && line.workerLogistics[postIndex]);
}

function isWorkerReadyForRankUp(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (!w || !w.hired || w.rank >= 4) return false;
  const nextRank = RANK_CONFIG[w.rank + 1];
  if (nextRank && playerProfile.level < (nextRank.unlockLevel || 1)) return false;
  return (w.builtCount || 0) >= (RANK_CONFIG[w.rank]?.nextExp || 999);
}

function addWorkerExperience(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (w && w.hired) w.builtCount = (w.builtCount || 0) + 1;
}

/* ================= 7. ЛОГИКА ПРОВЕРКИ И ЗАПУСКА СБОРОЧНЫХ ПОСТОВ И ТЕЛЕЖЕК ================= */
function canDeliverTrolley(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const hasDepot = line.trolleys.some(t => t.state === "depot");
  const hasActive = line.trolleys.some(t => t.state === "delivering" || t.state === "ready");
  const trOnPost2 = getTractorAtPost(1, lineId);
  return hasDepot && !hasActive && !trOnPost2;
}

function deliverTrolley(lineId = activeWorkshopId) {
  if (!canDeliverTrolley(lineId)) return false;
  const line = getLine(lineId);
  const trolley = line.trolleys.find(t => t.state === "depot");
  if (!trolley) return false;

  trolley.state = "delivering";
  trolley.startedAt = performance.now();
  trolley.endsAt = trolley.startedAt + trolleyMoveDuration(TROLLEY_DELIVERY_DURATION, lineId);
  if (typeof playFactorySound === "function") playFactorySound("wrench");
  if (lineId === activeWorkshopId) {
    showMessage(`Подача пустой тележки #${trolley.id + 1} на 2-й пост...`);
    render();
  }
  return true;
}

function getBlockReason(i, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[i];
  if (!w || !w.hired) return "Не нанят слесарь";
  if (typeof isWorkerAtRepair === "function" && isWorkerAtRepair(i, lineId)) return "Слесарь на ремонте ОТК";
  if (i === 4 && line.returningWorker) return "Слесарь возвращается из отстойника";
  if (line.workerLogistics[i]) return "Слесарь переносит детали";

  const needs = getPostNeeds(i, lineId);
  for (const [pid, need] of Object.entries(needs)) {
    if ((line.inventory[pid] || 0) < need) return "Не хватает деталей";
  }

  if (i === 0) {
    if (line.post0.state === "working") return "Пост уже работает";
    if (line.cabinsReady >= MAX_READY_CABINS) return "Накопитель кабин заполнен";
    return null;
  }

  if (getTractorAtPost(i, lineId)) return "Пост занят трактором";

  if (i === 1) {
    if (!line.trolleys.some(t => t.state === "ready")) return "Нет пустой тележки";
    return null;
  }

  const prevTr = getTractorAtPost(i - 1, lineId);
  if (!prevTr || prevTr.status !== "done") return `Нет готового узла с Поста ${i}`;
  if (i === 3 && line.cabinsReady < 1) return "Нет готовой кабины";

  return null;
}

function canStart(i, lineId = activeWorkshopId) {
  return getBlockReason(i, lineId) === null;
}

function startPost(i, lineId = activeWorkshopId) {
  if (!canStart(i, lineId)) return false;
  const line = getLine(lineId);
  const now = performance.now();
  const needs = getPostNeeds(i, lineId);

  for (const [pid, need] of Object.entries(needs)) {
    line.inventory[pid] = Math.max(0, (line.inventory[pid] || 0) - need);
  }

  if (i === 0) {
    const fetchDur = workerFetchDuration(0, lineId);
    const workDur = assemblyDuration(0, lineId);
    line.post0 = {
      state: "working",
      startedAt: now,
      fetchDuration: fetchDur,
      endsAt: now + fetchDur + workDur
    };
  } else if (i === 1) {
    const readyTrolley = line.trolleys.find(t => t.state === "ready");
    readyTrolley.state = "inUse";
    const workDur = assemblyDuration(1, lineId);
    line.activeTractors.push({
      id: nextTractorId++,
      modelId: line.modelId,
      trolleyId: readyTrolley.id,
      stage: 1,
      status: "working",
      startedAt: now,
      transportDuration: 0,
      cabinTransferDuration: 0,
      endsAt: now + workDur,
      transportShown: true,
      isPainted: false,
      hadDefects: false
    });
  } else {
    const tr = getTractorAtPost(i - 1, lineId);
    const transDur = trolleyMoveDuration(TRACTOR_MOVE_DURATION, lineId);
    const cabDur = i === 3 ? craneMoveDuration(CABIN_TRANSFER_DURATION, lineId) : 0;
    if (i === 3) line.cabinsReady = Math.max(0, line.cabinsReady - 1);
    const workDur = assemblyDuration(i, lineId);

    tr.stage = i;
    tr.status = "working";
    tr.startedAt = now;
    tr.transportDuration = transDur;
    tr.cabinTransferDuration = cabDur;
    tr.transportShown = false;
    tr.endsAt = now + transDur + cabDur + workDur;
  }

  if (typeof playFactorySound === "function") playFactorySound("wrench");
  if (lineId === activeWorkshopId) {
    showMessage(`Запущена работа на Посту ${i + 1}.`);
    render();
  }
  return true;
}
