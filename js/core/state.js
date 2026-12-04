/* ================= 1. ГЛОБАЛЬНОЕ СОСТОЯНИЕ ЗАВОДА И ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ================= */
let money = 4200;
let activeWorkshopId = "line-1";
let nextTractorId = 1;
let soundEnabled = true;
let selectedPost = null;

let playerProfile = {};
let stats = {};
let achievementsState = {};
let retentionState = null;

let lines = {};
let retrofitShop = {};
let warehouseTractors = [];
let warehouseParts = {};
let warehouseAttachments = {};

let contractsState = { active: [], available: [], lastRefreshAt: 0 };
let activeDelivery = null;
let truckState = { phase: "absent", x: -240, cargo: [] };
let forkliftState = { x: 295, targetX: 295, dir: 1, action: "idle", carrying: null, targetLineId: "line-1", targetPost: 0 };
let incomeState = {};
let tutorialState = { step: 0, completed: false, skipped: false };
let factoryEventState = { nextEventAt: 0, discountEndsAt: 0, activeLabel: "" };

function makePost0() {
  return { state: "idle", startedAt: 0, endsAt: 0, fetchDuration: 0 };
}

function getLine(lineId = activeWorkshopId) {
  if (lineId === "retrofit" || !lines[lineId]) return lines["line-1"];
  return lines[lineId];
}

function getLineModel(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  return TRACTOR_MODELS[line.modelId] || TRACTOR_MODELS["chlmz-310"];
}

function formatTime(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  if (totalSec < 60) return `${totalSec} с`;
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

function durationText(ms) {
  const sec = Math.max(1, Math.round(ms / 1000));
  return `${sec} сек.`;
}

function showMessage(text) {
  const el = document.getElementById("message");
  if (el) el.textContent = text;
}
/* ================= 2. ИНИЦИАЛИЗАЦИЯ НОВОЙ ИГРЫ (NEWGAME) ================= */
function createDefaultLineState(wsConfig) {
  const inv = {};
  Object.keys(partsCatalog).forEach(k => { inv[k] = 0; });

  const trolleys = [];
  for (let i = 0; i < MAX_TROLLEYS; i++) {
    trolleys.push({ id: i, state: "depot", startedAt: 0, endsAt: 0 });
  }

  const workers = [];
  for (let i = 0; i < definitions.length; i++) {
    workers.push({ hired: false, rank: 1, tool: 1, shoes: 1, builtCount: 0 });
  }

  return {
    id: wsConfig.id,
    modelId: wsConfig.modelId,
    unlocked: wsConfig.id === "line-1",
    post0: makePost0(),
    cabinsReady: 0,
    inventory: inv,
    postContainers: [null, null, null, null, null],
    workerLogistics: [null, null, null, null, null],
    workers,
    activeTractors: [],
    trolleys,
    returningWorker: null,
    masterState: { hired: false, level: 1, x: SHOP_OFFSET_X + 60, dir: 1 },
    foremanState: { hired: false, rank: 1, assistingPost: null },
    equipment: { craneLevel: 1, trolleyLevel: 1, rackLevel: 1, warehouseLevel: 1, wear: 0 }
  };
}

function newGame() {
  const now = performance.now();
  money = 4200;
  activeWorkshopId = "line-1";
  nextTractorId = 1;
  selectedPost = null;

  playerProfile = {
    nickname: "Директор ЧТМЗ",
    avatar: DIRECTOR_AVATARS[0],
    motto: FACTORY_MOTTOS[0],
    profileCreated: false,
    level: 1,
    xp: 0,
    nextLevelXp: PLAYER_LEVEL_CONFIG.baseXp
  };

  stats = {
    totalBuilt: 0,
    totalSold: 0,
    totalRetrofitted: 0,
    contractsDone: 0,
    totalRevenue: 0,
    totalIncomeEarned: 0,
    moneySpent: 0,
    otkChecks: 0,
    otkClean: 0,
    repairsDone: 0,
    maintDone: 0
  };

  achievementsState = {};
  retentionState = typeof createDefaultRetentionState === "function"
    ? createDefaultRetentionState()
    : {
        attendanceDay: 0,
        lastClaimDate: "",
        permRevenueBonusPct: 0,
        dailyDate: "",
        dailyQuests: [],
        dailyChestClaimed: false,
        pendingOfflineReport: null
      };
  window.retentionState = retentionState;

  lines = {};
  WORKSHOPS_CONFIG.forEach(ws => {
    lines[ws.id] = createDefaultLineState(ws);
  });

  const attInv = {};
  Object.keys(ATTACHMENTS_CONFIG).forEach(k => { attInv[k] = 0; });
  retrofitShop = {
    unlocked: false,
    inventory: attInv,
    bays: [
      { unlocked: true, status: "idle", startedAt: 0, endsAt: 0, tractor: null, selectedTractorId: null, selectedFront: null, selectedRear: null, worker: { hired: false, rank: 1, tool: 1, builtCount: 0 } },
      { unlocked: false, status: "idle", startedAt: 0, endsAt: 0, tractor: null, selectedTractorId: null, selectedFront: null, selectedRear: null, worker: { hired: false, rank: 1, tool: 1, builtCount: 0 } }
    ]
  };

  warehouseTractors = [];
  warehouseParts = {};
  Object.keys(partsCatalog).forEach(k => { warehouseParts[k] = 0; });
  warehouseAttachments = {};
  Object.keys(ATTACHMENTS_CONFIG).forEach(k => { warehouseAttachments[k] = 0; });

  contractsState = { active: [], available: [], lastRefreshAt: 0 };
  if (typeof refreshAvailableContracts === "function") refreshAvailableContracts(true);

  orderCart = {};
  manualTransferQueue = [];
  activeDelivery = null;
  truckState = { phase: "absent", x: -240, cargo: [] };
  forkliftState = { x: 295, targetX: 295, dir: 1, action: "idle", carrying: null, targetLineId: "line-1", targetPost: 0 };

  incomeState = {
    excursionLevel: 0,
    serviceLevel: 0,
    nextExcursionAt: 0,
    nextServiceAt: 0,
    excursion: { active: false, x: 380, dir: 1, phase: "walk", pauseUntil: 0 }
  };

  tutorialState = { step: 0, completed: false, skipped: false };
  factoryEventState = {
    nextEventAt: now + 90000,
    discountEndsAt: 0,
    activeLabel: ""
  };

  if (typeof ensureRetentionInitialized === "function") ensureRetentionInitialized();
}
