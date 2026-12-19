/* ================= 1. СПРАВОЧНИК ДЕТАЛЕЙ ПО ПОСТАМ СБОРКИ ================= */
const partsCatalog = {
  cabFrame:    { name: "Каркас кабины",        post: 0, icon: "🏗️", price: 65 },
  cabGlass:    { name: "Остекление кабины",    post: 0, icon: "🪟", price: 45 },
  cabInterior: { name: "Приборная панель",     post: 0, icon: "🎛️", price: 50 },

  engineStd:   { name: "Дизель «Молот-4Ц»",    post: 1, icon: "⚙️", price: 140 },
  engineHeavy: { name: "Дизель «Грохот-V8»",   post: 1, icon: "🔥", price: 290 },
  engineTitan: { name: "Дизель «Титан-V12»",   post: 1, icon: "⚡", price: 520 },
  transStd:    { name: "КПП механическая",     post: 1, icon: "🔧", price: 95 },
  transHeavy:  { name: "КПП усиленная",        post: 1, icon: "⛓️", price: 195 },

  radiator:    { name: "Радиатор охлаждения",  post: 2, icon: "🌡️", price: 55 },
  hoodStd:     { name: "Капот стандартный",    post: 2, icon: "🛡️", price: 65 },
  hoodHeavy:   { name: "Капот усиленный",      post: 2, icon: "🦾", price: 130 },

  cabMounts:   { name: "Виброопоры кабины",    post: 3, icon: "🔩", price: 40 },

  wheelStd:    { name: "Колесо стандартное",   post: 4, icon: "🛞", price: 45 },
  wheelWide:   { name: "Колесо широкое",       post: 4, icon: "🚜", price: 85 },
  wheelTitan:  { name: "Колесо карьерное 6×6", post: 4, icon: "🛞", price: 135 },
  trackBelt:   { name: "Гусеничная лента",     post: 4, icon: "🔗", price: 240 },
  fenderStd:   { name: "Крыло стандартное",    post: 4, icon: "📐", price: 30 },
  fenderWide:  { name: "Крыло усиленное",      post: 4, icon: "🛡️", price: 55 }
};

/* ================= 2. 5 МОДЕЛЕЙ ТРАКТОРОВ ЧТМЗ И ИХ СБОРОЧНЫЕ ЛИНИИ ================= */
const TRACTOR_MODELS = {
  "chlmz-310": {
    id: "chlmz-310", lineId: "line-1", name: "ЧТМЗ-310 «Трудяга»", subtitle: "Базовый колёсный работяга",
    unlockLevel: 1, lineUnlockCost: 0, sellPrice: 1340, xpReward: 120, paintDuration: 11000,
    postRecipes: [
      { cabFrame: 1, cabGlass: 1, cabInterior: 1 }, { engineStd: 1, transStd: 1 },
      { radiator: 1, hoodStd: 1 }, { cabMounts: 2 }, { wheelStd: 4, fenderStd: 2 }
    ],
    visual: { primerColor: "#5c6670", paintedColor: "#c93828", stripeColor: "#f0be59", rimColor: "#d99e2b", chassisType: "wheels_unequal", hasSafetyCage: false }
  },
  "chlmz-310.1": {
    id: "chlmz-310.1", lineId: "line-2", name: "ЧТМЗ-310.1 «Бурлак»", subtitle: "Усиленный промышленный тягач",
    unlockLevel: 5, lineUnlockCost: 3200, sellPrice: 1920, xpReward: 210, paintDuration: 13000,
    postRecipes: [
      { cabFrame: 1, cabGlass: 1, cabInterior: 1 }, { engineStd: 1, transHeavy: 1 },
      { radiator: 1, hoodHeavy: 1 }, { cabMounts: 2 }, { wheelWide: 4, fenderWide: 2 }
    ],
    visual: { primerColor: "#5c6670", paintedColor: "#d9821e", stripeColor: "#1c2226", rimColor: "#e6be6a", chassisType: "wheels_unequal_heavy", hasSafetyCage: false }
  },
  "chlmz-320": {
    id: "chlmz-320", lineId: "line-3", name: "ЧТМЗ-320 «Тайголом»", subtitle: "Тяжёлый равноколёсный лесовоз",
    unlockLevel: 15, lineUnlockCost: 8500, sellPrice: 3150, xpReward: 360, paintDuration: 15000,
    postRecipes: [
      { cabFrame: 1, cabGlass: 1, cabInterior: 1 }, { engineHeavy: 1, transHeavy: 1 },
      { radiator: 1, hoodHeavy: 1 }, { cabMounts: 2 }, { wheelWide: 4, fenderWide: 2 }
    ],
    visual: { primerColor: "#5c6670", paintedColor: "#2d6e43", stripeColor: "#e6be6a", rimColor: "#d99e2b", chassisType: "wheels_equal_large", hasSafetyCage: true }
  },
  "chlmz-410g": {
    id: "chlmz-410g", lineId: "line-4", name: "ЧТМЗ-410Г «Мамонт»", subtitle: "Гусеничный покоритель болот",
    unlockLevel: 25, lineUnlockCost: 18500, sellPrice: 4850, xpReward: 580, paintDuration: 18000,
    postRecipes: [
      { cabFrame: 1, cabGlass: 1, cabInterior: 1 }, { engineHeavy: 1, transHeavy: 1 },
      { radiator: 1, hoodHeavy: 1 }, { cabMounts: 2 }, { trackBelt: 2, fenderWide: 2 }
    ],
    visual: { primerColor: "#5c6670", paintedColor: "#2b5b84", stripeColor: "#f0be59", rimColor: "#cfd8dc", chassisType: "crawler_tracks", hasSafetyCage: true }
  },
  "chlmz-500": {
    id: "chlmz-500", lineId: "line-5", name: "ЧТМЗ-500 «Титановоз»", subtitle: "Сверхтяжёлый карьерный гигант 6×6",
    unlockLevel: 38, lineUnlockCost: 42000, sellPrice: 7600, xpReward: 920, paintDuration: 21000,
    postRecipes: [
      { cabFrame: 1, cabGlass: 1, cabInterior: 1 }, { engineTitan: 1, transHeavy: 1 },
      { radiator: 1, hoodHeavy: 1 }, { cabMounts: 2 }, { wheelTitan: 6, fenderWide: 3 }
    ],
    visual: { primerColor: "#5c6670", paintedColor: "#b8860b", stripeColor: "#1e293b", rimColor: "#f8fafc", chassisType: "wheels_6x6", hasSafetyCage: true }
  }
};

const WORKSHOPS_CONFIG = [
  { id: "line-1", modelId: "chlmz-310" },
  { id: "line-2", modelId: "chlmz-310.1" },
  { id: "line-3", modelId: "chlmz-320" },
  { id: "line-4", modelId: "chlmz-410g" },
  { id: "line-5", modelId: "chlmz-500" }
];
/* ================= 3. ПРОГРЕССИЯ 100 УРОВНЕЙ, ПРОФИЛЬ, ДЕВИЗЫ И ДОСТИЖЕНИЯ ================= */
const PLAYER_LEVEL_CONFIG = {
  maxLevel: 100,
  baseXp: 420,
  growthFactor: 1.095,
  buildXpShare: 0.30,
  sellXpShare: 0.70,
  noDefectBonus: 1.25,
  baseLevelReward: 320,
  rewardGrowthFactor: 1.075
};
const BALANCE_REWORK_CONFIG = {
  softCapLevel: 5,
  postCapGrowthFactor: 1.155,
  postCapFlatXpPerLvl: 220,
  dailyFullXpTractors: 12,
  overtimeXpMultiplier: 0.50,
  brigadeBonusShare: 0.15
};

const RND_UPGRADES_CONFIG = {
  fastPaint: {
    id: "fastPaint",
    name: "🧪 Спецэмали быстрой сушки",
    desc: "Ускоряет малярную камеру на всех линиях на 10% за уровень",
    maxLevel: 5,
    costs: Array.of(8500, 22000, 52000, 115000, 240000),
    unlockLevels: Array.of(6, 12, 18, 26, 48),
    bonusPerLvl: 0.10
  },
  hardBearings: {
    id: "hardBearings",
    name: "🛡️ Усиленные подшипники конвейера",
    desc: "Снижает износ оборудования линий на 14% за уровень",
    maxLevel: 5,
    costs: Array.of(9500, 25000, 58000, 130000, 270000),
    unlockLevels: Array.of(7, 13, 20, 28, 52),
    bonusPerLvl: 0.14
  },
  contractQuotas: {
    id: "contractQuotas",
    name: "🏛️ Представительство в Минпромторге",
    desc: "Открывает +1 дополнительный слот активных контрактов",
    maxLevel: 3,
    costs: Array.of(18000, 75000, 195000),
    unlockLevels: Array.of(9, 22, 45),
    bonusPerLvl: 1
  },
  otkScanner: {
    id: "otkScanner",
    name: "🔬 Лазерный стенд диагностики ОТК",
    desc: "Ускоряет проверку на стенде ОТК на 12% за уровень",
    maxLevel: 4,
    costs: Array.of(11000, 32000, 82000, 185000),
    unlockLevels: Array.of(8, 15, 24, 44),
    bonusPerLvl: 0.12
  }
};

const DIRECTOR_AVATARS = ["👨‍💼", "👷‍♂️", "👩‍🔧", "🧑‍🏭", "🎖️", "🦊"];

const RANDOM_DIRECTOR_NICKS = [
  "Иваныч ЧТМЗ",
  "Красный Директор",
  "Шеф-Механик",
  "Северный Зубр",
  "Мастер Чугуна",
  "Хозяин Конвейера"
];

const FACTORY_MOTTOS = [
  "Главное — покрасить в красный, тогда точно поедет!",
  "Брак не считается, если его вовремя подкрутил слесарь!",
  "Соберём пятилетку с помощью кувалды, смекалки и кирзачей!",
  "Суровый чугунский сплав: не заведётся — так напугает!",
  "Наши тракторы не ломаются — они просто требуют ТО!",
  "План горит, погрузчик мчит, директор богатеет!"
];
const DIRECTOR_TITLES = [
  { minLvl: 1,  title: "Стажёр-управленец" },
  { minLvl: 5,  title: "Начальник сборочного цеха" },
  { minLvl: 15, title: "Главный инженер ЧТМЗ" },
  { minLvl: 30, title: "Директор тракторного завода" },
  { minLvl: 50, title: "Генеральный конструктор" },
  { minLvl: 75, title: "Заслуженный машиностроитель" },
  { minLvl: 95, title: "Легенда чугунской индустрии" }
];
const ACHIEVEMENTS_CONFIG = [
  { id: "built_total", icon: "🚜", name: "Конвейерный гигант", desc: "Собрано тракторов на линиях завода", statKey: "totalBuilt", tiers: Array.of(1, 10, 35, 100), rewards: Array.of(250, 900, 3200, 12000) },
  { id: "otk_clean", icon: "⭐", name: "Знак качества ЧТМЗ", desc: "Пройдено проверок ОТК без единого брака", statKey: "otkClean", tiers: Array.of(1, 8, 25, 75), rewards: Array.of(200, 800, 2800, 10000) },
  { id: "retrofitted", icon: "🔧", name: "Мастер спецоснастки", desc: "Дооснащено спецтехники навесным оборудованием", statKey: "totalRetrofitted", tiers: Array.of(1, 6, 20, 50), rewards: Array.of(300, 1100, 3800, 14000) },
  { id: "contracts_done", icon: "📑", name: "Надёжный поставщик", desc: "Выполнено коммерческих и госконтрактов", statKey: "contractsDone", tiers: Array.of(1, 5, 18, 50), rewards: Array.of(280, 1000, 3500, 13000) },
  { id: "revenue_total", icon: "💰", name: "Промышленный магнат", desc: "Суммарная выручка от продаж и контрактов", statKey: "totalRevenue", tiers: Array.of(5000, 25000, 100000, 500000), rewards: Array.of(400, 1500, 5000, 20000) },
  { id: "income_total", icon: "🎟️", name: "Открытый завод", desc: "Заработано на экскурсиях и сервисном центре", statKey: "totalIncomeEarned", tiers: Array.of(1000, 6000, 25000, 100000), rewards: Array.of(300, 1200, 4200, 16000) }
];

const definitions = [
  { name: "1. Сборка кабины",       short: "1. Кабина",       time: 13000 },
  { name: "2. Силовая установка",   short: "2. Двигатель",    time: 15000 },
  { name: "3. Охлаждение и капот",  short: "3. Охлаждение",   time: 12000 },
  { name: "4. Монтаж кабины",       short: "4. Монтаж каб.",  time: 13000 },
  { name: "5. Ходовая часть",       short: "5. Ходовая",      time: 14000 }
];

/* ================= 4. ТАЙМИНГИ КОНВЕЙЕРА, ХОДЬБЫ И ЛОГИСТИКИ ================= */
const SHOP_OFFSET_X = 360;
const AFTER_LINE_SHIFT = 160;
const MAX_TROLLEYS = 3;
const MAX_READY_CABINS = 4;

const TROLLEY_DELIVERY_DURATION = 6500;
const TROLLEY_RETURN_DURATION = 6200;
const TRACTOR_MOVE_DURATION = 3000;
const CABIN_TRANSFER_DURATION = 3200;

const FINAL_DRIVE_DOWN = 2800;
const FINAL_TEST = 6500;
const FINAL_DRIVE_UP = 2800;
const FINAL_GATE_OPEN = 900;
const FINAL_ENTER_PAINT = 2200;
const FINAL_GATE_CLOSE = 900;
const FINAL_PAINT = 11000;
const FINAL_PAINT_EXIT_OPEN = 900;
const FINAL_EXIT_PAINT = 2200;
const FINAL_PAINT_EXIT_CLOSE = 900;
const FINAL_APPROACH_EXIT = 1200;
const FINAL_EXIT_GATE_OPEN = 900;
const FINAL_EXIT = 2400;
const FINAL_EXIT_GATE_CLOSE = 900;

const INSPECTION_DURATION = 6000;
const REPAIR_WALK_DURATION = 6800;
const REPAIR_DURATION = 5200;
const INSPECTION_DEFECT_NAMES = [
  "Перекос каркаса кабины",
  "Утечка масла в силовой установке",
  "Негерметичность контура охлаждения",
  "Ослабление виброопор кабины",
  "Люфт ступицы / натяжения хода"
];

const BASE_FETCH_DURATION = 4200;
const BASE_UNLOAD_DURATION = 3600;
const TROLLEY_WORKER_RETURN_DURATION = 6500;
const DELIVERY_BASE_TIME = 5000;
const DELIVERY_PER_ITEM_TIME = 450;
const FORKLIFT_SPEED_PX_PER_SEC = 240;

/* ================= 5. КОНФИГУРАЦИИ ПЕРСОНАЛА И ОБОРУДОВАНИЯ ================= */
const WORKER_HIRE_COSTS = Array.of(0, 150, 190, 240, 300);
const workerIcons = ["🟢", "🔵", "🟣", "🟡"];

const RANK_CONFIG = {
  1: { title: "1 разряд (Ученик)",   speedFactor: 1.00, defectChance: 0.24, nextExp: 5,  upgradeCost: 260,  unlockLevel: 1 },
  2: { title: "2 разряд (Слесарь)",  speedFactor: 0.87, defectChance: 0.15, nextExp: 14, upgradeCost: 620,  unlockLevel: 3 },
  3: { title: "3 разряд (Мастер)",   speedFactor: 0.74, defectChance: 0.08, nextExp: 30, upgradeCost: 1350, unlockLevel: 11 },
  4: { title: "4 разряд (Эксперт)",  speedFactor: 0.62, defectChance: 0.03, nextExp: 0,  upgradeCost: 0,    unlockLevel: 42 }
};

const TOOL_CONFIG = {
  1: { name: "Ручной ключ",         icon: "🔧", speedFactor: 1.00, speedBonusText: "Базовая",   upgradeCost: 220,  unlockLevel: 1 },
  2: { name: "Пневмогайковёрт",     icon: "🔫", speedFactor: 0.84, speedBonusText: "+16%",      upgradeCost: 560,  unlockLevel: 5 },
  3: { name: "Электростенд",        icon: "⚡", speedFactor: 0.70, speedBonusText: "+30%",      upgradeCost: 1250, unlockLevel: 18 },
  4: { name: "Робот-манипулятор",   icon: "🤖", speedFactor: 0.56, speedBonusText: "+44%",      upgradeCost: 0,    unlockLevel: 40 }
};

const SHOES_CONFIG = {
  1: { name: "Кирзовые ботинки",    icon: "👢", walkFactor: 1.00, walkBonusText: "Базовая",    upgradeCost: 150,  unlockLevel: 1 },
  2: { name: "Рабочие полуботинки", icon: "👞", walkFactor: 0.82, walkBonusText: "+18%",       upgradeCost: 380,  unlockLevel: 2 },
  3: { name: "Облегчённые кроссы",  icon: "👟", walkFactor: 0.66, walkBonusText: "+34%",       upgradeCost: 850,  unlockLevel: 14 },
  4: { name: "Спецобувь с аморт.",  icon: "🦿", walkFactor: 0.50, walkBonusText: "+50%",       upgradeCost: 0,    unlockLevel: 35 }
};
const CRANE_CONFIG = {
  1: { name: "Ручная таль (1 lvl)",       speedFactor: 1.00, upgradeCost: 450,  unlockLevel: 1 },
  2: { name: "Электротельфер (2 lvl)",    speedFactor: 0.76, upgradeCost: 1100, unlockLevel: 7 },
  3: { name: "Скоростной мост (3 lvl)",   speedFactor: 0.58, upgradeCost: 2400, unlockLevel: 28 },
  4: { name: "Авто-кран кабины (4 lvl)",  speedFactor: 0.44, upgradeCost: 0,    unlockLevel: 45 }
};

const TROLLEY_CONFIG = {
  1: { name: "Ручная тележка (1 lvl)",    speedFactor: 1.00, upgradeCost: 380,  unlockLevel: 1 },
  2: { name: "Редукторный ход (2 lvl)",   speedFactor: 0.76, upgradeCost: 950,  unlockLevel: 4 },
  3: { name: "Электропривод (3 lvl)",     speedFactor: 0.58, upgradeCost: 2100, unlockLevel: 20 },
  4: { name: "Авто-платформа (4 lvl)",    speedFactor: 0.42, upgradeCost: 0,    unlockLevel: 45 }
};

const RACK_CONFIG = {
  1: { name: "Базовый стеллаж",           capacity: 12, upgradeCost: 340,  unlockLevel: 1 },
  2: { name: "Двухъярусный стеллаж",      capacity: 18, upgradeCost: 820,  unlockLevel: 3 },
  3: { name: "Усиленный стеллаж",         capacity: 26, upgradeCost: 1850, unlockLevel: 20 },
  4: { name: "Автоматический склад-пост", capacity: 38, upgradeCost: 0,    unlockLevel: 48 }
};

const WAREHOUSE_CONFIG = {
  1: { name: "Малый ангар",               capacity: 6,  upgradeCost: 550,  unlockLevel: 1 },
  2: { name: "Открытая площадка",         capacity: 12, upgradeCost: 1400, unlockLevel: 8 },
  3: { name: "Крытый терминал",           capacity: 20, upgradeCost: 3200, unlockLevel: 28 },
  4: { name: "Логистический хаб ЧТМЗ",    capacity: 32, upgradeCost: 0,    unlockLevel: 48 }
};
/* ================= 6. МАСТЕР, БРИГАДИР, ТО И КАРИКАТУРНЫЕ ЗАКАЗЧИКИ ================= */
const MASTER_HIRE_COST = 650;
const MASTER_UNLOCK_LEVEL = 10;
const MASTER_CONFIG = {
  1: { name: "Стажёр-мастер (1 lvl)", walkSpeedPxPerSec: 90,  speedText: "Медленный обход", upgradeCost: 750,  unlockLevel: 10 },
  2: { name: "Сменный мастер (2 lvl)", walkSpeedPxPerSec: 135, speedText: "Средний обход",   upgradeCost: 1650, unlockLevel: 16 },
  3: { name: "Старший мастер (3 lvl)", walkSpeedPxPerSec: 190, speedText: "Быстрый обход",   upgradeCost: 3400, unlockLevel: 26 },
  4: { name: "Начальник смены (4 lvl)",walkSpeedPxPerSec: 260, speedText: "Максимальный",    upgradeCost: 0,    unlockLevel: 38 }
};

const FOREMAN_HIRE_COST = 550;
const FOREMAN_UNLOCK_LEVEL = 6;
const FOREMAN_CONFIG = {
  1: { title: "1 разряд (Помощник)", speedFactor: 1.20, modeText: "Ручной вызов",   upgradeCost: 650,  unlockLevel: 6 },
  2: { title: "2 разряд (Бригадир)", speedFactor: 1.02, modeText: "Ручной вызов",   upgradeCost: 1450, unlockLevel: 13 },
  3: { title: "3 разряд (Старший)",  speedFactor: 0.88, modeText: "Ручной вызов",   upgradeCost: 2900, unlockLevel: 22 },
  4: { title: "4 разряд (Авто)",     speedFactor: 0.75, modeText: "Авто-подмена",   upgradeCost: 0,    unlockLevel: 34 }
};

const WEAR_PER_TRACTOR = 10;
const PLANNED_MAINT_COST = 360;
const UNPLANNED_MAINT_PER_PERCENT = 6;

const CONTRACTS_CONFIG = { maxActive: 2, maxAvailable: 4, refreshIntervalMs: 120000 };

const CONTRACT_CUSTOMERS = [
  { name: "СПК «Заветы Урожая»",                  type: "commercial", minLevel: 1,  priceMultMin: 1.15, priceMultMax: 1.32, xpMult: 1.25, durationMs: null },
  { name: "ООО «СнегПоКоленоДорСтрой»",           type: "commercial", minLevel: 1,  priceMultMin: 1.18, priceMultMax: 1.36, xpMult: 1.28, durationMs: null },
  { name: "Колхоз «Светлый Путь в Тупик»",        type: "commercial", minLevel: 1,  priceMultMin: 1.14, priceMultMax: 1.30, xpMult: 1.22, durationMs: null },
  { name: "АРТЕЛЬ «ТяниТолкайСельхоз»",            type: "commercial", minLevel: 1,  priceMultMin: 1.20, priceMultMax: 1.38, xpMult: 1.30, durationMs: null },
  { name: "АО «КартошкаФриАгро»",                 type: "commercial", minLevel: 1,  priceMultMin: 1.16, priceMultMax: 1.35, xpMult: 1.26, durationMs: null },
  { name: "ЗАО «ЯмаНаЯмеАвтодор»",                type: "commercial", minLevel: 2,  priceMultMin: 1.22, priceMultMax: 1.42, xpMult: 1.32, durationMs: null },
  { name: "АО «ГлавТайгаЛесПром»",                type: "commercial", minLevel: 3,  priceMultMin: 1.26, priceMultMax: 1.46, xpMult: 1.36, durationMs: null },
  { name: "МУП «ГрязьИЛужи ЖКХ»",                 type: "state",      minLevel: 4,  priceMultMin: 1.35, priceMultMax: 1.56, xpMult: 1.48, durationMs: 480000 },
  { name: "Трест «БульдозерБезТормозов»",         type: "commercial", minLevel: 5,  priceMultMin: 1.28, priceMultMax: 1.50, xpMult: 1.40, durationMs: null },
  { name: "Госзаказ: ГлавАгроПромСнаб",           type: "state",      minLevel: 7,  priceMultMin: 1.42, priceMultMax: 1.65, xpMult: 1.58, durationMs: 540000 },
  { name: "ПМК «ПеньКолодаЛесоповал»",            type: "commercial", minLevel: 10, priceMultMin: 1.34, priceMultMax: 1.58, xpMult: 1.48, durationMs: null },
  { name: "Госзаказ: СеверМерзлотаТранс",         type: "state",      minLevel: 12, priceMultMin: 1.48, priceMultMax: 1.72, xpMult: 1.65, durationMs: 600000 },
  { name: "Концерн «БолотоходНеТонет»",           type: "commercial", minLevel: 18, priceMultMin: 1.40, priceMultMax: 1.66, xpMult: 1.55, durationMs: null },
  { name: "Госзаказ: ГлавТундраНефтеГазСтрой",    type: "state",      minLevel: 22, priceMultMin: 1.55, priceMultMax: 1.82, xpMult: 1.75, durationMs: 660000 },
  { name: "Госзаказ: АрктикРудаКарьерПром",       type: "state",      minLevel: 35, priceMultMin: 1.62, priceMultMax: 1.90, xpMult: 1.85, durationMs: 720000 }
];
/* ================= 7. ЦЕХ ДООСНАЩЕНИЯ, INCOME И ОБУЧЕНИЕ ================= */
const RETROFIT_CONFIG = {
  id: "retrofit", name: "Цех дооснащения", unlockLevel: 2, unlockCost: 2100, bay2UnlockLevel: 9, bay2UnlockCost: 3600,
  bayWorkerHireCosts: Array.of(280, 420), baseMountDuration: 18000,
  rackConfig: {
    1: { name: "Базовый стеллаж навески",   capacity: 8,  upgradeCost: 480,  unlockLevel: 2 },
    2: { name: "Усиленный стеллаж навески", capacity: 14, upgradeCost: 1150, unlockLevel: 17 },
    3: { name: "Кран-склад модулей",        capacity: 22, upgradeCost: 0,    unlockLevel: 36 }
  }
};

const ATTACHMENTS_CONFIG = {
  front_bucket:   { id: "front_bucket",   name: "Фронтальный ковш",   shortName: "Ковш",       slot: "front", icon: "🥄", price: 220, priceBonus: 620,  xpBonus: 55,  compatibleModels: ["chlmz-310", "chlmz-310.1"] },
  front_blade:    { id: "front_blade",    name: "Бульдозерный отвал", shortName: "Отвал",      slot: "front", icon: "🚜", price: 260, priceBonus: 720,  xpBonus: 65,  compatibleModels: ["chlmz-310", "chlmz-310.1", "chlmz-410g", "chlmz-500"] },
  front_log_grab: { id: "front_log_grab", name: "Лесной захват",      shortName: "Захват",     slot: "front", icon: "🌲", price: 680, priceBonus: 1850, xpBonus: 160, compatibleModels: ["chlmz-320", "chlmz-410g", "chlmz-500"] },
  rear_brush:     { id: "rear_brush",     name: "Коммунальная щётка", shortName: "Щётка",      slot: "rear",  icon: "🧹", price: 180, priceBonus: 510,  xpBonus: 45,  compatibleModels: ["chlmz-310", "chlmz-310.1"] },
  rear_excavator: { id: "rear_excavator", name: "Экскаваторный ковш", shortName: "Экскаватор", slot: "rear",  icon: "🦾", price: 540, priceBonus: 1480, xpBonus: 130, compatibleModels: ["chlmz-310.1", "chlmz-320"] },
  rear_winch:     { id: "rear_winch",     name: "Трелёвочная лебёдка",shortName: "Лебёдка",    slot: "rear",  icon: "⛓️", price: 620, priceBonus: 1700, xpBonus: 145, compatibleModels: ["chlmz-320", "chlmz-410g", "chlmz-500"] }
};

const EXCURSION_CONFIG = {
  1: { name: "Школьные экскурсии",   intervalMs: 110000, income: 75,  xp: 12, contractBonus: 0.00, cost: 550,  unlockLevel: 1 },
  2: { name: "Студенты техвузов",    intervalMs: 90000,  income: 150, xp: 24, contractBonus: 0.00, cost: 1450, unlockLevel: 8 },
  3: { name: "Делегации заказчиков", intervalMs: 75000,  income: 290, xp: 45, contractBonus: 0.05, cost: 3600, unlockLevel: 22 },
  4: { name: "Международный форум",  intervalMs: 60000,  income: 560, xp: 85, contractBonus: 0.10, cost: 8500, unlockLevel: 50 }
};

const SERVICE_CENTER_CONFIG = {
  intervalMs: 30000, perBuiltBonus: 2,
  levels: {
    1: { name: "Гарантийный пост (1 lvl)",     baseIncome: 35,  cost: 500,  unlockLevel: 1 },
    2: { name: "Сервисная служба (2 lvl)",      baseIncome: 85,  cost: 1400, unlockLevel: 12 },
    3: { name: "Региональный центр (3 lvl)",    baseIncome: 190, cost: 3500, unlockLevel: 30 },
    4: { name: "Федеральная сеть ЧТМЗ (4 lvl)", baseIncome: 410, cost: 8000, unlockLevel: 50 }
  }
};

const TUTORIAL_STEPS = [
  { id: 0, title: "ШАГ 1/10: СНАБЖЕНИЕ ЗАВОДА", mechanics: "Завод работает на покупных узлах и услугах. Все закупки деталей, найм персонала и развитие цехов проходят через отдел снабжения.", action: "👉 Нажмите на подсвеченную кнопку «🛒 Магазин» в правом верхнем углу." },
  { id: 1, title: "ШАГ 2/10: ФИНАНСОВАЯ ПОДУШКА (INCOME)", mechanics: "Сервисный центр ЧТМЗ приносит гарантированный пассивный доход каждую секунду. Это страхует завод от банкротства при поломках на старте.", action: "👉 В Магазине перейдите на вкладку «Развитие» и откройте «Сервисный центр ЧТМЗ (500 💰)»." },
  { id: 2, title: "ШАГ 3/10: ЗАКУПКА ДЕТАЛЕЙ С ЗАПАСОМ", mechanics: "Фура привозит детали с трассы, а погрузчик развозит их по стеллажам 1–5 постов. Закупим детали на 1 обучающий трактор, 2 самостоятельных и запасной радиатор на ремонт.", action: "👉 На вкладке «Запчасти» нажмите «+1 комплект» 3 раза, добавьте +1 Радиатор (итого 34 шт.) и нажмите «🚚 Заказать»." },
  { id: 3, title: "ШАГ 4/10: ПОСТ 1 — СБОРКА КАБИНЫ", mechanics: "На 1-м посту слесарь собирает кабину и отправляет её кран-балкой в накопитель (до 4 шт.). Для старта нужен нанятый слесарь и 3 детали на стеллаже.", action: "👉 Дождитесь разгрузки 1-го поста, нажмите на «1 ПОСТ» на сцене, наймите слесаря и запустите операцию." },
  { id: 4, title: "ШАГ 5/10: ПОСТ 2 — РЕЛЬСОВАЯ ТЕЛЕЖКА", mechanics: "Сборка шасси трактора ведётся на рельсовой тележке, которая движется вдоль 2–5 постов. Пустые тележки хранятся в отстойнике справа.", action: "👉 Нажмите на «2 ПОСТ» на сцене, наймите слесаря (150 💰) и нажмите «🚜 Подать пустую тележку»." },
  { id: 5, title: "ШАГ 6/10: ПОСТ 2 — СИЛОВАЯ УСТАНОВКА", mechanics: "Когда тележка подана, на неё монтируются дизель «Молот-4Ц» и механическая КПП — это основа будущего трактора ЧТМЗ-310 «Трудяга».", action: "👉 Нажмите «▶ Запустить операцию» в карточке 2-го поста." },
  { id: 6, title: "ШАГ 7/10: КОНВЕЙЕР ПОСТОВ 3, 4 И 5", mechanics: "На 3-м посту ставится радиатор и капот, на 4-м кран переносит готовую кабину с 1-го поста, а на 5-м монтируются колёса и крылья.", action: "👉 По очереди откройте Посты 3, 4 и 5, наймите слесарей и проведите трактор до съезда на ОТК." },
  { id: 7, title: "ШАГ 8/10: ОТК И УСТРАНЕНИЕ БРАКА", mechanics: "На испытательном стенде ОТК проверяет качество сборки. У новичка-слесаря на 3-м посту выявлен брак радиатора — для ремонта нужна 1 деталь со стеллажа поста.", action: "👉 Нажмите на Платформу ОТК (или кнопку «⚠️ ОТК: Брак!») и отправьте слесаря на ремонт." },
  { id: 8, title: "ШАГ 9/10: ПОКРАСОЧНАЯ КАМЕРА И СКЛАД", mechanics: "После ОТК трактор заезжает в малярную камеру, окрашивается в фирменный красный цвет ЧТМЗ и отправляется на склад готовой техники.", action: "👉 Дождитесь выезда окрашенного ЧТМЗ-310 «Трудяга» на склад." },
  { id: 9, title: "ШАГ 10/10: ПРОДАЖА И КОНТРАКТЫ", mechanics: "Готовый трактор можно сразу продать со Склада или выгодно сдать заказчику на Бирже контрактов с бонусом к цене и опыту.", action: "👉 Откройте «🏭 Склад» (или «📑 Контракты») и реализуйте свой первый ЧТМЗ-310 «Трудяга»!" }
];

const FACTORY_EVENTS_CONFIG = { minIntervalMs: 180000, maxIntervalMs: 240000, metalDiscountPercent: 0.25, metalDiscountDurationMs: 60000 };
/* ================= 8. ВЕРСИЯ ИГРЫ, CHANGELOG, ЛИГИ И УТИЛИТЫ ВРЕМЕНИ ================= */
/* AUTO_CHANGELOG_START */
const GAME_CHANGELOG = [
  {
    "version": "beta v1.1.14",
    "date": "19.12.2026",
    "title": "Feat: умный мастер цеха, пошаговые экскурсии и полный перевод на 8 языков",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "⚖️ Обновлён баланс производства, награды и прогрессия уровней директора.",
      "🎨 Улучшена графика, детализация моделей и анимация сборочного цеха."
    ]
  },
  {
    "version": "beta v1.1.13",
    "date": "16.12.2026",
    "title": "Feat: 4-направленная анимация персонала и полная поддержка 8 языков",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "🎨 Улучшена графика, детализация моделей и анимация сборочного цеха.",
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.12",
    "date": "13.12.2026",
    "title": "Плановое обновление, баланс и оптимизация ЧТМЗ 1974",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "⚙️ Внесены технические улучшения и оптимизация стабильности работы завода."
    ]
  },
  {
    "version": "beta v1.1.11",
    "date": "13.12.2026",
    "title": "Улучшение интерфейса и удобства управления заводом",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.10",
    "date": "13.12.2026",
    "title": "Feat: добавлен вход по скопированной ссылке из письма для ярлыка iOS",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.9",
    "date": "13.12.2026",
    "title": "Плановое обновление, баланс и оптимизация ЧТМЗ 1974",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.8",
    "date": "13.12.2026",
    "title": "Плановое обновление, баланс и оптимизация ЧТМЗ 1974",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "⚙️ Внесены технические улучшения и оптимизация стабильности работы завода."
    ]
  },
  {
    "version": "beta v1.1.7",
    "date": "13.12.2026",
    "title": "Улучшение интерфейса и удобства управления заводом",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "🎨 Улучшена графика, детализация моделей и анимация сборочного цеха."
    ]
  },
  {
    "version": "beta v1.1.6",
    "date": "13.12.2026",
    "title": "Улучшение интерфейса и удобства управления заводом",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.5",
    "date": "12.12.2026",
    "title": "Feat: облачные сохранения, вход по Email-коду и поддержка игровых площадок",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.4",
    "date": "12.12.2026",
    "title": "Feat: Золотые Червонцы, вкладки Бустеры и VIP, Госбанк и рекламный блок ПромТВ",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "⚖️ Обновлён баланс производства, награды и прогрессия уровней директора.",
      "📑 Обновлена система генерации, сортировки и выполнения контрактов на бирже.",
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.3",
    "date": "11.12.2026",
    "title": "Feat: 5-я линия ЧТМЗ-500 «Титановоз» 6×6, пакетные контракты и баланс 100 уровня",
    "isMajor": false,
    "autoGenerated": true,
    "items": [
      "⚖️ Обновлён баланс производства, награды и прогрессия уровней директора.",
      "📑 Обновлена система генерации, сортировки и выполнения контрактов на бирже.",
      "🎨 Улучшена графика, детализация моделей и анимация сборочного цеха.",
      "🖥️ Улучшено оформление интерфейса, индикаторы цехов и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.2",
    "date": "10.12.2026",
    "title": "Предрелизный баланс и 5-я линия «Титановоз»",
    "isMajor": true,
    "autoGenerated": true,
    "items": [
      "⚙️ Внесены технические улучшения и оптимизация стабильности работы завода.",
      "🔍 Улучшена логика проверки и ремонта техники на стенде ОТК.",
      "📑 Обновлена система генерации и выполнения контрактов на бирже.",
      "🎨 Улучшена графика, детализация и анимация сборочного цеха.",
      "🖥️ Улучшено оформление интерфейса и удобство игровых окон."
    ]
  },
  {
    "version": "beta v1.1.0",
    "date": "09.12.2026",
    "title": "Онлайн-таблица лидеров, смена ника и ночной дежурный",
    "isMajor": true,
    "items": [
      "🌐 Запущен живой онлайн-рейтинг среди реальных игроков ЧТМЗ: соревнуйтесь с другими директорами в 4 цеховых лигах!",
      "✏️ В «Личном деле директора» добавлен редактор позывного (ника) и смена портрета.",
      "🌙 Внедрён прогрессивный ночной офлайн-доход (до 8 часов) с ростом лимита до 15 000 💰."
    ]
  }
];
/* AUTO_CHANGELOG_END */

const GAME_VERSION = GAME_CHANGELOG[0]?.version || "beta v1.1.2";
const HYBRID_ACTIONS_CONFIG = {
  doubleOffline: { id: "doubleOffline", chervontsyCost: 8 },
  instantTruck:  { id: "instantTruck",  chervontsyCost: 4 },
  chefRepair:    { id: "chefRepair",    chervontsyCost: 6 }
};

const BANK_AD_PACKS_CONFIG = [
  {
    id: "adChervontsy",
    icon: "🪙",
    name: "Дотация на червонцы",
    desc: "+5 🪙 в казну директора за просмотр ролика",
    dailyLimit: 3,
    chervontsyReward: 5,
    hoursOfflineReward: 0,
    partsCount: 0
  },
  {
    id: "adBudget",
    icon: "💰",
    name: "Аванс на запчасти",
    desc: "Пополнение бюджета завода на 1 час офлайн-дохода",
    dailyLimit: 3,
    chervontsyReward: 0,
    hoursOfflineReward: 1,
    partsCount: 0
  },
  {
    id: "adSupplyBox",
    icon: "📦",
    name: "Резервный ящик снабжения",
    desc: "10 случайных ходовых деталей на склад и +2 🪙",
    dailyLimit: 3,
    chervontsyReward: 2,
    hoursOfflineReward: 0,
    partsCount: 10
  }
];

const BANK_EXCHANGE_PACKS_CONFIG = [
  {
    id: "exchSmall",
    icon: "💵",
    name: "Оборотный транш",
    badge: "",
    chervontsyCost: 15,
    hoursOfflineReward: 1
  },
  {
    id: "exchMedium",
    icon: "💼",
    name: "Фонд модернизации",
    badge: "+12%",
    chervontsyCost: 40,
    hoursOfflineReward: 3
  },
  {
    id: "exchLarge",
    icon: "🏦",
    name: "Государственный резерв",
    badge: "+25%",
    chervontsyCost: 90,
    hoursOfflineReward: 7.5
  }
];

const BANK_IAP_PACKS_CONFIG = [
  {
    id: "iap_chervontsy_60",
    icon: "👛",
    name: "Кошелёк мастера",
    badge: "",
    chervontsyAmount: 60,
    priceRub: 49,
    priceLabel: "49 ₽"
  },
  {
    id: "iap_chervontsy_160",
    icon: "🔐",
    name: "Сейф начальника цеха",
    badge: "ХИТ",
    chervontsyAmount: 160,
    priceRub: 119,
    priceLabel: "119 ₽"
  },
  {
    id: "iap_chervontsy_420",
    icon: "👑",
    name: "Золотой запас директора",
    badge: "ВЫГОДА +30%",
    chervontsyAmount: 420,
    priceRub: 249,
    priceLabel: "249 ₽"
  }
];


const LEADERBOARD_LEAGUES = [
  { id: "bronze", name: "Бронзовый стапель", icon: "🥉", minLvl: 1,  maxLvl: 10 },
  { id: "steel",  name: "Стальной конвейер", icon: "🥈", minLvl: 11, maxLvl: 25 },
  { id: "iron",   name: "Чугунный гигант",   icon: "🥇", minLvl: 26, maxLvl: 50 },
  { id: "elite",  name: "Элита ЧТМЗ",        icon: "💎", minLvl: 51, maxLvl: 100 }
];
const LEADERBOARD_WEIGHTS = { level: 1200, built: 45, retrofitted: 90, otkClean: 50, contracts: 75 };

function formatTime(ms) {
  const totalSec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return min > 0 ? `${min}м ${String(sec).padStart(2, "0")}с` : `${sec} с`;
}
function durationText(ms) { return formatTime(ms); }
/* ================= 9. ЗОЛОТЫЕ ЧЕРВОНЦЫ, VIP, БУСТЕРЫ И ГОСБАНК ================= */
const CHERVONTSY_REWARDS_CONFIG = {
  levelUpBase: 2,
  levelUpMilestone5: 10,
  dailyPlanComplete: 5,
  stateContractMin: 3,
  stateContractMax: 8
};

const VIP_UPGRADES_CONFIG = {
  goldenPass: {
    id: "goldenPass",
    icon: "🎫",
    name: "Золотой пропуск подрядчика",
    desc: "+1 слот активных контрактов и +15% времени на срочные госзаказы",
    cost: 80
  },
  exportLivery: {
    id: "exportLivery",
    icon: "🎨",
    name: "Экспортная ливрея ЧТМЗ",
    desc: "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов",
    cost: 90
  },
  otkTolerance: {
    id: "otkTolerance",
    icon: "🔬",
    name: "Инженерный допуск ОТК",
    desc: "Снижает базовый шанс производственного брака на всех постах на 35%",
    cost: 100
  },
  nightShift24h: {
    id: "nightShift24h",
    icon: "🌙",
    name: "Круглосуточная вахта (24ч)",
    desc: "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов",
    cost: 120
  },
  autoSupply: {
    id: "autoSupply",
    icon: "📦",
    name: "Автоснабжение цеха",
    desc: "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)",
    cost: 140
  }
};

const BOOSTERS_CONFIG = {
  rushShift: {
    id: "rushShift",
    icon: "⚡",
    name: "Ударная смена (15 мин)",
    desc: "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%",
    durationMs: 15 * 60 * 1000,
    chervontsyCost: 8,
    allowAd: true
  },
  profitBoost: {
    id: "profitBoost",
    icon: "📈",
    name: "Премия Минпромторга (20 мин)",
    desc: "Увеличивает денежную выручку с продаж и контрактов на +25%",
    durationMs: 20 * 60 * 1000,
    chervontsyCost: 10,
    allowAd: true
  },
  xpBoost: {
    id: "xpBoost",
    icon: "🎓",
    name: "Двойной опыт наставника (20 мин)",
    desc: "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей",
    durationMs: 20 * 60 * 1000,
    chervontsyCost: 10,
    allowAd: true
  },
  emergencySupply: {
    id: "emergencySupply",
    icon: "🚚",
    name: "Аварийный спецрейс снабжения",
    desc: "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии",
    durationMs: 0,
    chervontsyCost: 6,
    allowAd: true
  },
  urgentStateOrder: {
    id: "urgentStateOrder",
    icon: "🏛️",
    name: "Срочный госзаказ на биржу",
    desc: "Обновляет биржу контрактов и добавляет выгодный государственный заказ",
    durationMs: 0,
    chervontsyCost: 5,
    allowAd: true
  }
};
/* ================= 10. ВАЛИДАЦИЯ И ЦЕНЗУРА ПОЗЫВНЫХ ДИРЕКТОРА ================= */
const BANNED_NICK_ROOTS = [
  "хуй", "хуе", "хуя", "хуи", "хул", "пизд", "еба", "ебл", "ебн", "ёб", "ебу", "ебт",
  "бля", "блат", "сук", "суч", "муд", "гандон", "гондон", "залуп", "шлюх", "педик",
  "пидор", "пидар", "пидр", "дроч", "сперм", "член", "жоп", "говн", "дерьм", "мраз",
  "твар", "уеб", "уёб", "долбоеб", "долбоёб", "нах", "пох", "хер", "даун", "дебил",
  "идиот", "лох", "чмо", "гнид", "падл", "урод", "сволоч", "fuck", "shit", "bitch",
  "dick", "cock", "pussy", "whore", "slut", "nigger", "niga", "faggot", "pidor", "pidar", "eblan", "suka", "blya"
];

const RESERVED_NICK_WORDS = ["директор чтмз", "admin", "админ", "moderator", "модератор", "support", "поддержка", "разработчик", "developer"];

function normalizeNickForFilter(str) {
  const map = {
    a: "а", "@": "а", e: "е", "ё": "е", o: "о", "0": "о", p: "р", c: "с", "$": "с",
    x: "х", y: "у", k: "к", m: "м", t: "т", h: "н", b: "в", "3": "з", "6": "б", "4": "ч", u: "у", i: "и"
  };
  return str.toLowerCase()
    .replace(/[^a-zа-яё0-9@$]/g, "")
    .split("")
    .map(ch => map[ch] || ch)
    .join("");
}

function validatePlayerNickname(rawNick) {
  const clean = (rawNick || "").trim().replace(/\s+/g, " ").slice(0, 20);
  if (clean.length < 3) {
    return { ok: false, error: "⚠️ Это неподходящий ник: длина должна быть от 3 символов!" };
  }
  if (!/[a-zA-Zа-яА-ЯёЁ]/.test(clean)) {
    return { ok: false, error: "⚠️ Это неподходящий ник: укажите хотя бы одну букву!" };
  }
  const lower = clean.toLowerCase();
  const compactLower = lower.replace(/[^a-zа-яё0-9]/g, "");
  const normalized = normalizeNickForFilter(clean);

  if (RESERVED_NICK_WORDS.some(w => lower.includes(w))) {
    return { ok: false, error: "⚠️ Это неподходящий ник: имя зарезервировано системой." };
  }
  if (typeof RANDOM_DIRECTOR_NICKS !== "undefined" && RANDOM_DIRECTOR_NICKS.some(n => n.toLowerCase() === lower)) {
    return { ok: false, error: "⚠️ Это неподходящий ник: придумайте свой уникальный позывной!" };
  }
  if (BANNED_NICK_ROOTS.some(root => normalized.includes(root) || compactLower.includes(root))) {
    return { ok: false, error: "🚫 Это неподходящий ник! Введите корректный позывной." };
  }
  return { ok: true, clean };
}
