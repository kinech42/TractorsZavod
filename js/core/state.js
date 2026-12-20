/* ================= 1. ГЛОБАЛЬНОЕ СОСТОЯНИЕ ЗАВОДА И МНОГОЦЕХОВОЙ СТРУКТУРЫ ================= */
let activeWorkshopId = "line-1";
let money = 3000;
let chervontsy = 10;
let selectedPost = null;
let nextTractorId = 1;
let soundEnabled = true;

let vipUpgrades = {
  autoSupply: false,
  nightShift24h: false,
  exportLivery: false,
  otkTolerance: false,
  goldenPass: false
};

let activeBoosters = {
  rushShiftEndsAt: 0,
  profitBoostEndsAt: 0,
  xpBoostEndsAt: 0
};

let dailyAdLimits = {
  dateKey: "",
  adChervontsy: 0,
  adBudget: 0,
  adSupplyBox: 0
};

let playerProfile = {
  nickname: "Директор СВТЗ",
  avatar: "👨‍💼",
  motto: "Главное — покрасить в красный, тогда точно поедет!",
  profileCreated: false,
  nicknamePromptShown: false,
  lastSeenVersion: "",
  level: 1,
  xp: 0,
  nextLevelXp: 420
};

let stats = {
  totalBuilt: 0,
  totalSold: 0,
  totalRetrofitted: 0,
  contractsDone: 0,
  totalRevenue: 0,
  totalIncomeEarned: 0,
  moneySpent: 0,
  otkChecks: 0,
  otkClean: 0,
  defectsFound: 0,
  repairsDone: 0,
  maintDone: 0
};

let rndUpgrades = {
  fastPaint: 0,
  hardBearings: 0,
  contractQuotas: 0,
  otkScanner: 0
};

let dailyXpState = {
  dateKey: "",
  builtToday: 0
};

let achievementsState = {};
let contractsState = { active: [], available: [], lastRefreshAt: 0 };
let incomeState = {
  excursionLevel: 0,
  serviceLevel: 0,
  nextServiceAt: 0,
  nextExcursionAt: 0,
  excursion: { active: false, phase: "idle", x: 160, pauseUntil: 0 }
};
let tutorialState = {
  step: 0,
  completed: false,
  skipped: false,
  defectTriggered: false
};

let pendingOfflineReport = null;
let factoryEventState = { nextEventAt: 0, discountEndsAt: 0 };
let retentionState = null;

let warehouseTractors = [];
let warehouseParts = {};
let warehouseAttachments = {};

let activeDelivery = null;
let truckState = { phase: "absent", x: -240, cargo: [] };
let forkliftState = {
  x: 310,
  dir: 1,
  action: "idle",
  targetLineId: "line-1",
  targetX: 310,
  targetPost: 0,
  carrying: null
};
let lines = {};
let retrofitShop = null;

function makePost0() {
  return { state: "idle", startedAt: 0, endsAt: 0, fetchDuration: 0 };
}

function makeLineState(workshopCfg) {
  return {
    id: workshopCfg.id,
    modelId: workshopCfg.modelId,
    unlocked: workshopCfg.id === "line-1",
    cabinsReady: 0,
    inventory: {},
    postContainers: Array.from({ length: 5 }, () => null),
    trolleys: Array.from({ length: MAX_TROLLEYS }, (_, id) => ({
      id, state: "depot", startedAt: 0, endsAt: 0
    })),
    post0: makePost0(),
    workers: Array.from({ length: 5 }, (_, i) => ({
      hired: i === 0,
      rank: 1,
      tool: 1,
      shoes: 1,
      builtCount: 0
    })),
    workerLogistics: Array.from({ length: 5 }, () => null),
    returningWorker: null,
    masterState: { hired: false, level: 1, x: SHOP_OFFSET_X + 120, dir: 1 },
    foremanState: { hired: false, rank: 1, assistingPost: null },
    equipment: {
      craneLevel: 1,
      trolleyLevel: 1,
      rackLevel: 1,
      warehouseLevel: 1,
      wear: 0
    },
    activeTractors: []
  };
}
function initDefaultState() {
  activeWorkshopId = "line-1";
  money = 3000;
  chervontsy = 10;
  selectedPost = null;
  nextTractorId = 1;
  soundEnabled = true;
  musicEnabled = true;
  window.musicEnabled = true;

  vipUpgrades = {
    autoSupply: false,
    nightShift24h: false,
    exportLivery: false,
    otkTolerance: false,
    goldenPass: false
  };
  activeBoosters = { rushShiftEndsAt: 0, profitBoostEndsAt: 0, xpBoostEndsAt: 0 };
  dailyAdLimits = { dateKey: "", adChervontsy: 0, adBudget: 0, adSupplyBox: 0 };

  playerProfile = {
    nickname: "Директор СВТЗ",
    avatar: "👨‍💼",
    motto: FACTORY_MOTTOS[0],
    level: 1,
    xp: 0,
    nextLevelXp: PLAYER_LEVEL_CONFIG.baseXp,
    profileCreated: false,
    nicknamePromptShown: false,
    lastSeenVersion: ""
  };

  stats = {
    totalBuilt: 0, totalSold: 0, totalRetrofitted: 0, contractsDone: 0,
    totalRevenue: 0, totalIncomeEarned: 0, moneySpent: 0,
    otkChecks: 0, otkClean: 0, defectsFound: 0, repairsDone: 0, maintDone: 0
  };

  rndUpgrades = { fastPaint: 0, hardBearings: 0, contractQuotas: 0, otkScanner: 0 };
  dailyXpState = { dateKey: "", builtToday: 0 };
  achievementsState = {};
  contractsState = { active: [], available: [], lastRefreshAt: 0 };
  incomeState = {
    excursionLevel: 0, serviceLevel: 0, nextServiceAt: 0, nextExcursionAt: 0,
    excursion: { active: false, phase: "idle", x: 160, pauseUntil: 0 }
  };
  tutorialState = { step: 0, completed: false, skipped: false, defectTriggered: false };
  pendingOfflineReport = null;
  factoryEventState = { nextEventAt: 0, discountEndsAt: 0 };
  retentionState = null;

  warehouseTractors = [];
  warehouseParts = {};
  warehouseAttachments = {};
  activeDelivery = null;
  truckState = { phase: "absent", x: -240, cargo: [] };
  forkliftState = {
    x: 310, dir: 1, action: "idle", targetLineId: "line-1", targetX: 310, targetPost: 0, carrying: null
  };

  lines = {};
  WORKSHOPS_CONFIG.forEach(ws => {
    lines[ws.id] = makeLineState(ws);
  });

  retrofitShop = {
    unlocked: false,
    rackLevel: 1,
    inventory: {},
    bays: [
      { id: 0, unlocked: true,  status: "idle", tractor: null, frontAttachment: null, rearAttachment: null, startedAt: 0, endsAt: 0, worker: { hired: false, rank: 1, builtCount: 0 } },
      { id: 1, unlocked: false, status: "idle", tractor: null, frontAttachment: null, rearAttachment: null, startedAt: 0, endsAt: 0, worker: { hired: false, rank: 1, builtCount: 0 } }
    ]
  };
}


function getLine(lineId = activeWorkshopId) {
  return lines[lineId] || lines["line-1"];
}

function getLineModel(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  return TRACTOR_MODELS[line?.modelId] || TRACTOR_MODELS["svtz-310"];
}

let messageTimeout = null;
function showMessage(text) {
  const el = document.getElementById("message");
  if (!el) return;
  if (el.parentElement !== document.body) document.body.appendChild(el);
  el.textContent = text;
  const isError = typeof text === "string" && (text.startsWith("⚠️") || text.startsWith("🚫"));
  el.style.background = isError ? "rgba(153, 27, 27, 0.98)" : "";
  el.style.borderColor = isError ? "#f87171" : "";
  el.style.color = isError ? "#fecaca" : "";
  el.hidden = false;
  if (messageTimeout) clearTimeout(messageTimeout);
  messageTimeout = setTimeout(() => { el.hidden = true; }, 4200);
}
