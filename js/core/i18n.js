// js/core/i18n.js — Полная мультиязычность (8 языков) и окно выбора языка ЧТМЗ
const SUPPORTED_LANGUAGES = [
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "tr", label: "Türkçe", flag: "🇹🇷" },
  { code: "pt", label: "Português", flag: "🇧🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" }
];

const I18N_STORAGE_KEY = "chtmz_game_lang_v1";
const I18N_PHRASES = { en: {}, zh: {}, es: {}, de: {}, tr: {}, pt: {}, ar: {} };
const I18N_PATTERNS = [
  [/ЛИНИЯ\s*№(\d+)/g, { en: "LINE #$1", zh: "第$1产线", es: "LÍNEA #$1", de: "LINIE #$1", tr: "HAT #$1", pt: "LINHA #$1", ar: "الخط #$1" }],
  [/(\d+(?:\.\d+)?)\/с(?![а-яё])/gi, { en: "$1/s", zh: "$1/秒", es: "$1/s", de: "$1/s", tr: "$1/sn", pt: "$1/s", ar: "$1/ث" }],
  [/(\d+)\s*ур\./g, { en: "$1 lvl", zh: "$1 级", es: "nv. $1", de: "St. $1", tr: "$1 sv.", pt: "nv. $1", ar: "مستوى $1" }],
  [/(\d+)\s*разряд/g, { en: "Rank $1", zh: "$1 级工", es: "Grado $1", de: "Rang $1", tr: "$1. Derece", pt: "Grau $1", ar: "الدرجة $1" }],
  [/(\d+)\s*р\./g, { en: "R$1", zh: "$1级", es: "N$1", de: "R$1", tr: "$1.D", pt: "N$1", ar: "ر$1" }],
  [/(\d+)\s*шт\./g, { en: "$1 pcs", zh: "$1 件", es: "$1 uds.", de: "$1 Stk.", tr: "$1 adet", pt: "$1 un.", ar: "قطعة $1" }],
  [/(\d+)\s*маш\./g, { en: "$1 units", zh: "$1 辆", es: "$1 uds.", de: "$1 Fzg.", tr: "$1 araç", pt: "$1 un.", ar: "وحدة $1" }],
  [/(\d+)\s*очк\./g, { en: "$1 pts", zh: "$1 分", es: "$1 pts", de: "$1 Pkt.", tr: "$1 puan", pt: "$1 pts", ar: "نقطة $1" }],
  [/\((\d+\/\d+)\s*смен\)/g, { en: "($1 shifts)", zh: "($1 班次)", es: "($1 turnos)", de: "($1 Schichten)", tr: "($1 vardiya)", pt: "($1 turnos)", ar: "($1 مناوبات)" }],
  [/(\d+)\s*смен/g, { en: "$1 shifts", zh: "$1 班次", es: "$1 turnos", de: "$1 Schichten", tr: "$1 vardiya", pt: "$1 turnos", ar: "($1 مناوبات)" }],
  [/Смена\s*№(\d+)/g, { en: "Shift #$1", zh: "第 $1 班", es: "Turno #$1", de: "Schicht #$1", tr: "Vardiya #$1", pt: "Turno #$1", ar: "مناوبة #$1" }],
  [/\bД\.(\d+)\b/g, { en: "D.$1", zh: "第$1天", es: "D.$1", de: "T.$1", tr: "G.$1", pt: "D.$1", ar: "ي.$1" }],
  [/(\d+)м\s*(\d+)с/g, { en: "$1m $2s", zh: "$1分$2秒", es: "$1m $2s", de: "$1m $2s", tr: "$1d $2s", pt: "$1m $2s", ar: "$1د $2ث" }],
  [/(\d+)д\s*(\d+)ч/g, { en: "$1d $2h", zh: "$1天$2小时", es: "$1d $2h", de: "$1T $2Std", tr: "$1g $2sa", pt: "$1d $2h", ar: "$1ي $2س" }],
  [/(\d+)\s*мин/g, { en: "$1 min", zh: "$1 分钟", es: "$1 min", de: "$1 Min.", tr: "$1 dk", pt: "$1 min", ar: "$1 دقيقة" }],
  [/(\d+)\s*сек/g, { en: "$1 sec", zh: "$1 秒", es: "$1 seg", de: "$1 Sek.", tr: "$1 sn", pt: "$1 seg", ar: "$1 ثانية" }],
  [/(\d+)\s*с(?![а-яё])/gi, { en: "$1 s", zh: "$1 秒", es: "$1 s", de: "$1 s", tr: "$1 sn", pt: "$1 s", ar: "$1 ث" }],
  [/(\d+(?:\.\d+)?)\s*ч(?![а-яё])/gi, { en: "$1 h", zh: "$1 小时", es: "$1 h", de: "$1 Std.", tr: "$1 sa", pt: "$1 h", ar: "$1 س" }],
  [/ШАГ\s*(\d+)\/(\d+):/g, { en: "STEP $1/$2:", zh: "步骤 $1/$2：", es: "PASO $1/$2:", de: "SCHRITT $1/$2:", tr: "ADIM $1/$2:", pt: "PASSO $1/$2:", ar: "الخطوة $1/$2:" }]
];

function getGameLanguage() {
  const saved = localStorage.getItem(I18N_STORAGE_KEY);
  if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) return saved;
  const nav = (navigator.language || "ru").slice(0, 2).toLowerCase();
  return SUPPORTED_LANGUAGES.some(l => l.code === nav) ? nav : "ru";
}

function translateText(raw) {
  if (!raw || typeof raw !== "string") return raw;
  const lang = getGameLanguage();
  if (lang === "ru") return raw;
  const dict = I18N_PHRASES[lang];
  if (!dict) return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  if (dict[trimmed]) return raw.replace(trimmed, dict[trimmed]);
  if (!dict._sortedKeys) {
    dict._sortedKeys = Object.keys(dict).filter(k => k !== "_sortedKeys").sort((a, b) => b.length - a.length);
  }
  let res = raw;
  for (const k of dict._sortedKeys) {
    if (res.includes(k)) res = res.split(k).join(dict[k]);
  }
  for (const [rx, replMap] of I18N_PATTERNS) {
    if (replMap[lang] && rx.test(res)) res = res.replace(rx, replMap[lang]);
  }
  return res;
}

function t(key) {
  return translateText(key);
}
function translateNode(root) {
  if (!root || getGameLanguage() === "ru") return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const p = node.parentElement;
    if (!p || p.tagName === "SCRIPT" || p.tagName === "STYLE") continue;
    const val = node.nodeValue;
    if (!val || !/[А-Яа-яЁё]/.test(val)) continue;
    if (node._origRu === undefined) node._origRu = val;
    const tr = translateText(node._origRu);
    if (tr !== val) node.nodeValue = tr;
  }
  if (root.querySelectorAll) {
    root.querySelectorAll("[placeholder], [title], [aria-label]").forEach(el => {
      ["placeholder", "title", "aria-label"].forEach(attr => {
        const v = el.getAttribute(attr);
        if (v && /[А-Яа-яЁё]/.test(v)) {
          const origAttr = "data-orig-" + attr;
          if (!el.hasAttribute(origAttr)) el.setAttribute(origAttr, v);
          el.setAttribute(attr, translateText(el.getAttribute(origAttr)));
        }
      });
    });
  }
}

function renderLanguageModal() {
  const box = document.getElementById("languageListBody");
  if (!box) return;
  const cur = getGameLanguage();
  box.innerHTML = SUPPORTED_LANGUAGES.map(l => {
    const active = l.code === cur;
    return `<button type="button" class="${active ? "" : "secondary-btn"}" data-lang-pick="${l.code}" style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;font-weight:700;">
      <span>${l.flag} ${l.label}</span>
      <span>${active ? "✓" : ""}</span>
    </button>`;
  }).join("");
  box.querySelectorAll("[data-lang-pick]").forEach(btn => {
    btn.addEventListener("click", () => {
      applyGameLanguage(btn.getAttribute("data-lang-pick"));
      const modal = document.getElementById("languageModal");
      if (modal) modal.hidden = true;
    });
  });
}

function openLanguageModal() {
  const modal = document.getElementById("languageModal");
  if (!modal) return;
  renderLanguageModal();
  modal.hidden = false;
}

function restoreRussianTree(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    if (node._origRu !== undefined && node.nodeValue !== node._origRu) node.nodeValue = node._origRu;
  }
  if (root.querySelectorAll) {
    root.querySelectorAll("[data-orig-placeholder], [data-orig-title], [data-orig-aria-label]").forEach(el => {
      ["placeholder", "title", "aria-label"].forEach(attr => {
        const origAttr = "data-orig-" + attr;
        if (el.hasAttribute(origAttr)) el.setAttribute(attr, el.getAttribute(origAttr));
      });
    });
  }
}

let _isTranslatingMsg = false;
function installMessageTranslator() {
  if (_isTranslatingMsg) return;
  if (typeof window.setMessage === "function" && !window.setMessage._i18nWrapped) {
    const origSetMessage = window.setMessage;
    window.setMessage = function(text, isError) {
      return origSetMessage.call(this, translateText(text), isError);
    };
    window.setMessage._i18nWrapped = true;
  }
  const msgEl = document.getElementById("message");
  if (msgEl && getGameLanguage() !== "ru") {
    const raw = msgEl.textContent;
    if (raw && /[А-Яа-яЁё]/.test(raw)) {
      const tr = translateText(raw);
      if (tr !== raw) {
        _isTranslatingMsg = true;
        msgEl.textContent = tr;
        _isTranslatingMsg = false;
      }
    }
  }
}

let _i18nObserver = null;
function applyGameLanguage(langCode) {
  const code = SUPPORTED_LANGUAGES.some(l => l.code === langCode) ? langCode : getGameLanguage();
  localStorage.setItem(I18N_STORAGE_KEY, code);
  document.documentElement.lang = code;
  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
  const langBtn = document.getElementById("cycleLanguageBtn");
  if (langBtn) {
    langBtn._origRu = `🌐 Язык: ${langObj.label}`;
    langBtn.textContent = `${langObj.flag} ${langObj.label}`;
  }
  if (code === "ru") restoreRussianTree(document.body);
  else {
    translateNode(document.body);
    installMessageTranslator();
  }
  if (typeof render === "function") render();
}

Object.assign(I18N_PHRASES.en, {
  "Выбор языка / Language": "Choose Language", "Язык: Русский": "Language: English",
  "Магазин": "Shop", "Снабжение": "Supply Shop", "Склад завода ЧТМЗ": "CHTMZ Factory Warehouse",
  "Биржа контрактов и План дня": "Contracts Exchange & Daily Plan", "Личное дело директора ЧТМЗ": "CHTMZ Director Dossier",
  "Настройки цеха": "Workshop Settings", "Запчасти": "Spare Parts", "Персонал": "Staff", "Цеха": "Workshops", "Развитие": "R&D",
  "Бустеры и VIP": "Boosters & VIP", "Госбанк": "State Bank", "Готовая техника": "Finished Tractors",
  "Запасные детали": "Spare Parts", "Госконтракты": "State Contracts", "План дня": "Daily Plan",
  "Профиль": "Profile", "Табель 30 дн.": "30-Day Sheet", "Лидеры": "Leaders",
  "Статистика": "Statistics", "Достижения": "Achievements", "Что нового (журнал обновлений)": "What's New (Changelog)",
  "Звук цеха: ВКЛЮЧЁН": "Workshop Sound: ON", "Звук цеха: ВЫКЛЮЧЕН": "Workshop Sound: OFF",
  "Мелодия цеха: ВКЛЮЧЕНА": "Workshop Music: ON", "Мелодия цеха: ВЫКЛЮЧЕНА": "Workshop Music: OFF",
  "Пропустить обучение": "Skip Tutorial", "Обновить игру (сброс кэша)": "Update Game (Clear Cache)",
  "Начать игру заново": "Restart Game", "Войти": "Sign In", "Выйти": "Sign Out",
  "Облачное сохранение и перенос прогресса": "Cloud Save & Progress Transfer",
  "Площадка: Браузер (Web) • Вход без пароля по письму на почту": "Platform: Browser (Web) • Passwordless email login",
  "Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.": "Without cloud sync, progress is stored only in this browser and may be lost if cache is cleared. The developer is not responsible for unsaved local data.",
  "ПОСТ": "POST", "ПУСТО": "EMPTY", "Стеллаж:": "Rack:", "Кабин:": "Cabins:",
  "Сборка:": "Assembly:", "ОТК: Брак!": "QC: Defect!", "Доставка: разгрузка...": "Delivery: unloading...",
  "СБОРОЧНЫЙ ЦЕХ": "ASSEMBLY SHOP", "линия": "line", "МОДЕЛЬ:": "MODEL:"
});

Object.assign(I18N_PHRASES.en, {
  "ЧТМЗ-310 «Трудяга»": "CHTMZ-310 'Worker'", "Базовый колёсный работяга": "Base wheeled workhorse",
  "ЧТМЗ-310.1 «Бурлак»": "CHTMZ-310.1 'Burlak'", "Усиленный промышленный тягач": "Heavy-duty industrial tractor",
  "ЧТМЗ-320 «Тайголом»": "CHTMZ-320 'Taigolom'", "Тяжёлый равноколёсный лесовоз": "Heavy equal-wheel log skidder",
  "ЧТМЗ-410Г «Мамонт»": "CHTMZ-410G 'Mammoth'", "Гусеничный покоритель болот": "Tracked swamp conqueror",
  "ЧТМЗ-500 «Титановоз»": "CHTMZ-500 'Titanovoz'", "Сверхтяжёлый карьерный гигант 6×6": "Super-heavy 6x6 quarry giant",
  "Цех дооснащения": "Retrofit Workshop", "Установка ковшей, отвалов и лебёдок": "Buckets, blades & winches installation",
  "Перейти": "Switch", "Активен": "Active", "Купить": "Buy", "Заказать": "Order", "Улучшить": "Upgrade", "Нанять": "Hire",
  "Тракторокомплект:": "Tractor Kit:", "Добавить в корзину все детали на 1 машину": "Add all parts for 1 tractor to cart",
  "+1 комплект": "+1 kit", "Дефицит под активные контракты": "Shortage for active contracts",
  "Автоматически добрать недостающие детали для текущих заказов": "Auto-add missing parts for active orders",
  "Добрать": "Add missing", "Каркас кабины": "Cabin Frame", "Остекление кабины": "Cabin Glazing",
  "Приборная панель": "Dashboard", "Дизель «Молот-4Ц»": "Diesel 'Molot-4C'",
  "Дизель «Грохот-V8»": "Diesel 'Grohot-V8'", "Дизель «Титан-V12»": "Diesel 'Titan-V12'",
  "КПП механическая": "Manual Gearbox", "КПП усиленная": "Heavy-Duty Gearbox",
  "Радиатор охлаждения": "Cooling Radiator", "Капот стандартный": "Standard Hood", "Капот усиленный": "Reinforced Hood",
  "Виброопоры кабины": "Cabin Mounts", "Колесо стандартное": "Standard Wheel", "Колесо широкое": "Wide Wheel",
  "Колесо карьерное 6×6": "Quarry 6x6 Wheel", "Гусеничная лента": "Crawler Track",
  "Крыло стандартное": "Standard Fender", "Крыло усиленный": "Reinforced Fender",
  "Фронтальный ковш": "Front Bucket", "Бульдозерный отвал": "Bulldozer Blade", "Лесной захват": "Log Grapple",
  "Коммунальная щётка": "Utility Brush", "Экскаваторный ковш": "Excavator Bucket", "Трелёвочная лебёдка": "Skidding Winch",
  "[Ковш]": "[Bucket]", "[Отвал]": "[Blade]", "[Захват]": "[Grapple]", "[Щётка]": "[Brush]", "[Экскаватор]": "[Excavator]", "[Лебёдка]": "[Winch]",
  "Склад:": "Stock:", "Линия:": "Line:", "В корзине:": "In cart:", "Итого к оплате:": "Total due:",
  "Цена машины:": "Tractor price:", "Требуется:": "Required:", "сейчас": "now",
  "Активные контракты": "Active Contracts", "Доступные заказы": "Available Orders",
  "Отлично, в цех!": "Great, back to work!", "Сдать заказ": "Deliver Order", "Взять заказ": "Accept Order",
  "Сдать": "Deliver", "Взять": "Accept", "Срочный": "Urgent",
  "Срочный госзаказ": "Urgent State Order", "Коммерческий заказ": "Commercial Order",
  "СПК «Заветы Урожая»": "APC 'Harvest Legacy'", "ООО «СнегПоКоленоДорСтрой»": "LLC 'KneeDeepSnow RoadBuild'",
  "Колхоз «Светлый Путь в Тупик»": "Kolkhoz 'Bright Path to Dead-End'", "АРТЕЛЬ «ТяниТолкайСельхоз»": "Artel 'PushPull Agro'",
  "АО «КартошкаФриАгро»": "JSC 'FrenchFries Agro'", "ЗАО «ЯмаНаЯмеАвтодор»": "CJSC 'PotholeRoad Service'",
  "АО «ГлавТайгаЛесПром»": "JSC 'MainTaiga Timber'", "МУП «ГрязьИЛужи ЖКХ»": "MUP 'Mud & Puddles Utilities'",
  "Трест «БульдозерБезТормозов»": "Trust 'Brakeless Bulldozer'", "Госзаказ: ГлавАгроПромСнаб": "State Order: MainAgroSupply",
  "ПМК «ПеньКолодаЛесоповал»": "PMK 'StumpLog Logging'", "Госзаказ: СеверМерзлотаТранс": "State Order: NorthPermafrostTrans",
  "Концерн «БолотоходНеТонет»": "Concern 'Unsinkable SwampCrawler'", "Госзаказ: ГлавТундраНефтеГазСтрой": "State Order: TundraOilGasBuild",
  "Госзаказ: АрктикРудаКарьерПром": "State Order: ArcticOreQuarry",
  "Табель посещаемости директора": "Director Attendance Sheet",
  "Постоянный бонус передовика к выручке:": "Permanent top-worker revenue bonus:",
  "Юбилейные смены (7, 14, 21, 28, 30 дн.) дают +2% навсегда!": "Milestone shifts (7, 14, 21, 28, 30d) grant +2% forever!",
  "Поставьте отметку в табеле, чтобы забрать награду": "Sign the attendance sheet to claim your reward",
  "Расписаться": "Sign In", "Комплект": "Kit", "2 Модуля": "2 Modules", "Беспл. ТО": "Free Maint."
});
Object.assign(I18N_PHRASES.en, {
  "Ваша лига:": "Your league:", "Бронзовый стапель": "Bronze Slipway", "Стальной конвейер": "Steel Conveyor",
  "Чугунный гигант": "Cast-Iron Giant", "Элита ЧТМЗ": "CHTMZ Elite", "До конца пятилетки:": "5-Year Plan ends in:",
  "Онлайн-рейтинг": "Online Rating", "Пятилетка (7 дн.)": "5-Year Plan (7d)", "Зал Славы": "Hall of Fame",
  "Моя лига": "My League", "Все лиги": "All Leagues", "Индекс": "Index", "Уровень": "Level",
  "Выпуск": "Built", "Прибыль": "Profit", "(Вы)": "(You)",
  "Временные бустеры (Реклама или Червонцы)": "Temporary Boosters (Ad or Chervontsy)", "Реклама": "Ad",
  "Ударная смена (15 мин)": "Shock Shift (15 min)", "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%": "Disables equipment wear on all lines and boosts assembly speed by +15%",
  "Премия Минпромторга (20 мин)": "Ministry Bonus (20 min)", "Увеличивает денежную выручку с продаж и контрактов на +25%": "Increases cash revenue from sales and contracts by +25%",
  "Двойной опыт наставника (20 мин)": "Double Mentor XP (20 min)", "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей": "Doubles (×2) director XP and speeds up fitter rank progression",
  "Аварийный спецрейс снабжения": "Emergency Supply Run", "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии": "Instantly delivers a full parts kit for 1 tractor of the active line",
  "Срочный госзаказ на биржу": "Urgent State Order", "Обновляет биржу контрактов и добавляет выгодный государственный заказ": "Refreshes contract exchange and adds a lucrative state order",
  "Постоянные VIP-улучшения (навсегда)": "Permanent VIP Upgrades (Forever)",
  "Золотой пропуск подрядчика": "Golden Contractor Pass", "+1 слот активных контрактов и +15% времени на срочные госзаказы": "+1 active contract slot and +15% time for urgent state orders",
  "Экспортная ливрея ЧТМЗ": "CHTMZ Export Livery", "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов": "Premium paint and permanent +10% revenue bonus on all tractors",
  "Инженерный допуск ОТК": "QC Engineering Tolerance", "Снижает базовый шанс производственного брака на всех постах на 35%": "Reduces base manufacturing defect chance at all stations by 35%",
  "Круглосуточная вахта (24ч)": "24h Round-the-Clock Shift", "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов": "Increases max offline income calculation cap from 8 to 24 hours",
  "Автоснабжение цеха": "Workshop Auto-Supply", "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)": "Auto-orders a parts kit when stock hits zero (if enough 💰)",
  "Субсидии за рекламу (до 00:00)": "Ad Subsidies (until 00:00)", "сегодня": "today", "Смотреть": "Watch",
  "Дотация на червонцы": "Chervontsy Grant", "в казну директора за просмотр ролика": "to director's treasury for watching an ad",
  "Аванс на запчасти": "Spare Parts Advance", "Пополнение бюджета на": "Budget top-up by",
  "Резервный ящик снабжения": "Reserve Supply Crate", "случайных ходовых деталей на склад и": "random popular parts to warehouse and",
  "Обмен червонцев на бюджет": "Exchange Chervontsy for Budget", "В бюджет завода:": "To factory budget:", "дохода)": "income)",
  "Оборотный транш": "Working Tranche", "Фонд модернизации": "Modernization Fund", "Государственный резерв": "State Reserve",
  "Пополнение червонцев": "Top Up Chervontsy", "Кошелёк мастера": "Master's Wallet", "Сейф начальника цеха": "Shop Chief's Safe",
  "Золотой запас директора": "Director's Gold Reserve", "Мгновенное пополнение казны Золотых Червонцев": "Instant top-up of Golden Chervontsy treasury",
  "ХИТ": "HIT", "ВЫГОДА": "SAVE",
  "Выпущено машин": "Tractors Built", "Продано / сдано": "Sold / Delivered", "Дооснащено спецтехники": "Retrofitted Vehicles",
  "Контрактов закрыто": "Contracts Closed", "Выручка от продаж": "Sales Revenue", "Доход (income)": "Passive Income",
  "Затраты завода": "Factory Expenses", "Чистая прибыль": "Net Profit", "Проверок ОТК": "QC Inspections",
  "Сборка без брака": "Defect-Free Rate", "Устранено поломок": "Defects Repaired", "Проведено ТО": "Maintenance Done",
  "Конвейерный гигант": "Assembly Giant", "Собрано тракторов на линиях завода": "Tractors assembled on factory lines",
  "Знак качества ЧТМЗ": "CHTMZ Quality Mark", "Пройдено проверок ОТК без единого брака": "QC inspections passed without defects",
  "Мастер спецоснастки": "Retrofit Master", "Дооснащено спецтехники навесным оборудованием": "Special vehicles retrofitted with attachments",
  "Надёжный поставщик": "Reliable Supplier", "Выполнено коммерческих и госконтрактов": "Commercial & state contracts completed",
  "Промышленный магнат": "Industrial Tycoon", "Суммарная выручка от продаж и контрактов": "Total revenue from sales & contracts",
  "Открытый завод": "Open Factory", "Заработано на экскурсиях и сервисном центре": "Earned from tours & service center",
  "Без ранга": "Unranked", "Бронза": "Bronze", "Серебро": "Silver", "Золото": "Gold", "Платина": "Platinum",
  "Прогресс:": "Progress:", "След. награда:": "Next reward:", "Все ранги получены!": "All ranks unlocked!",
  "Легенда чугунской индустрии": "Legend of Cast-Iron Industry", "Ветеран:": "Veteran:",
  "Позывной и портрет для онлайн-рейтинга:": "Callsign & portrait for online leaderboard:",
  "Сохранить": "Save", "Опыт директора:": "Director XP:", "Достигнут максимальный 100-й уровень легенды ЧТМЗ!": "Maximum level 100 CHTMZ Legend reached!",
  "Изменить девиз завода": "Change Factory Motto", "Чистая выручка:": "Net payout:", "с учётом 15% премии бригаде": "incl. 15% brigade bonus",
  "Идеальный ОТК (+5%)": "Flawless QC (+5%)", "Продать": "Sell", "Инструмент:": "Tool:", "Обувь:": "Footwear:", "В штате": "Hired",
  "Макс. уровень": "Max Level", "Макс. ур.": "Max lvl", "Макс.": "Max",
  "Экскурсия завершена:": "Tour completed:", "Сервисный центр:": "Service center:", "Недостаточно средств": "Not enough funds",
  "Оплачено": "Paid", "Куплено": "Purchased", "Заказ оформлен": "Order placed", "Трактор продан": "Tractor sold",
  "Контракт выполнен": "Contract completed", "Профиль сохранён": "Profile saved",
  "Отчёт ночного дежурного": "Night Watchman Report", "Время смены без директора:": "Shift time without director:",
  "Ночная ставка": "Night rate", "/час": "/hr", "Лимит за 8 часов на": "8-hour limit at", "Лимит за 24 часа на": "24-hour limit at",
  "Начислено за смену:": "Accrued for shift:", "Забрать выручку за смену": "Collect Shift Revenue", "Удвоить (×2)": "Double (×2)",
  "1. Сборка кабины": "1. Cabin Assembly", "2. Силовая установка": "2. Powertrain", "3. Охлаждение и капот": "3. Cooling & Hood",
  "4. Монтаж кабины": "4. Cabin Mounting", "5. Ходовая часть": "5. Undercarriage", "(Авто)": "(Auto)",
  "Бригадир": "Foreman", "Ускорение постов и авто-подмена на ОТК": "Station boost & auto-substitution at QC",
  "Мастер цеха": "Shift Master", "Автозапуск свободных постов линии": "Auto-start idle line stations",
  "Техническое обслуживание": "Maintenance", "Текущий износ линии:": "Current line wear:", "Провести ТО": "Perform Maint.",
  "Сервисный центр ЧТМЗ": "CHTMZ Service Center", "Федеральная сеть ЧТМЗ": "CHTMZ Federal Network",
  "Промышленные экскурсии": "Industrial Tours", "Международный форум": "International Forum",
  "Автоматический склад-пост": "Automated Station Rack", "Склад техники:": "Tractor storage:",
  "Авто-платформа": "Auto-Platform", "Скорость тележек": "Trolley speed", "Авто-кран кабины": "Auto Cabin Crane",
  "Скорость кран-балки": "Bridge crane speed", "Логистический хаб ЧТМЗ": "CHTMZ Logistics Hub",
  "Фонд модернизации НИОКР (Инвестиции в завод)": "R&D Modernization Fund (Plant Investments)",
  "Спецэмали быстрой сушки": "Fast-Dry Special Enamels", "Усиленные подшипники конвейера": "Reinforced Conveyor Bearings",
  "Представительство в Минпромторге": "Ministry Trade Office", "Лазерный стенд диагностики ОТК": "Laser QC Diagnostic Stand",
  "Ускоряет малярную камеру на всех линиях на 10% за уровень": "Speeds up paint booth on all lines by 10% per level",
  "Снижает износ оборудования линий на 14% за уровень": "Reduces line equipment wear by 14% per level",
  "Открывает +1 дополнительный слот активных контрактов": "Unlocks +1 extra active contract slot",
  "Ускоряет проверку на стенде ОТК на 12% за уровень": "Speeds up QC stand inspection by 12% per level",
  "Сохранённая игра загружена.": "Saved game loaded.",
  "Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.": "Complete 3 daily Ministry tasks to unlock the Director's Premium Safe.",
  "Установить навесное оборудование": "Install attachments", "Выпустить тракторы на линии": "Build tractors on lines",
  "Провести техобслуживание линии": "Perform line maintenance", "Собрать тракторы без брака": "Build tractors without defects",
  "Выполнить контракты": "Complete contracts", "Продать тракторы": "Sell tractors",
  "Награда:": "Reward:", "В работе": "In progress", "Забрать": "Claim", "Премия Министерства": "Ministry Bonus",
  "выполнено)": "completed)", "Сейф дня:": "Daily safe:", "Закрыто": "Locked"
});
Object.assign(I18N_PHRASES.zh, {
  "Выбор языка / Language": "选择语言", "Язык: Русский": "语言：中文",
  "Магазин": "商店", "Снабжение": "采购商店", "Склад завода ЧТМЗ": "CHTMZ 工厂仓库",
  "Биржа контрактов и План дня": "合同交易所与每日计划", "Личное дело директора ЧТМЗ": "CHTMZ 厂长档案",
  "Настройки цеха": "车间设置", "Запчасти": "零部件", "Персонал": "员工", "Цеха": "车间", "Развитие": "科研",
  "Бустеры и VIP": "加速与VIP", "Госбанк": "国家银行", "Готовая техника": "成品拖拉机",
  "Запасные детали": "备用零件", "Госконтракты": "国家合同", "План дня": "每日计划",
  "Профиль": "个人资料", "Табель 30 дн.": "30天考勤", "Лидеры": "排行榜",
  "Статистика": "数据统计", "Достижения": "成就", "Что нового (журнал обновлений)": "更新日志",
  "Звук цеха: ВКЛЮЧЁН": "车间音效：开启", "Звук цеха: ВЫКЛЮЧЕН": "车间音效：关闭",
  "Мелодия цеха: ВКЛЮЧЕНА": "车间音乐：开启", "Мелодия цеха: ВЫКЛЮЧЕНА": "车间音乐：关闭",
  "Пропустить обучение": "跳过教程", "Обновить игру (сброс кэша)": "刷新游戏（清除缓存）",
  "Начать игру заново": "重新开始游戏", "Войти": "登录", "Выйти": "退出",
  "Облачное сохранение и перенос прогресса": "云存档与进度转移",
  "Площадка: Браузер (Web) • Вход без пароля по письму на почту": "平台：浏览器 (Web) • 邮箱免密登录",
  "Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.": "未绑定云端时，进度仅保存在当前浏览器缓存中，清理缓存或更换设备可能导致永久丢失。开发者不对未云同步的本地数据丢失负责。",
  "ПОСТ": "工位", "ПУСТО": "空", "Стеллаж:": "货架:", "Кабин:": "驾驶室:",
  "Сборка:": "装配:", "ОТК: Брак!": "质检：次品！", "Доставка: разгрузка...": "运输：正在卸货...",
  "СБОРОЧНЫЙ ЦЕХ": "装配车间", "линия": "生产线", "МОДЕЛЬ:": "型号:",
  "ЧТМЗ-310 «Трудяга»": "CHTMZ-310「勤劳者」", "Базовый колёсный работяга": "基础轮式主力拖拉机",
  "ЧТМЗ-310.1 «Бурлак»": "CHTMZ-310.1「纤夫」", "Усиленный промышленный тягач": "加强型工业牵引拖拉机",
  "ЧТМЗ-320 «Тайголом»": "CHTMZ-320「伐木王」", "Тяжёлый равноколёсный лесовоз": "重型等轮距集材拖拉机",
  "ЧТМЗ-410Г «Мамонт»": "CHTMZ-410G「猛犸」", "Гусеничный покоритель болот": "履带式沼泽征服者",
  "ЧТМЗ-500 «Титановоз»": "CHTMZ-500「泰坦巨无霸」", "Сверхтяжёлый карьерный гигант 6×6": "超重型 6×6 矿山巨兽",
  "Цех дооснащения": "改装车间", "Установка ковшей, отвалов и лебёдок": "安装铲斗、推土铲和绞盘",
  "Перейти": "切换", "Активен": "使用中", "Купить": "购买", "Заказать": "订购", "Улучшить": "升级", "Нанять": "雇佣",
  "Тракторокомплект:": "整车套件:", "Добавить в корзину все детали на 1 машину": "将1辆拖拉机的全部零件加入购物车",
  "+1 комплект": "+1 套", "Дефицит под активные контракты": "当前合同缺件",
  "Автоматически добрать недостающие детали для текущих заказов": "自动补齐当前订单缺少的零件",
  "Добрать": "补齐缺件", "Каркас кабины": "驾驶室框架", "Остекление кабины": "驾驶室玻璃",
  "Приборная панель": "仪表盘", "Дизель «Молот-4Ц»": "「铁锤-4缸」柴油机",
  "Дизель «Грохот-V8»": "「雷鸣-V8」柴油机", "Дизель «Титан-V12»": "「泰坦-V12」柴油机",
  "КПП механическая": "机械变速箱", "КПП усиленная": "加强型变速箱",
  "Радиатор охлаждения": "冷却散热器", "Капот стандартный": "标准引擎盖", "Капот усиленный": "加强型引擎盖",
  "Виброопоры кабины": "驾驶室减震支座", "Колесо стандартное": "标准轮胎", "Колесо широкое": "宽幅轮胎",
  "Колесо карьерное 6×6": "6×6 矿山轮胎", "Гусеничная лента": "履带链轨",
  "Крыло стандартное": "标准挡泥板", "Крыло усиленное": "加强型挡泥板",
  "Фронтальный ковш": "前装载铲斗", "Бульдозерный отвал": "推土铲", "Лесной захват": "原木抓具",
  "Коммунальная щётка": "市政清扫刷", "Экскаваторный ковш": "挖掘机铲斗", "Трелёвочная лебёдка": "集材绞盘",
  "[Ковш]": "[铲斗]", "[Отвал]": "[推土铲]", "[Захват]": "[抓具]", "[Щётка]": "[清扫刷]", "[Экскаватор]": "[挖掘斗]", "[Лебёдка]": "[绞盘]",
  "Склад:": "库存:", "Линия:": "产线:", "В корзине:": "购物车:", "Итого к оплате:": "应付总额:",
  "Цена машины:": "单车价格:", "Требуется:": "需要:", "сейчас": "当前",
  "Активные контракты": "进行中合同", "Доступные заказы": "可接订单",
  "Отлично, в цех!": "太好了，回车间！", "Сдать заказ": "交付订单", "Взять заказ": "接受订单",
  "Сдать": "交付", "Взять": "接单", "Срочный": "紧急",
  "Срочный госзаказ": "紧急国家订单", "Коммерческий заказ": "商业订单"
});
Object.assign(I18N_PHRASES.zh, {
  "СПК «Заветы Урожая»": "「丰收遗训」农业合作社", "ООО «СнегПоКоленоДорСтрой»": "「齐膝深雪筑路」有限公司",
  "Колхоз «Светлый Путь в Тупик»": "「通向死胡同的光明之路」集体农庄", "АРТЕЛЬ «ТяниТолкайСельхоз»": "「推拉农机」劳动合作社",
  "АО «КартошкаФриАгро»": "「炸薯条农业」股份公司", "ЗАО «ЯмаНаЯмеАвтодор»": "「坑洼公路养护」封闭股份公司",
  "АО «ГлавТайгаЛесПром»": "「主泰加林森工」股份公司", "МУП «ГрязьИЛужи ЖКХ»": "「泥泞水坑市政」公用事业局",
  "Трест «БульдозерБезТормозов»": "「无刹车推土机」托拉斯", "Госзаказ: ГлавАгроПромСнаб": "国家订单：总农工物资局",
  "ПМК «ПеньКолодаЛесоповал»": "「树桩原木伐木队」机械化工程处", "Госзаказ: СеверМерзлотаТранс": "国家订单：北方冻土运输局",
  "Концерн «БолотоходНеТонет»": "「永不沉没沼泽车」康采恩", "Госзаказ: ГлавТундраНефтеГазСтрой": "国家订单：冻原油气建设总局",
  "Госзаказ: АрктикРудаКарьерПром": "国家订单：北极矿石采掘工业",
  "Табель посещаемости директора": "厂长考勤表", "Постоянный бонус передовика к выручке:": "先进工作者永久营收加成：",
  "Юбилейные смены (7, 14, 21, 28, 30 дн.) дают +2% навсегда!": "纪念班次（7、14、21、28、30天）永久增加 +2%！",
  "Поставьте отметку в табеле, чтобы забрать награду": "在考勤表上签到以领取奖励",
  "Расписаться": "签到", "Комплект": "套件", "2 Модуля": "2个模块", "Беспл. ТО": "免费保养",
  "Ваша лига:": "当前段位：", "Бронзовый стапель": "青铜船台", "Стальной конвейер": "钢铁流水线",
  "Чугунный гигант": "铸铁巨匠", "Элита ЧТМЗ": "CHTMZ 精英", "До конца пятилетки:": "五年计划剩余：",
  "Онлайн-рейтинг": "在线排行榜", "Пятилетка (7 дн.)": "五年计划 (7天)", "Зал Славы": "名人堂",
  "Моя лига": "我的段位", "Все лиги": "全部段位", "Индекс": "指数", "Уровень": "等级",
  "Выпуск": "产量", "Прибыль": "利润", "(Вы)": "(你)",
  "Временные бустеры (Реклама или Червонцы)": "临时加速（广告或金卢布）", "Реклама": "广告",
  "Ударная смена (15 мин)": "突击班次（15分钟）", "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%": "关闭所有产线设备磨损并将装配速度提高 +15%",
  "Премия Минпромторга (20 мин)": "工贸部奖金（20分钟）", "Увеличивает денежную выручку с продаж и контрактов на +25%": "使销售和合同现金收入提高 +25%",
  "Двойной опыт наставника (20 мин)": "导师双倍经验（20分钟）", "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей": "厂长经验翻倍（×2）并加快钳工等级提升",
  "Аварийный спецрейс снабжения": "紧急物资专列", "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии": "立即向仓库配送当前产线 1 辆拖拉机的全套零件",
  "Срочный госзаказ на биржу": "交易所紧急国家订单", "Обновляет биржу контрактов и добавляет выгодный государственный заказ": "刷新合同交易所并添加高回报国家订单",
  "Постоянные VIP-улучшения (навсегда)": "永久 VIP 升级",
  "Золотой пропуск подрядчика": "黄金承包商通行证", "+1 слот активных контрактов и +15% времени на срочные госзаказы": "+1 进行中合同栏位，紧急国家订单时间 +15%",
  "Экспортная ливрея ЧТМЗ": "CHTMZ 出口涂装", "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов": "高级涂装，所有拖拉机营收永久 +10%",
  "Инженерный допуск ОТК": "质检工程公差", "Снижает базовый шанс производственного брака на всех постах на 35%": "所有工位基础生产次品率降低 35%",
  "Круглосуточная вахта (24ч)": "24小时全天候值班", "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов": "离线收益计算上限从 8 小时提升至 24 小时",
  "Автоснабжение цеха": "车间自动补给", "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)": "仓库零件归零时自动订购整套零件（若资金充足 💰）",
  "Субсидии за рекламу (до 00:00)": "广告补贴（至 00:00）", "сегодня": "今日", "Смотреть": "观看",
  "Дотация на червонцы": "金卢布补贴", "в казну директора за просмотр ролика": "观看视频即可充入厂长金库",
  "Аванс на запчасти": "零件预付款", "Пополнение бюджета на": "预算补充",
  "Резервный ящик снабжения": "备用补给箱", "случайных ходовых деталей на склад и": "件随机常用零件入库及",
  "Обмен червонцев на бюджет": "金卢布兑换预算", "В бюджет завода:": "入厂预算：", "дохода)": "收益)",
  "Оборотный транш": "周转资金", "Фонд модернизации": "现代化基金", "Государственный резерв": "国家储备金",
  "Пополнение червонцев": "充值金卢布", "Кошелёк мастера": "工长钱包", "Сейф начальника цеха": "车间主任保险箱",
  "Золотой запас директора": "厂长黄金储备", "Мгновенное пополнение казны Золотых Червонцев": "立即充实金卢布国库",
  "ХИТ": "热销", "ВЫГОДА": "超值", "Выпущено машин": "已生产车辆", "Продано / сдано": "已售出 / 交付",
  "Дооснащено спецтехники": "已改装特种车辆", "Контрактов закрыто": "已完成合同", "Выручка от продаж": "销售总营收",
  "Доход (income)": "被动收入", "Затраты завода": "工厂支出", "Чистая прибыль": "净利润",
  "Проверок ОТК": "质检次数", "Сборка без брака": "无次品率", "Устранено поломок": "已修复故障", "Проведено ТО": "已进行保养",
  "Конвейерный гигант": "流水线巨匠", "Собрано тракторов на линиях завода": "在工厂产线上组装的拖拉机数量",
  "Знак качества ЧТМЗ": "CHTMZ 质量标志", "Пройдено проверок ОТК без единого брака": "零次品通过质检的次数",
  "Мастер спецоснастки": "特种装备大师", "Дооснащено спецтехники навесным оборудованием": "加装悬挂设备的特种车辆数量",
  "Надёжный поставщик": "可靠供应商", "Выполнено коммерческих и госконтрактов": "完成的商业与国家合同数量",
  "Промышленный магнат": "工业大亨", "Суммарная выручка от продаж и контрактов": "销售与合同累计总营收",
  "Открытый завод": "开放工厂", "Заработано на экскурсиях и сервисном центре": "通过参观与服务中心赚取的收入",
  "Без ранга": "无段位", "Бронза": "青铜", "Серебро": "白银", "Золото": "黄金", "Платина": "白金",
  "Прогресс:": "进度：", "След. награда:": "下一奖励：", "Все ранги получены!": "已获得全部段位！",
  "Легенда чугунской индустрии": "铸铁工业传奇", "Ветеран:": "老兵加成：",
  "Позывной и портрет для онлайн-рейтинга:": "在线排行榜代号与头像：",
  "Сохранить": "保存", "Опыт директора:": "厂长经验：", "Достигнут максимальный 100-й уровень легенды ЧТМЗ!": "已达到 CHTMZ 传奇最高 100 级！",
  "Изменить девиз завода": "修改工厂口号", "Чистая выручка:": "净收入：", "с учётом 15% премии бригаде": "已含 15% 班组奖金",
  "Идеальный ОТК (+5%)": "完美质检 (+5%)", "Продать": "出售", "Инструмент:": "工具：", "Обувь:": "工鞋：", "В штате": "在职",
  "Макс. уровень": "最高等级", "Макс. ур.": "满级", "Макс.": "满",
  "Экскурсия завершена:": "参观结束：", "Сервисный центр:": "服务中心：", "Недостаточно средств": "资金不足",
  "Оплачено": "已支付", "Куплено": "已购买", "Заказ оформлен": "订单已提交", "Трактор продан": "拖拉机已出售",
  "Контракт выполнен": "合同已完成", "Профиль сохранён": "资料已保存",
  "Отчёт ночного дежурного": "夜班值班员报告", "Время смены без директора:": "厂长离岗值班时间：",
  "Ночная ставка": "夜班费率", "/час": "/小时", "Лимит за 8 часов на": "8小时上限达到", "Лимит за 24 часа на": "24小时上限达到",
  "Начислено за смену:": "本班累计收益：", "Забрать выручку за смену": "领取本班收益", "Удвоить (×2)": "翻倍 (×2)",
  "1. Сборка кабины": "1. 驾驶室组装", "2. Силовая установка": "2. 动力总成", "3. Охлаждение и капот": "3. 冷却与引擎盖",
  "4. Монтаж кабины": "4. 驾驶室吊装", "5. Ходовая часть": "5. 底盘行走部", "(Авто)": "(自动)",
  "Бригадир": "工段长", "Ускорение постов и авто-подмена на ОТК": "工位加速与质检自动替补",
  "Мастер цеха": "值班主任", "Автозапуск свободных постов линии": "自动启动产线空闲工位",
  "Техническое обслуживание": "设备保养", "Текущий износ линии:": "当前产线磨损：", "Провести ТО": "进行保养",
  "Сервисный центр ЧТМЗ": "CHTMZ 服务中心", "Федеральная сеть ЧТМЗ": "CHTMZ 联邦服务网",
  "Промышленные экскурсии": "工业参观", "Международный форум": "国际工业论坛",
  "Автоматический склад-пост": "自动化工位货架", "Склад техники:": "车辆库存：",
  "Авто-платформа": "自动轨道车", "Скорость тележек": "轨道车速度", "Авто-кран кабины": "自动驾驶室行车",
  "Скорость кран-балки": "桥式起重机速度", "Логистический хаб ЧТМЗ": "CHTMZ 物流枢纽",
  "Фонд модернизации НИОКР (Инвестиции в завод)": "科研现代化基金（工厂投资）",
  "Спецэмали быстрой сушки": "快干特种珐琅漆", "Усиленные подшипники конвейера": "加强型传送带轴承",
  "Представительство в Минпромторге": "工贸部驻外代表处", "Лазерный стенд диагностики ОТК": "激光质检诊断台",
  "Ускоряет малярную камеру на всех линиях на 10% за уровень": "每级使所有产线喷漆室速度提升 10%",
  "Снижает износ оборудования линий на 14% за уровень": "每级使产线设备磨损降低 14%",
  "Открывает +1 дополнительный слот активных контрактов": "解锁 +1 个额外进行中合同栏位",
  "Ускоряет проверку на стенде ОТК на 12% за уровень": "每级使质检台检测速度提升 12%",
  "Сохранённая игра загружена.": "已加载存档。",
  "Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.": "完成工贸部 3 项每日任务以开启厂长高级保险箱。",
  "Установить навесное оборудование": "安装悬挂设备", "Выпустить тракторы на линии": "在产线上生产拖拉机",
  "Провести техобслуживание линии": "进行产线维护保养", "Собрать тракторы без брака": "零次品组装拖拉机",
  "Выполнить контракты": "完成合同", "Продать тракторы": "出售拖拉机",
  "Награда:": "奖励：", "В работе": "进行中", "Забрать": "领取", "Премия Министерства": "工贸部奖金",
  "выполнено)": "已完成)", "Сейф дня:": "每日保险箱：", "Закрыто": "未解锁"
});

Object.assign(I18N_PHRASES.es, {
  "Выбор языка / Language": "Elegir idioma", "Язык: Русский": "Idioma: Español",
  "Магазин": "Tienda", "Снабжение": "Suministros", "Склад завода ЧТМЗ": "Almacén CHTMZ",
  "Биржа контрактов и План дня": "Bolsa de Contratos y Plan Diario", "Личное дело директора ЧТМЗ": "Expediente del Director CHTMZ",
  "Настройки цеха": "Ajustes del Taller", "Запчасти": "Repuestos", "Персонал": "Personal", "Цеха": "Talleres", "Развитие": "I+D",
  "Бустеры и VIP": "Boosters y VIP", "Госбанк": "Banco Estatal", "Готовая техника": "Tractores Listos",
  "Запасные детали": "Piezas de Repuesto", "Госконтракты": "Contratos Estatales", "План дня": "Plan Diario",
  "Профиль": "Perfil", "Табель 30 дн.": "Registro 30d", "Лидеры": "Líderes",
  "Статистика": "Estadísticas", "Достижения": "Logros", "Что нового (журнал обновлений)": "Novedades",
  "Звук цеха: ВКЛЮЧЁН": "Sonido del taller: SÍ", "Звук цеха: ВЫКЛЮЧЕН": "Sonido del taller: NO",
  "Мелодия цеха: ВКЛЮЧЕНА": "Música del taller: SÍ", "Мелодия цеха: ВЫКЛЮЧЕНА": "Música del taller: NO",
  "Пропустить обучение": "Saltar tutorial", "Обновить игру (сброс кэша)": "Actualizar juego (limpiar caché)",
  "Начать игру заново": "Reiniciar juego", "Войти": "Entrar", "Выйти": "Salir",
  "Облачное сохранение и перенос прогресса": "Guardado en la nube y transferencia",
  "Площадка: Браузер (Web) • Вход без пароля по письму на почту": "Plataforma: Navegador (Web) • Acceso sin contraseña por correo",
  "Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.": "Sin sincronización en la nube, el progreso se guarda solo en este navegador y puede perderse al limpiar la caché o cambiar de dispositivo. El desarrollador no se hace responsable de los datos locales no guardados.",
  "ПОСТ": "PUESTO", "ПУСТО": "VACÍO", "Стеллаж:": "Estante:", "Кабин:": "Cabinas:",
  "Сборка:": "Montaje:", "ОТК: Брак!": "CC: ¡Defecto!", "Доставка: разгрузка...": "Entrega: descargando...",
  "СБОРОЧНЫЙ ЦЕХ": "TALLER DE MONTAJE", "линия": "línea", "МОДЕЛЬ:": "MODELO:",
  "ЧТМЗ-310 «Трудяга»": "CHTMZ-310 'Obrero'", "Базовый колёсный работяга": "Tractor base de ruedas",
  "ЧТМЗ-310.1 «Бурлак»": "CHTMZ-310.1 'Burlak'", "Усиленный промышленный тягач": "Tractor industrial reforzado",
  "ЧТМЗ-320 «Тайголом»": "CHTMZ-320 'Taigolom'", "Тяжёлый равноколёсный лесовоз": "Tractor forestal pesado de ruedas iguales",
  "ЧТМЗ-410Г «Мамонт»": "CHTMZ-410G 'Mamut'", "Гусеничный покоритель болот": "Conquistador de pantanos sobre orugas",
  "ЧТМЗ-500 «Титановоз»": "CHTMZ-500 'Titanovoz'", "Сверхтяжёлый карьерный гигант 6×6": "Gigante minero superpesado 6×6",
  "Цех дооснащения": "Taller de Equipamiento", "Установка ковшей, отвалов и лебёдок": "Instalación de palas, hojas y cabrestantes",
  "Перейти": "Cambiar", "Активен": "Activo", "Купить": "Comprar", "Заказать": "Pedir", "Улучшить": "Mejorar", "Нанять": "Contratar",
  "Тракторокомплект:": "Kit de tractor:", "Добавить в корзину все детали на 1 машину": "Añadir todas las piezas para 1 tractor al carrito",
  "+1 комплект": "+1 kit", "Дефицит под активные контракты": "Déficit para contratos activos",
  "Автоматически добрать недостающие детали для текущих заказов": "Añadir automáticamente las piezas faltantes para pedidos actuales",
  "Добрать": "Completar", "Каркас кабины": "Estructura de cabina", "Остекление кабины": "Acristalamiento de cabina",
  "Приборная панель": "Panel de instrumentos", "Дизель «Молот-4Ц»": "Diésel 'Martillo-4C'",
  "Дизель «Грохот-V8»": "Diésel 'Trueno-V8'", "Дизель «Титан-V12»": "Diésel 'Titán-V12'",
  "КПП механическая": "Caja de cambios manual", "КПП усиленная": "Caja de cambios reforzada",
  "Радиатор охлаждения": "Radiador de refrigeración", "Капот стандартный": "Capó estándar", "Капот усиленный": "Capó reforzado",
  "Виброопоры кабины": "Soportes antivibración", "Колесо стандартное": "Rueda estándar", "Колесо широкое": "Rueda ancha",
  "Колесо карьерное 6×6": "Rueda minera 6×6", "Гусеничная лента": "Oruga de tracción",
  "Крыло стандартное": "Guardabarros estándar", "Крыло усиленное": "Guardabarros reforzado",
  "Фронтальный ковш": "Pala cargadora frontal", "Бульдозерный отвал": "Hoja topadora", "Лесной захват": "Pinza forestal",
  "Коммунальная щётка": "Cepillo municipal", "Экскаваторный ковш": "Cazo excavador", "Трелёвочная лебёдка": "Cabrestante forestal",
  "[Ковш]": "[Pala]", "[Отвал]": "[Hoja]", "[Захват]": "[Pinza]", "[Щётка]": "[Cepillo]", "[Экскаватор]": "[Excavadora]", "[Лебёдка]": "[Cabrestante]",
  "Склад:": "Almacén:", "Линия:": "Línea:", "В корзине:": "En carrito:", "Итого к оплате:": "Total a pagar:",
  "Цена машины:": "Precio del tractor:", "Требуется:": "Requiere:", "сейчас": "ahora",
  "Активные контракты": "Contratos activos", "Доступные заказы": "Pedidos disponibles",
  "Отлично, в цех!": "¡Genial, al taller!", "Сдать заказ": "Entregar pedido", "Взять заказ": "Aceptar pedido",
  "Сдать": "Entregar", "Взять": "Aceptar", "Срочный": "Urgente",
  "Срочный госзаказ": "Pedido estatal urgente", "Коммерческий заказ": "Pedido comercial"
});
Object.assign(I18N_PHRASES.es, {
  "СПК «Заветы Урожая»": "Cooperativa 'Legado de la Cosecha'", "ООО «СнегПоКоленоДорСтрой»": "SL 'Vialidad NieveHastaLaRodilla'",
  "Колхоз «Светлый Путь в Тупик»": "Koljós 'Camino Luminoso al Callejón'", "АРТЕЛЬ «ТяниТолкайСельхоз»": "Artel 'Tira y Afloja Agro'",
  "АО «КартошкаФриАгро»": "SA 'PatatasFritas Agro'", "ЗАО «ЯмаНаЯмеАвтодор»": "SA 'BacheTrasBache Vial'",
  "АО «ГлавТайгаЛесПром»": "SA 'Maderera GranTaiga'", "МУП «ГрязьИЛужи ЖКХ»": "Empresa Municipal 'Barro y Charcos'",
  "Трест «БульдозерБезТормозов»": "Consorcio 'Bulldozer Sin Frenos'", "Госзаказ: ГлавАгроПромСнаб": "Pedido Estatal: SuministroAgroPrincipal",
  "ПМК «ПеньКолодаЛесоповал»": "Brigada 'Tocón y Tronco Forestal'", "Госзаказ: СеверМерзлотаТранс": "Pedido Estatal: TransPermafrostNorte",
  "Концерн «БолотоходНеТонет»": "Grupo 'PantanoNoSeHunde'", "Госзаказ: ГлавТундраНефтеГазСтрой": "Pedido Estatal: GasPetroleoTundra",
  "Госзаказ: АрктикРудаКарьерПром": "Pedido Estatal: MineríaÁrtica",
  "Табель посещаемости директора": "Registro de Asistencia del Director", "Постоянный бонус передовика к выручке:": "Bono permanente de vanguardia a ingresos:",
  "Юбилейные смены (7, 14, 21, 28, 30 дн.) дают +2% навсегда!": "¡Los turnos de aniversario (7, 14, 21, 28, 30d) dan +2% para siempre!",
  "Поставьте отметку в табеле, чтобы забрать награду": "Firma el registro de asistencia para reclamar tu recompensa",
  "Расписаться": "Firmar", "Комплект": "Kit", "2 Модуля": "2 Módulos", "Беспл. ТО": "Mant. Gratis",
  "Ваша лига:": "Tu liga:", "Бронзовый стапель": "Grada de Bronce", "Стальной конвейер": "Cinta de Acero",
  "Чугунный гигант": "Gigante de Hierro Fundido", "Элита ЧТМЗ": "Élite CHTMZ", "До конца пятилетки:": "Fin del plan quinquenal:",
  "Онлайн-рейтинг": "Clasificación online", "Пятилетка (7 дн.)": "Plan 5 años (7d)", "Зал Славы": "Salón de la Fama",
  "Моя лига": "Mi liga", "Все лиги": "Todas las ligas", "Индекс": "Índice", "Уровень": "Nivel",
  "Выпуск": "Producción", "Прибыль": "Beneficio", "(Вы)": "(Tú)",
  "Временные бустеры (Реклама или Червонцы)": "Boosters temporales (Anuncio o Chervontsy)", "Реклама": "Anuncio",
  "Ударная смена (15 мин)": "Turno de choque (15 min)", "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%": "Desactiva el desgaste de equipos en todas las líneas y acelera el montaje +15%",
  "Премия Минпромторга (20 мин)": "Bono del Ministerio (20 min)", "Увеличивает денежную выручку с продаж и контрактов на +25%": "Aumenta los ingresos por ventas y contratos en +25%",
  "Двойной опыт наставника (20 мин)": "Doble XP de mentor (20 min)", "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей": "Duplica (×2) la XP del director y acelera el ascenso de mecánicos",
  "Аварийный спецрейс снабжения": "Envío especial de emergencia", "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии": "Entrega al instante un kit de piezas para 1 tractor de la línea actual",
  "Срочный госзаказ на биржу": "Pedido estatal urgente en bolsa", "Обновляет биржу контрактов и добавляет выгодный государственный заказ": "Actualiza la bolsa de contratos y añade un pedido estatal lucrativo",
  "Постоянные VIP-улучшения (навсегда)": "Mejoras VIP permanentes",
  "Золотой пропуск подрядчика": "Pase dorado de contratista", "+1 слот активных контрактов и +15% времени на срочные госзаказы": "+1 ranura de contratos activos y +15% de tiempo en pedidos estatales",
  "Экспортная ливрея ЧТМЗ": "Librea de exportación CHTMZ", "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов": "Pintura prémium y bono permanente de +10% a ingresos en todos los tractores",
  "Инженерный допуск ОТК": "Tolerancia de ingeniería CC", "Снижает базовый шанс производственного брака на всех постах на 35%": "Reduce la probabilidad base de defectos en todos los puestos un 35%",
  "Круглосуточная вахта (24ч)": "Guardia continua (24h)", "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов": "Aumenta el límite máximo de ingresos offline de 8 a 24 horas",
  "Автоснабжение цеха": "Autoabastecimiento del taller", "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)": "Pide automáticamente un kit de piezas al llegar a cero (si hay 💰)"
});
Object.assign(I18N_PHRASES.es, {
  "Субсидии за рекламу (до 00:00)": "Subsidios por anuncio (hasta 00:00)", "сегодня": "hoy", "Смотреть": "Ver",
  "Дотация на червонцы": "Subvención de chervontsy", "в казну директора за просмотр ролика": "a la tesorería del director por ver un anuncio",
  "Аванс на запчасти": "Anticipo para repuestos", "Пополнение бюджета на": "Recarga de presupuesto por",
  "Резервный ящик снабжения": "Caja de suministro de reserva", "случайных ходовых деталей на склад и": "piezas populares aleatorias al almacén y",
  "Обмен червонцев на бюджет": "Cambiar Chervontsy por presupuesto", "В бюджет завода:": "Al presupuesto:", "дохода)": "ingresos)",
  "Оборотный транш": "Tramo circulante", "Фонд модернизации": "Fondo de modernización", "Государственный резерв": "Reserva estatal",
  "Пополнение червонцев": "Recargar Chervontsy", "Кошелёк мастера": "Cartera del maestro", "Сейф начальника цеха": "Caja fuerte del jefe de taller",
  "Золотой запас директора": "Reserva de oro del director", "Мгновенное пополнение казны Золотых Червонцев": "Recarga instantánea de Chervontsy de Oro",
  "ХИТ": "TOP", "ВЫГОДА": "OFERTA", "Выпущено машин": "Tractores fabricados", "Продано / сдано": "Vendidos / entregados",
  "Дооснащено спецтехники": "Vehículos equipados", "Контрактов закрыто": "Contratos cerrados", "Выручка от продаж": "Ingresos por ventas",
  "Доход (income)": "Ingresos pasivos", "Затраты завода": "Gastos de fábrica", "Чистая прибыль": "Beneficio neto",
  "Проверок ОТК": "Inspecciones CC", "Сборка без брака": "Montaje sin defectos", "Устранено поломок": "Averías reparadas", "Проведено ТО": "Mantenimientos",
  "Конвейерный гигант": "Gigante del ensamblaje", "Собрано тракторов на линиях завода": "Tractores ensamblados en las líneas de fábrica",
  "Знак качества ЧТМЗ": "Sello de calidad CHTMZ", "Пройдено проверок ОТК без единого брака": "Inspecciones de calidad superadas sin defectos",
  "Мастер спецоснастки": "Maestro de equipamiento", "Дооснащено спецтехники навесным оборудованием": "Vehículos especiales equipados con implementos",
  "Надёжный поставщик": "Proveedor fiable", "Выполнено коммерческих и госконтрактов": "Contratos comerciales y estatales completados",
  "Промышленный магнат": "Magnate industrial", "Суммарная выручка от продаж и контрактов": "Ingresos totales por ventas y contratos",
  "Открытый завод": "Fábrica abierta", "Заработано на экскурсиях и сервисном центре": "Ganado en excursiones y centro de servicio",
  "Без ранга": "Sin rango", "Бронза": "Bronce", "Серебро": "Plata", "Золото": "Oro", "Платина": "Platino",
  "Прогресс:": "Progreso:", "След. награда:": "Siguiente recompensa:", "Все ранги получены!": "¡Todos los rangos obtenidos!",
  "Легенда чугунской индустрии": "Leyenda de la industria del hierro", "Ветеран:": "Veterano:",
  "Позывной и портрет для онлайн-рейтинга:": "Indicativo y retrato para clasificación online:",
  "Сохранить": "Guardar", "Опыт директора:": "XP del director:", "Достигнут максимальный 100-й уровень легенды ЧТМЗ!": "¡Alcanzado el nivel máximo 100 de Leyenda CHTMZ!",
  "Изменить девиз завода": "Cambiar lema de fábrica", "Чистая выручка:": "Ingreso neto:", "с учётом 15% премии бригаде": "incl. 15% bono de brigada",
  "Идеальный ОТК (+5%)": "CC impecable (+5%)", "Продать": "Vender", "Инструмент:": "Herramienta:", "Обувь:": "Calzado:", "В штате": "Contratado",
  "Макс. уровень": "Nivel máx.", "Макс. ур.": "Nv. máx.", "Макс.": "Máx.",
  "Экскурсия завершена:": "Excursión completada:", "Сервисный центр:": "Centro de servicio:", "Недостаточно средств": "Fondos insuficientes",
  "Оплачено": "Pagado", "Куплено": "Comprado", "Заказ оформлен": "Pedido realizado", "Трактор продан": "Tractor vendido",
  "Контракт выполнен": "Contrato completado", "Профиль сохранён": "Perfil guardado",
  "Отчёт ночного дежурного": "Informe del vigilante nocturno", "Время смены без директора:": "Tiempo de turno sin director:",
  "Ночная ставка": "Tarifa nocturna", "/час": "/h", "Лимит за 8 часов на": "Límite de 8 horas al", "Лимит за 24 часа на": "Límite de 24 horas al",
  "Начислено за смену:": "Acumulado en el turno:", "Забрать выручку за смену": "Recoger ingresos del turno", "Удвоить (×2)": "Duplicar (×2)",
  "1. Сборка кабины": "1. Montaje de cabina", "2. Силовая установка": "2. Grupo motopropulsor", "3. Охлаждение и капот": "3. Refrigeración y capó",
  "4. Монтаж кабины": "4. Instalación de cabina", "5. Ходовая часть": "5. Tren de rodaje", "(Авто)": "(Auto)",
  "Бригадир": "Capataz", "Ускорение постов и авто-подмена на ОТК": "Aceleración de puestos y reemplazo auto en CC",
  "Мастер цеха": "Jefe de turno", "Автозапуск свободных постов линии": "Inicio automático de puestos libres",
  "Техническое обслуживание": "Mantenimiento", "Текущий износ линии:": "Desgaste actual de línea:", "Провести ТО": "Realizar mant.",
  "Сервисный центр ЧТМЗ": "Centro de servicio CHTMZ", "Федеральная сеть ЧТМЗ": "Red federal CHTMZ",
  "Промышленные экскурсии": "Excursiones industriales", "Международный форум": "Foro internacional",
  "Автоматический склад-пост": "Estante automático de puesto", "Склад техники:": "Almacén de tractores:",
  "Авто-платформа": "Auto-plataforma", "Скорость тележек": "Velocidad de carros", "Авто-кран кабины": "Grúa auto de cabina",
  "Скорость кран-балки": "Velocidad de puente grúa", "Логистический хаб ЧТМЗ": "Centro logístico CHTMZ",
  "Фонд модернизации НИОКР (Инвестиции в завод)": "Fondo de modernización I+D (Inversión en planta)",
  "Спецэмали быстрой сушки": "Esmaltes de secado rápido", "Усиленные подшипники конвейера": "Rodamientos reforzados de cinta",
  "Представительство в Минпромторге": "Oficina en el Ministerio", "Лазерный стенд диагностики ОТК": "Banco láser de diagnóstico CC",
  "Ускоряет малярную камеру на всех линиях на 10% за уровень": "Acelera la cabina de pintura un 10% por nivel",
  "Снижает износ оборудования линий на 14% за уровень": "Reduce el desgaste de equipos un 14% por nivel",
  "Открывает +1 дополнительный слот активных контрактов": "Desbloquea +1 ranura adicional de contratos activos",
  "Ускоряет проверку на стенде ОТК на 12% за уровень": "Acelera la inspección en banco CC un 12% por nivel",
  "Сохранённая игра загружена.": "Partida guardada cargada.",
  "Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.": "Completa 3 tareas diarias del Ministerio para abrir la caja fuerte prémium del director.",
  "Установить навесное оборудование": "Instalar implementos", "Выпустить тракторы на линии": "Fabricar tractores en líneas",
  "Провести техобслуживание линии": "Realizar mantenimiento de línea", "Собрать тракторы без брака": "Ensamblar tractores sin defectos",
  "Выполнить контракты": "Completar contratos", "Продать тракторы": "Vender tractores",
  "Награда:": "Recompensa:", "В работе": "En curso", "Забрать": "Reclamar", "Премия Министерства": "Bono del Ministerio",
  "выполнено)": "completado)", "Сейф дня:": "Caja del día:", "Закрыто": "Cerrado"
});
Object.assign(I18N_PHRASES.de, {
  "Выбор языка / Language": "Sprache wählen", "Язык: Русский": "Sprache: Deutsch",
  "Магазин": "Shop", "Снабжение": "Einkauf", "Склад завода ЧТМЗ": "CHTMZ Werkslager",
  "Биржа контрактов и План дня": "Vertragsbörse & Tagesplan", "Личное дело директора ЧТМЗ": "CHTMZ Werksleiter-Akte",
  "Настройки цеха": "Werkstatt-Einstellungen", "Запчасти": "Ersatzteile", "Персонал": "Personal", "Цеха": "Werkstätten", "Развитие": "F&E",
  "Бустеры и VIP": "Booster & VIP", "Госбанк": "Staatsbank", "Готовая техника": "Fertige Traktoren",
  "Запасные детали": "Ersatzteile", "Госконтракты": "Staatsaufträge", "План дня": "Tagesplan",
  "Профиль": "Profil", "Табель 30 дн.": "30-Tage-Plan", "Лидеры": "Bestenliste",
  "Статистика": "Statistik", "Достижения": "Erfolge", "Что нового (журнал обновлений)": "Neuigkeiten",
  "Звук цеха: ВКЛЮЧЁН": "Werkstatt-Ton: EIN", "Звук цеха: ВЫКЛЮЧЕН": "Werkstatt-Ton: AUS",
  "Мелодия цеха: ВКЛЮЧЕНА": "Musik: EIN", "Мелодия цеха: ВЫКЛЮЧЕНА": "Musik: AUS",
  "Пропустить обучение": "Tutorial überspringen", "Обновить игру (сброс кэша)": "Spiel aktualisieren",
  "Начать игру заново": "Spiel neu starten", "Войти": "Anmelden", "Выйти": "Abmelden",
  "Облачное сохранение и перенос прогресса": "Cloud-Speicherung & Übertragung",
  "Площадка: Браузер (Web) • Вход без пароля по письму на почту": "Plattform: Browser (Web) • Passwortloser E-Mail-Login",
  "Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.": "Ohne Cloud-Sync wird der Fortschritt nur lokal im Browser gespeichert und kann beim Löschen des Caches verloren gehen. Der Entwickler haftet nicht für ungesicherte Daten.",
  "ПОСТ": "STATION", "ПУСТО": "LEER", "Стеллаж:": "Regal:", "Кабин:": "Kabinen:",
  "Сборка:": "Montage:", "ОТК: Брак!": "QS: Defekt!", "Доставка: разгрузка...": "Lieferung: Entladen...",
  "СБОРОЧНЫЙ ЦЕХ": "MONTAGEWERK", "линия": "Linie", "МОДЕЛЬ:": "MODELL:",
  "ЧТМЗ-310 «Трудяга»": "CHTMZ-310 'Arbeiter'", "Базовый колёсный работяга": "Basis-Radtraktor",
  "ЧТМЗ-310.1 «Бурлак»": "CHTMZ-310.1 'Burlak'", "Усиленный промышленный тягач": "Verstärkter Industrietraktor",
  "ЧТМЗ-320 «Тайголом»": "CHTMZ-320 'Taigolom'", "Тяжёлый равноколёсный лесовоз": "Schwerer Forstschlepper",
  "ЧТМЗ-410Г «Мамонт»": "CHTMZ-410G 'Mammut'", "Гусеничный покоритель болот": "Ketten-Sumpfbezwinger",
  "ЧТМЗ-500 «Титановоз»": "CHTMZ-500 'Titanovoz'", "Сверхтяжёлый карьерный гигант 6×6": "Superschwerer 6×6-Minengigant",
  "Цех дооснащения": "Umrüstwerkstatt", "Установка ковшей, отвалов и лебёдок": "Montage von Schaufeln, Schildern & Winden",
  "Перейти": "Wechseln", "Активен": "Aktiv", "Купить": "Kaufen", "Заказать": "Bestellen", "Улучшить": "Verbessern", "Нанять": "Einstellen",
  "Тракторокомплект:": "Traktor-Set:", "Добавить в корзину все детали на 1 машину": "Alle Teile für 1 Traktor in den Warenkorb",
  "+1 комплект": "+1 Set", "Дефицит под активные контракты": "Fehlteile für aktive Verträge",
  "Автоматически добрать недостающие детали для текущих заказов": "Fehlende Teile für laufende Aufträge automatisch hinzufügen",
  "Добрать": "Ergänzen", "Каркас кабины": "Kabinenrahmen", "Остекление кабины": "Kabinenverglasung",
  "Приборная панель": "Armaturenbrett", "Дизель «Молот-4Ц»": "Diesel 'Hammer-4Z'",
  "Дизель «Грохот-V8»": "Diesel 'Donner-V8'", "Дизель «Титан-V12»": "Diesel 'Titan-V12'",
  "КПП механическая": "Schaltgetriebe", "КПП усиленная": "Verstärktes Getriebe",
  "Радиатор охлаждения": "Kühler", "Капот стандартный": "Standardhaube", "Капот усиленный": "Verstärkte Haube",
  "Виброопоры кабины": "Kabinenlager", "Колесо стандартное": "Standardrad", "Колесо широкое": "Breitrad",
  "Колесо карьерное 6×6": "6×6-Minenrad", "Гусеничная лента": "Gleiskette",
  "Крыло стандартное": "Standardkotflügel", "Крыло усиленное": "Verstärkter Kotflügel",
  "Фронтальный ковш": "Frontschaufel", "Бульдозерный отвал": "Räumschild", "Лесной захват": "Forstgreifer",
  "Коммунальная щётка": "Kehrbesen", "Экскаваторный ковш": "Baggerlöffel", "Трелёвочная лебёдка": "Forstwinde",
  "[Ковш]": "[Schaufel]", "[Отвал]": "[Schild]", "[Захват]": "[Greifer]", "[Щётка]": "[Besen]", "[Экскаватор]": "[Bagger]", "[Лебёдка]": "[Winde]",
  "Склад:": "Lager:", "Линия:": "Linie:", "В корзине:": "Warenkorb:", "Итого к оплате:": "Gesamtsumme:",
  "Цена машины:": "Traktorpreis:", "Требуется:": "Benötigt:", "сейчас": "jetzt",
  "Активные контракты": "Aktive Verträge", "Доступные заказы": "Verfügbare Aufträge",
  "Отлично, в цех!": "Super, an die Arbeit!", "Сдать заказ": "Auftrag abgeben", "Взять заказ": "Auftrag annehmen",
  "Сдать": "Abgeben", "Взять": "Annehmen", "Срочный": "Dringend",
  "Срочный госзаказ": "Dringender Staatsauftrag", "Коммерческий заказ": "Kommerzieller Auftrag"
});
Object.assign(I18N_PHRASES.de, {
  "СПК «Заветы Урожая»": "LPG 'Erntevermächtnis'", "ООО «СнегПоКоленоДорСтрой»": "GmbH 'KniehoherSchnee Straßenbau'",
  "Колхоз «Светлый Путь в Тупик»": "Kolchose 'Heller Weg in die Sackgasse'", "АРТЕЛЬ «ТяниТолкайСельхоз»": "Genossenschaft 'ZiehDrück Agrar'",
  "АО «КартошкаФриАгро»": "AG 'PommesFrites Agrar'", "ЗАО «ЯмаНаЯмеАвтодор»": "AG 'SchlaglochStraßendienst'",
  "АО «ГлавТайгаЛесПром»": "AG 'HauptTaiga Holzindustrie'", "МУП «ГрязьИЛужи ЖКХ»": "Stadtwerke 'Schlamm & Pfützen'",
  "Трест «БульдозерБезТормозов»": "Trust 'Planierraupe Ohne Bremsen'", "Госзаказ: ГлавАгроПромСнаб": "Staatsauftrag: HauptAgrarVersorgung",
  "ПМК «ПеньКолодаЛесоповал»": "Brigade 'Baumstumpf Holzeinschlag'", "Госзаказ: СеверМерзлотаТранс": "Staatsauftrag: NordPermafrostTrans",
  "Концерн «БолотоходНеТонет»": "Konzern 'SumpfgleiterSinktNicht'", "Госзаказ: ГлавТундраНефтеГазСтрой": "Staatsauftrag: TundraÖlGasBau",
  "Госзаказ: АрктикРудаКарьерПром": "Staatsauftrag: ArktisErzTagebau",
  "Табель посещаемости директора": "Anwesenheitsliste des Werksleiters", "Постоянный бонус передовика к выручке:": "Dauerhafter Bestarbeiter-Umsatzbonus:",
  "Юбилейные смены (7, 14, 21, 28, 30 дн.) дают +2% навсегда!": "Jubiläumsschichten (7, 14, 21, 28, 30T) geben +2% dauerhaft!",
  "Поставьте отметку в табеле, чтобы забрать награду": "Trage dich in die Liste ein, um die Belohnung zu erhalten",
  "Расписаться": "Unterschreiben", "Комплект": "Set", "2 Модуля": "2 Module", "Беспл. ТО": "Gratis-Wartung",
  "Ваша лига:": "Deine Liga:", "Бронзовый стапель": "Bronze-Helling", "Стальной конвейер": "Stahlband",
  "Чугунный гигант": "Gusseisen-Gigant", "Элита ЧТМЗ": "CHTMZ Elite", "До конца пятилетки:": "5-Jahres-Plan endet in:",
  "Онлайн-рейтинг": "Online-Rangliste", "Пятилетка (7 дн.)": "5-Jahres-Plan (7T)", "Зал Славы": "Ruhmeshalle",
  "Моя лига": "Meine Liga", "Все лиги": "Alle Ligen", "Индекс": "Index", "Уровень": "Stufe",
  "Выпуск": "Gebaut", "Прибыль": "Gewinn", "(Вы)": "(Du)",
  "Временные бустеры (Реклама или Червонцы)": "Temporäre Booster (Werbung oder Tscherwonzen)", "Реклама": "Werbung",
  "Ударная смена (15 мин)": "Stoßschicht (15 Min.)", "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%": "Stoppt Verschleiß auf allen Linien und beschleunigt Montage um +15%",
  "Премия Минпромторга (20 мин)": "Ministeriums-Prämie (20 Min.)", "Увеличивает денежную выручку с продаж и контрактов на +25%": "Erhöht Geldumsatz aus Verkäufen und Verträgen um +25%",
  "Двойной опыт наставника (20 мин)": "Doppelte Mentor-EP (20 Min.)", "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей": "Verdoppelt (×2) Werksleiter-EP und beschleunigt Schlosser-Ränge",
  "Аварийный спецрейс снабжения": "Notfall-Sonderlieferung", "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии": "Liefert sofort ein komplettes Teileset für 1 Traktor der aktiven Linie",
  "Срочный госзаказ на биржу": "Dringender Staatsauftrag", "Обновляет биржу контрактов и добавляет выгодный государственный заказ": "Aktualisiert die Vertragsbörse und fügt einen lukrativen Staatsauftrag hinzu",
  "Постоянные VIP-улучшения (навсегда)": "Dauerhafte VIP-Upgrades",
  "Золотой пропуск подрядчика": "Goldener Auftragnehmer-Pass", "+1 слот активных контрактов и +15% времени на срочные госзаказы": "+1 aktiver Vertragsslot und +15% Zeit für dringende Staatsaufträge",
  "Экспортная ливрея ЧТМЗ": "CHTMZ Export-Lackierung", "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов": "Premium-Lackierung und dauerhafter +10% Umsatzbonus auf alle Traktoren",
  "Инженерный допуск ОТК": "QS-Ingenieurtoleranz", "Снижает базовый шанс производственного брака на всех постах на 35%": "Senkt die Basis-Fehlerquote an allen Stationen um 35%",
  "Круглосуточная вахта (24ч)": "24h-Dauerschicht", "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов": "Erhöht das Limit für Offline-Einnahmen von 8 auf 24 Stunden",
  "Автоснабжение цеха": "Werkstatt-Autoversorgung", "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)": "Bestellt automatisch ein Teileset bei Lagerbestand 0 (wenn 💰 reicht)"
});
Object.assign(I18N_PHRASES.de, {
  "Субсидии за рекламу (до 00:00)": "Werbezuschüsse (bis 00:00)", "сегодня": "heute", "Смотреть": "Ansehen",
  "Дотация на червонцы": "Tscherwonzen-Zuschuss", "в казну директора за просмотр ролика": "in die Werksleiterkasse für ein Werbevideo",
  "Аванс на запчасти": "Ersatzteil-Vorschuss", "Пополнение бюджета на": "Budgetaufstockung um",
  "Резервный ящик снабжения": "Reserve-Versorgungskiste", "случайных ходовых деталей на склад и": "zufällige gängige Teile ins Lager und",
  "Обмен червонцев на бюджет": "Tscherwonzen gegen Budget", "В бюджет завода:": "Ins Werksbudget:", "дохода)": "Einkommen)",
  "Оборотный транш": "Umlauftranche", "Фонд модернизации": "Modernisierungsfonds", "Государственный резерв": "Staatsreserve",
  "Пополнение червонцев": "Tscherwonzen aufladen", "Кошелёк мастера": "Meisterbörse", "Сейф начальника цеха": "Tresor des Werkstattleiters",
  "Золотой запас директора": "Goldreserve des Werksleiters", "Мгновенное пополнение казны Золотых Червонцев": "Sofortige Aufladung der Gold-Tscherwonzen",
  "ХИТ": "TOP", "ВЫГОДА": "SPAREN", "Выпущено машин": "Gebaute Traktoren", "Продано / сдано": "Verkauft / geliefert",
  "Дооснащено спецтехники": "Umgerüstete Fahrzeuge", "Контрактов закрыто": "Erfüllte Verträge", "Выручка от продаж": "Verkaufserlöse",
  "Доход (income)": "Passives Einkommen", "Затраты завода": "Werksausgaben", "Чистая прибыль": "Reingewinn",
  "Проверок ОТК": "QS-Prüfungen", "Сборка без брака": "Fehlerfreie Montage", "Устранено поломок": "Behobene Defekte", "Проведено ТО": "Wartungen",
  "Конвейерный гигант": "Fließband-Gigant", "Собрано тракторов на линиях завода": "Traktoren auf den Werkslinien montiert",
  "Знак качества ЧТМЗ": "CHTMZ-Qualitätssiegel", "Пройдено проверок ОТК без единого брака": "QS-Prüfungen ohne einen einzigen Fehler bestanden",
  "Мастер спецоснастки": "Meister der Sonderausrüstung", "Дооснащено спецтехники навесным оборудованием": "Spezialfahrzeuge mit Anbaugeräten ausgerüstet",
  "Надёжный поставщик": "Zuverlässiger Lieferant", "Выполнено коммерческих и госконтрактов": "Kommerzielle und Staatsaufträge erfüllt",
  "Промышленный магнат": "Industriemagnat", "Суммарная выручка от продаж и контрактов": "Gesamtumsatz aus Verkäufen und Verträgen",
  "Открытый завод": "Offenes Werk", "Заработано на экскурсиях и сервисном центре": "Durch Werksführungen und Servicezentrum verdient",
  "Без ранга": "Ohne Rang", "Бронза": "Bronze", "Серебро": "Silber", "Золото": "Gold", "Платина": "Platin",
  "Прогресс:": "Fortschritt:", "След. награда:": "Nächste Belohnung:", "Все ранги получены!": "Alle Ränge freigeschaltet!",
  "Легенда чугунской индустрии": "Legende der Gusseisenindustrie", "Ветеран:": "Veteran:",
  "Позывной и портрет для онлайн-рейтинга:": "Rufzeichen und Porträt für Online-Rangliste:",
  "Сохранить": "Speichern", "Опыт директора:": "Werksleiter-EP:", "Достигнут максимальный 100-й уровень легенды ЧТМЗ!": "Maximale Stufe 100 CHTMZ-Legende erreicht!",
  "Изменить девиз завода": "Werksmotto ändern", "Чистая выручка:": "Nettoerlös:", "с учётом 15% премии бригаде": "inkl. 15% Brigadeprämie",
  "Идеальный ОТК (+5%)": "Perfekte QS (+5%)", "Продать": "Verkaufen", "Инструмент:": "Werkzeug:", "Обувь:": "Schuhwerk:", "В штате": "Eingestellt",
  "Макс. уровень": "Max. Stufe", "Макс. ур.": "Max. St.", "Макс.": "Max.",
  "Экскурсия завершена:": "Werksführung beendet:", "Сервисный центр:": "Servicezentrum:", "Недостаточно средств": "Nicht genug Geld",
  "Оплачено": "Bezahlt", "Куплено": "Gekauft", "Заказ оформлен": "Bestellt", "Трактор продан": "Traktor verkauft",
  "Контракт выполнен": "Vertrag erfüllt", "Профиль сохранён": "Profil gespeichert",
  "Отчёт ночного дежурного": "Bericht des Nachtwächters", "Время смены без директора:": "Schichtzeit ohne Werksleiter:",
  "Ночная ставка": "Nachtsatz", "/час": "/Std.", "Лимит за 8 часов на": "8-Stunden-Limit bei", "Лимит за 24 часа на": "24-Stunden-Limit bei",
  "Начислено за смену:": "In der Schicht verdient:", "Забрать выручку за смену": "Schichterlös abholen", "Удвоить (×2)": "Verdoppeln (×2)",
  "1. Сборка кабины": "1. Kabinenmontage", "2. Силовая установка": "2. Antriebsstrang", "3. Охлаждение и капот": "3. Kühlung & Haube",
  "4. Монтаж кабины": "4. Kabinenaufbau", "5. Ходовая часть": "5. Fahrwerk", "(Авто)": "(Auto)",
  "Бригадир": "Vorarbeiter", "Ускорение постов и авто-подмена на ОТК": "Stations-Boost & Auto-Ersatz in der QS",
  "Мастер цеха": "Schichtmeister", "Автозапуск свободных постов линии": "Autostart freier Linienstationen",
  "Техническое обслуживание": "Wartung", "Текущий износ линии:": "Aktueller Linienverschleiß:", "Провести ТО": "Wartung durchführen",
  "Сервисный центр ЧТМЗ": "CHTMZ-Servicezentrum", "Федеральная сеть ЧТМЗ": "CHTMZ-Föderationsnetz",
  "Промышленные экскурсии": "Industrieführungen", "Международный форум": "Internationales Forum",
  "Автоматический склад-пост": "Automatisches Stationsregal", "Склад техники:": "Traktorlager:",
  "Авто-платформа": "Auto-Plattform", "Скорость тележек": "Wagentempo", "Авто-кран кабины": "Auto-Kabinenkran",
  "Скорость кран-балки": "Brückenkran-Tempo", "Логистический хаб ЧТМЗ": "CHTMZ-Logistikzentrum",
  "Фонд модернизации НИОКР (Инвестиции в завод)": "F&E-Modernisierungsfonds (Werksinvestitionen)",
  "Спецэмали быстрой сушки": "Schnelltrocknende Spezialemaille", "Усиленные подшипники конвейера": "Verstärkte Förderbandlager",
  "Представительство в Минпромторге": "Ministeriumsvertretung", "Лазерный стенд диагностики ОТК": "Laser-QS-Diagnosestand",
  "Ускоряет малярную камеру на всех линиях на 10% за уровень": "Beschleunigt die Lackierkabine um 10% pro Stufe",
  "Снижает износ оборудования линий на 14% за уровень": "Reduziert den Anlagenverschleiß um 14% pro Stufe",
  "Открывает +1 дополнительный слот активных контрактов": "Schaltet +1 zusätzlichen aktiven Vertragsslot frei",
  "Ускоряет проверку на стенде ОТК на 12% за уровень": "Beschleunigt die QS-Prüfung um 12% pro Stufe",
  "Сохранённая игра загружена.": "Gespeichertes Spiel geladen.",
  "Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.": "Erfülle 3 tägliche Aufgaben des Ministeriums, um den Premium-Tresor zu öffnen.",
  "Установить навесное оборудование": "Anbaugeräte montieren", "Выпустить тракторы на линии": "Traktoren auf Linien bauen",
  "Провести техобслуживание линии": "Linienwartung durchführen", "Собрать тракторы без брака": "Traktoren fehlerfrei montieren",
  "Выполнить контракты": "Verträge erfüllen", "Продать тракторы": "Traktoren verkaufen",
  "Награда:": "Belohnung:", "В работе": "In Arbeit", "Забрать": "Abholen", "Премия Министерства": "Ministeriumsprämie",
  "выполнено)": "erfüllt)", "Сейф дня:": "Tagestresor:", "Закрыто": "Gesperrt"
});
Object.assign(I18N_PHRASES.tr, {
  "Выбор языка / Language": "Dil Seçin", "Язык: Русский": "Dil: Türkçe",
  "Магазин": "Mağaza", "Снабжение": "Tedarik", "Склад завода ЧТМЗ": "CHTMZ Fabrika Deposu",
  "Биржа контрактов и План дня": "Sözleşme Borsası ve Günlük Plan", "Личное дело директора ЧТМЗ": "CHTMZ Müdür Dosyası",
  "Настройки цеха": "Atölye Ayarları", "Запчасти": "Yedek Parça", "Персонал": "Personel", "Цеха": "Atölyeler", "Развитие": "Ar-Ge",
  "Бустеры и VIP": "Güçlendirici & VIP", "Госбанк": "Devlet Bankası", "Готовая техника": "Hazır Traktörler",
  "Запасные детали": "Yedek Parçalar", "Госконтракты": "Devlet Sözleşmeleri", "План дня": "Günlük Plan",
  "Профиль": "Profil", "Табель 30 дн.": "30 Günlük Çizelge", "Лидеры": "Liderler",
  "Статистика": "İstatistikler", "Достижения": "Başarımlar", "Что нового (журнал обновлений)": "Yenilikler",
  "Звук цеха: ВКЛЮЧЁН": "Atölye Sesi: AÇIK", "Звук цеха: ВЫКЛЮЧЕН": "Atölye Sesi: KAPALI",
  "Мелодия цеха: ВКЛЮЧЕНА": "Müzik: AÇIK", "Мелодия цеха: ВЫКЛЮЧЕНА": "Müzik: KAPALI",
  "Пропустить обучение": "Eğitimi atla", "Обновить игру (сброс кэша)": "Oyunu güncelle (önbelleği sıfırla)",
  "Начать игру заново": "Oyunu yeniden başlat", "Войти": "Giriş yap", "Выйти": "Çıkış",
  "Облачное сохранение и перенос прогресса": "Bulut Kaydı ve İlerleme Aktarımı",
  "Площадка: Браузер (Web) • Вход без пароля по письму на почту": "Platform: Tarayıcı (Web) • E-posta koduyla şifresiz giriş",
  "Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.": "Bulut senkronizasyonu olmadan ilerleme yalnızca bu tarayıcıda saklanır ve önbellek temizlendiğinde kalıcı olarak kaybolabilir. Geliştirici kaydedilmemiş yerel verilerden sorumlu değildir.",
  "ПОСТ": "İSTASYON", "ПУСТО": "BOŞ", "Стеллаж:": "Raf:", "Кабин:": "Kabin:",
  "Сборка:": "Montaj:", "ОТК: Брак!": "KK: Hatalı!", "Доставка: разгрузка...": "Teslimat: boşaltılıyor...",
  "СБОРОЧНЫЙ ЦЕХ": "MONTAJ ATÖLYESİ", "линия": "hat", "МОДЕЛЬ:": "MODEL:",
  "ЧТМЗ-310 «Трудяга»": "CHTMZ-310 'Emekçi'", "Базовый колёсный работяга": "Temel tekerlekli iş traktörü",
  "ЧТМЗ-310.1 «Бурлак»": "CHTMZ-310.1 'Burlak'", "Усиленный промышленный тягач": "Güçlendirilmiş endüstriyel çekici",
  "ЧТМЗ-320 «Тайголом»": "CHTMZ-320 'Taygolom'", "Тяжёлый равноколёсный лесовоз": "Ağır eş tekerlekli tomruk traktörü",
  "ЧТМЗ-410Г «Мамонт»": "CHTMZ-410G 'Mamut'", "Гусеничный покоритель болот": "Paletli bataklık fatihi",
  "ЧТМЗ-500 «Титановоз»": "CHTMZ-500 'Titanovoz'", "Сверхтяжёлый карьерный гигант 6×6": "Süper ağır 6×6 maden devi",
  "Цех дооснащения": "Donanım Atölyesi", "Установка ковшей, отвалов и лебёдок": "Kepçe, bıçak ve vinç montajı",
  "Перейти": "Geç", "Активен": "Aktif", "Купить": "Satın al", "Заказать": "Sipariş et", "Улучшить": "Geliştir", "Нанять": "İşe al",
  "Тракторокомплект:": "Traktör Seti:", "Добавить в корзину все детали на 1 машину": "1 traktör için tüm parçaları sepete ekle",
  "+1 комплект": "+1 set", "Дефицит под активные контракты": "Aktif sözleşmeler için eksik parça",
  "Автоматически добрать недостающие детали для текущих заказов": "Mevcut siparişler için eksik parçaları otomatik tamamla",
  "Добрать": "Tamamla", "Каркас кабины": "Kabin İskeleti", "Остекление кабины": "Kabin Camları",
  "Приборная панель": "Gösterge Paneli", "Дизель «Молот-4Ц»": "Dizel 'Çekiç-4S'",
  "Дизель «Грохот-V8»": "Dizel 'Gürleme-V8'", "Дизель «Титан-V12»": "Dizel 'Titan-V12'",
  "КПП механическая": "Mekanik Şanzıman", "КПП усиленная": "Güçlendirilmiş Şanzıman",
  "Радиатор охлаждения": "Soğutma Radyatörü", "Капот стандартный": "Standart Kaput", "Капот усиленный": "Güçlendirilmiş Kaput",
  "Виброопоры кабины": "Kabin Takozları", "Колесо стандартное": "Standart Tekerlek", "Колесо широкое": "Geniş Tekerlek",
  "Колесо карьерное 6×6": "6×6 Maden Tekerleği", "Гусеничная лента": "Palet Şeridi",
  "Крыло стандартное": "Standart Çamurluk", "Крыло усиленное": "Güçlendirilmiş Çamurluk",
  "Фронтальный ковш": "Ön Yükleyici Kepçe", "Бульдозерный отвал": "Buldozer Bıçağı", "Лесной захват": "Tomruk Kıskacı",
  "Коммунальная щётка": "Belediye Fırçası", "Экскаваторный ковш": "Ekskavatör Kepçesi", "Трелёвочная лебёдка": "Tomruk Vinci",
  "[Ковш]": "[Kepçe]", "[Отвал]": "[Bıçak]", "[Захват]": "[Kıskaç]", "[Щётка]": "[Fırça]", "[Экскаватор]": "[Ekskavatör]", "[Лебёдка]": "[Vinç]",
  "Склад:": "Depo:", "Линия:": "Hat:", "В корзине:": "Sepette:", "Итого к оплате:": "Toplam tutar:",
  "Цена машины:": "Traktör fiyatı:", "Требуется:": "Gerekli:", "сейчас": "şimdi",
  "Активные контракты": "Aktif sözleşmeler", "Доступные заказы": "Mevcut siparişler",
  "Отлично, в цех!": "Harika, atölyeye!", "Сдать заказ": "Siparişi teslim et", "Взять заказ": "Siparişi al",
  "Сдать": "Teslim et", "Взять": "Al", "Срочный": "Acil",
  "Срочный госзаказ": "Acil devlet siparişi", "Коммерческий заказ": "Ticari sipariş"
});

Object.assign(I18N_PHRASES.tr, {
  "СПК «Заветы Урожая»": "Kooperatif 'Hasat Mirası'", "ООО «СнегПоКоленоДорСтрой»": "Ltd. 'DizBoyuKar YolYapı'",
  "Колхоз «Светлый Путь в Тупик»": "Kolhoz 'Çıkmaz Sokağa Aydınlık Yol'", "АРТЕЛЬ «ТяниТолкайСельхоз»": "Artel 'Çekİt Tarım'",
  "АО «КартошкаФриАгро»": "A.Ş. 'PatatesKızartması Tarım'", "ЗАО «ЯмаНаЯмеАвтодор»": "A.Ş. 'ÇukurÜstüneÇukur Karayolları'",
  "АО «ГлавТайгаЛесПром»": "A.Ş. 'AnaTayga OrmanSanayi'", "МУП «ГрязьИЛужи ЖКХ»": "Belediye 'Çamur ve SuBirikintisi'",
  "Трест «БульдозерБезТормозов»": "Tröst 'Frensiz Buldozer'", "Госзаказ: ГлавАгроПромСнаб": "Devlet Siparişi: AnaTarımTedarik",
  "ПМК «ПеньКолодаЛесоповал»": "Ekip 'Kütük ve Tomruk Kesim'", "Госзаказ: СеверМерзлотаТранс": "Devlet Siparişi: KuzeyDonmuşToprakNakliyat",
  "Концерн «БолотоходНеТонет»": "Holding 'BataklıkAracıBatmaz'", "Госзаказ: ГлавТундраНефтеГазСтрой": "Devlet Siparişi: TundraPetrolGazİnşaat",
  "Госзаказ: АрктикРудаКарьерПром": "Devlet Siparişi: ArktikCevherOcak",
  "Табель посещаемости директора": "Müdür Devam Çizelgesi", "Постоянный бонус передовика к выручке:": "Kalıcı öncü işçi gelir bonusu:",
  "Юбилейные смены (7, 14, 21, 28, 30 дн.) дают +2% навсегда!": "Yıldönümü vardiyaları (7, 14, 21, 28, 30g) kalıcı +2% verir!",
  "Поставьте отметку в табеле, чтобы забрать награду": "Ödülü almak için çizelgeyi imzalayın",
  "Расписаться": "İmzala", "Комплект": "Set", "2 Модуля": "2 Modül", "Беспл. ТО": "Ücretsiz Bakım",
  "Ваша лига:": "Liginiz:", "Бронзовый стапель": "Bronz Kızak", "Стальной конвейер": "Çelik Bant",
  "Чугунный гигант": "Dökme Demir Devi", "Элита ЧТМЗ": "CHTMZ Elit", "До конца пятилетки:": "5 Yıllık Plan bitişi:",
  "Онлайн-рейтинг": "Çevrimiçi Sıralama", "Пятилетка (7 дн.)": "5 Yıllık Plan (7g)", "Зал Славы": "Şöhretler Salonu",
  "Моя лига": "Ligim", "Все лиги": "Tüm Ligler", "Индекс": "Endeks", "Уровень": "Seviye",
  "Выпуск": "Üretim", "Прибыль": "Kâr", "(Вы)": "(Siz)",
  "Временные бустеры (Реклама или Червонцы)": "Geçici Güçlendiriciler (Reklam veya Çervonets)", "Реклама": "Reklam",
  "Ударная смена (15 мин)": "Şok Vardiyası (15 dk)", "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%": "Tüm hatlarda aşınmayı durdurur ve montajı +%15 hızlandırır",
  "Премия Минпромторга (20 мин)": "Bakanlık Primi (20 dk)", "Увеличивает денежную выручку с продаж и контрактов на +25%": "Satış ve sözleşme gelirlerini +%25 artırır",
  "Двойной опыт наставника (20 мин)": "Çifte Eğitmen DP'si (20 dk)", "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей": "Müdür DP'sini ikiye katlar (×2) ve ustaların terfisini hızlandırır",
  "Аварийный спецрейс снабжения": "Acil Özel Tedarik Seferi", "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии": "Mevcut hat için 1 traktörlük parça setini depoya anında teslim eder",
  "Срочный госзаказ на биржу": "Borsaya Acil Devlet Siparişi", "Обновляет биржу контрактов и добавляет выгодный государственный заказ": "Sözleşme borsasını yeniler ve kazançlı bir devlet siparişi ekler",
  "Постоянные VIP-улучшения (навсегда)": "Kalıcı VIP Yükseltmeleri",
  "Золотой пропуск подрядчика": "Altın Yüklenici Kartı", "+1 слот активных контрактов и +15% времени на срочные госзаказы": "+1 aktif sözleşme yuvası ve acil devlet siparişlerinde +%15 süre",
  "Экспортная ливрея ЧТМЗ": "CHTMZ İhracat Boyası", "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов": "Premium boya ve tüm traktör gelirlerinde kalıcı +%10 bonus",
  "Инженерный допуск ОТК": "KK Mühendislik Toleransı", "Снижает базовый шанс производственного брака на всех постах на 35%": "Tüm istasyonlarda temel üretim hatası şansını %35 azaltır",
  "Круглосуточная вахта (24ч)": "24 Saat Kesintisiz Nöbet", "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов": "Çevrimdışı gelir hesaplama sınırını 8 saatten 24 saate çıkarır",
  "Автоснабжение цеха": "Atölye Otomatik Tedarik", "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)": "Depoda parça sıfırlandığında otomatik parça seti sipariş eder (💰 yeterliyse)"
});
Object.assign(I18N_PHRASES.tr, {
  "Субсидии за рекламу (до 00:00)": "Reklam Destekleri (00:00'a kadar)", "сегодня": "bugün", "Смотреть": "İzle",
  "Дотация на червонцы": "Çervonets Desteği", "в казну директора за просмотр ролика": "video izleyerek müdür kasasına",
  "Аванс на запчасти": "Yedek Parça Avansı", "Пополнение бюджета на": "Bütçe takviyesi:",
  "Резервный ящик снабжения": "Yedek İkmal Sandığı", "случайных ходовых деталей на склад и": "rastgele yaygın parça depoya ve",
  "Обмен червонцев на бюджет": "Çervonets Bütçe Takası", "В бюджет завода:": "Fabrika bütçesine:", "дохода)": "gelir)",
  "Оборотный транш": "İşletme Dilimi", "Фонд модернизации": "Modernizasyon Fonu", "Государственный резерв": "Devlet Rezervi",
  "Пополнение червонцев": "Çervonets Yükle", "Кошелёк мастера": "Usta Cüzdanı", "Сейф начальника цеха": "Atölye Şefi Kasası",
  "Золотой запас директора": "Müdürün Altın Rezervi", "Мгновенное пополнение казны Золотых Червонцев": "Altın Çervonets hazinesini anında doldurur",
  "ХИТ": "POPÜLER", "ВЫГОДА": "FIRSAT", "Выпущено машин": "Üretilen araç", "Продано / сдано": "Satılan / teslim edilen",
  "Дооснащено спецтехники": "Donatılan özel araç", "Контрактов закрыто": "Tamamlanan sözleşme", "Выручка от продаж": "Satış geliri",
  "Доход (income)": "Pasif gelir", "Затраты завода": "Fabrika giderleri", "Чистая прибыль": "Net kâr",
  "Проверок ОТК": "KK denetimi", "Сборка без брака": "Hatasız montaj", "Устранено поломок": "Giderilen arıza", "Проведено ТО": "Yapılan bakım",
  "Конвейерный гигант": "Montaj Hattı Devi", "Собрано тракторов на линиях завода": "Fabrika hatlarında monte edilen traktör sayısı",
  "Знак качества ЧТМЗ": "CHTMZ Kalite Damgası", "Пройдено проверок ОТК без единого брака": "Tek hatasız geçilen kalite kontrol sayısı",
  "Мастер спецоснастки": "Özel Donanım Ustası", "Дооснащено спецтехники навесным оборудованием": "Ekipmanla donatılan özel araç sayısı",
  "Надёжный поставщик": "Güvenilir Tedarikçi", "Выполнено коммерческих и госконтрактов": "Tamamlanan ticari ve devlet sözleşmeleri",
  "Промышленный магнат": "Sanayi Kralı", "Суммарная выручка от продаж и контрактов": "Satış ve sözleşmelerden elde edilen toplam gelir",
  "Открытый завод": "Açık Fabrika", "Заработано на экскурсиях и сервисном центре": "Turlar ve servis merkezinden kazanılan gelir",
  "Без ранга": "Rütbesiz", "Бронза": "Bronz", "Серебро": "Gümüş", "Золото": "Altın", "Платина": "Platin",
  "Прогресс:": "İlerleme:", "След. награда:": "Sonraki ödül:", "Все ранги получены!": "Tüm rütbeler alındı!",
  "Легенда чугунской индустрии": "Dökme Demir Sanayi Efsanesi", "Ветеран:": "Kıdem:",
  "Позывной и портрет для онлайн-рейтинга:": "Çevrimiçi sıralama için çağrı adı ve portre:",
  "Сохранить": "Kaydet", "Опыт директора:": "Müdür DP:", "Достигнут максимальный 100-й уровень легенды ЧТМЗ!": "CHTMZ Efsanesi maksimum 100. seviyeye ulaşıldı!",
  "Изменить девиз завода": "Fabrika sloganını değiştir", "Чистая выручка:": "Net gelir:", "с учётом 15% премии бригаде": "%15 ekip primi dahil",
  "Идеальный ОТК (+5%)": "Kusursuz KK (+%5)", "Продать": "Sat", "Инструмент:": "Alet:", "Обувь:": "Ayakkabı:", "В штате": "Kadroda",
  "Макс. уровень": "Maks. seviye", "Макс. ур.": "Maks. sv.", "Макс.": "Maks.",
  "Экскурсия завершена:": "Fabrika turu tamamlandı:", "Сервисный центр:": "Servis merkezi:", "Недостаточно средств": "Yetersiz bakiye",
  "Оплачено": "Ödendi", "Куплено": "Satın alındı", "Заказ оформлен": "Sipariş verildi", "Трактор продан": "Traktör satıldı",
  "Контракт выполнен": "Sözleşme tamamlandı", "Профиль сохранён": "Profil kaydedildi",
  "Отчёт ночного дежурного": "Gece Nöbetçisi Raporu", "Время смены без директора:": "Müdürsüz vardiya süresi:",
  "Ночная ставка": "Gece tarifesi", "/час": "/sa", "Лимит за 8 часов на": "8 saatlik sınır:", "Лимит за 24 часа на": "24 saatlik sınır:",
  "Начислено за смену:": "Vardiya kazancı:", "Забрать выручку за смену": "Vardiya gelirini al", "Удвоить (×2)": "İkiye katla (×2)",
  "1. Сборка кабины": "1. Kabin Montajı", "2. Силовая установка": "2. Güç Ünitesi", "3. Охлаждение и капот": "3. Soğutma ve Kaput",
  "4. Монтаж кабины": "4. Kabin Yerleştirme", "5. Ходовая часть": "5. Yürüyüş Takımı", "(Авто)": "(Oto)",
  "Бригадир": "Ekip Başı", "Ускорение постов и авто-подмена на ОТК": "İstasyon hızlandırma ve KK oto-ikame",
  "Мастер цеха": "Vardiya Amiri", "Автозапуск свободных постов линии": "Boş hat istasyonlarını otomatik başlatma",
  "Техническое обслуживание": "Teknik Bakım", "Текущий износ линии:": "Mevcut hat aşınması:", "Провести ТО": "Bakım Yap",
  "Сервисный центр ЧТМЗ": "CHTMZ Servis Merkezi", "Федеральная сеть ЧТМЗ": "CHTMZ Federal Ağı",
  "Промышленные экскурсии": "Endüstriyel Turlar", "Международный форум": "Uluslararası Forum",
  "Автоматический склад-пост": "Otomatik İstasyon Rafı", "Склад техники:": "Araç deposu:",
  "Авто-платформа": "Oto-Platform", "Скорость тележек": "Vagon hızı", "Авто-кран кабины": "Oto Kabin Vinci",
  "Скорость кран-балки": "Gezer vinç hızı", "Логистический хаб ЧТМЗ": "CHTMZ Lojistik Merkezi",
  "Фонд модернизации НИОКР (Инвестиции в завод)": "Ar-Ge Modernizasyon Fonu (Fabrika Yatırımları)",
  "Спецэмали быстрой сушки": "Hızlı Kuruyan Özel Emayeler", "Усиленные подшипники конвейера": "Güçlendirilmiş Konveyör Rulmanları",
  "Представительство в Минпромторге": "Bakanlık Temsilciliği", "Лазерный стенд диагностики ОТК": "Lazer KK Tanı Standı",
  "Ускоряет малярную камеру на всех линиях на 10% за уровень": "Tüm hatlarda boya kabinini seviye başına %10 hızlandırır",
  "Снижает износ оборудования линий на 14% за уровень": "Hat ekipmanı aşınmasını seviye başına %14 azaltır",
  "Открывает +1 дополнительный слот активных контрактов": "+1 ek aktif sözleşme yuvası açar",
  "Ускоряет проверку на стенде ОТК на 12% за уровень": "KK standı kontrolünü seviye başına %12 hızlandırır",
  "Сохранённая игра загружена.": "Kayıtlı oyun yüklendi.",
  "Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.": "Müdürün özel kasasını açmak için Bakanlığın 3 günlük görevini tamamlayın.",
  "Установить навесное оборудование": "Ekipman monte et", "Выпустить тракторы на линии": "Hatlarda traktör üret",
  "Провести техобслуживание линии": "Hat bakımı yap", "Собрать тракторы без брака": "Hatasız traktör monte et",
  "Выполнить контракты": "Sözleşmeleri tamamla", "Продать тракторы": "Traktör sat",
  "Награда:": "Ödül:", "В работе": "Devam ediyor", "Забрать": "Al", "Премия Министерства": "Bakanlık Primi",
  "выполнено)": "tamamlandı)", "Сейф дня:": "Günün kasası:", "Закрыто": "Kilitli"
});
Object.assign(I18N_PHRASES.pt, {
  "Выбор языка / Language": "Escolher Idioma", "Язык: Русский": "Idioma: Português",
  "Магазин": "Loja", "Снабжение": "Suprimentos", "Склад завода ЧТМЗ": "Armazém CHTMZ",
  "Биржа контрактов и План дня": "Bolsa de Contratos e Plano Diário", "Личное дело директора ЧТМЗ": "Dossiê do Diretor CHTMZ",
  "Настройки цеха": "Configurações da Oficina", "Запчасти": "Peças", "Персонал": "Equipe", "Цеха": "Oficinas", "Развитие": "P&D",
  "Бустеры и VIP": "Boosters e VIP", "Госбанк": "Banco Estatal", "Готовая техника": "Tratores Prontos",
  "Запасные детали": "Peças Sobressalentes", "Госконтракты": "Contratos Estatais", "План дня": "Plano Diário",
  "Профиль": "Perfil", "Табель 30 дн.": "Ponto 30d", "Лидеры": "Líderes",
  "Статистика": "Estatísticas", "Достижения": "Conquistas", "Что нового (журнал обновлений)": "Novidades",
  "Звук цеха: ВКЛЮЧЁН": "Som da oficina: LIGADO", "Звук цеха: ВЫКЛЮЧЕН": "Som da oficina: DESLIGADO",
  "Мелодия цеха: ВКЛЮЧЕНА": "Música: LIGADA", "Мелодия цеха: ВЫКЛЮЧЕНА": "Música: DESLIGADA",
  "Пропустить обучение": "Pular tutorial", "Обновить игру (сброс кэша)": "Atualizar jogo (limpar cache)",
  "Начать игру заново": "Reiniciar jogo", "Войти": "Entrar", "Выйти": "Sair",
  "Облачное сохранение и перенос прогресса": "Salvamento na nuvem e transferência",
  "Площадка: Браузер (Web) • Вход без пароля по письму на почту": "Plataforma: Navegador (Web) • Login sem senha por e-mail",
  "Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.": "Sem sincronização na nuvem, o progresso fica salvo apenas neste navegador e pode ser perdido ao limpar o cache ou trocar de dispositivo. O desenvolvedor não se responsabiliza por dados locais não salvos.",
  "ПОСТ": "POSTO", "ПУСТО": "VAZIO", "Стеллаж:": "Prateleira:", "Кабин:": "Cabines:",
  "Сборка:": "Montagem:", "ОТК: Брак!": "CQ: Defeito!", "Доставка: разгрузка...": "Entrega: descarregando...",
  "СБОРОЧНЫЙ ЦЕХ": "OFICINA DE MONTAGEM", "линия": "linha", "МОДЕЛЬ:": "MODELO:",
  "ЧТМЗ-310 «Трудяга»": "CHTMZ-310 'Trabalhador'", "Базовый колёсный работяга": "Trator básico de rodas",
  "ЧТМЗ-310.1 «Бурлак»": "CHTMZ-310.1 'Burlak'", "Усиленный промышленный тягач": "Trator industrial reforçado",
  "ЧТМЗ-320 «Тайголом»": "CHTMZ-320 'Taigolom'", "Тяжёлый равноколёсный лесовоз": "Trator florestal pesado de rodas iguais",
  "ЧТМЗ-410Г «Мамонт»": "CHTMZ-410G 'Mamute'", "Гусеничный покоритель болот": "Conquistador de pântanos sobre esteiras",
  "ЧТМЗ-500 «Титановоз»": "CHTMZ-500 'Titanovoz'", "Сверхтяжёлый карьерный гигант 6×6": "Gigante de mineração superpesado 6×6",
  "Цех дооснащения": "Oficina de Equipamentos", "Установка ковшей, отвалов и лебёдок": "Instalação de pás, lâminas e guinchos",
  "Перейти": "Mudar", "Активен": "Ativo", "Купить": "Comprar", "Заказать": "Pedir", "Улучшить": "Melhorar", "Нанять": "Contratar",
  "Тракторокомплект:": "Kit de trator:", "Добавить в корзину все детали на 1 машину": "Adicionar todas as peças para 1 trator ao carrinho",
  "+1 комплект": "+1 kit", "Дефицит под активные контракты": "Falta para contratos ativos",
  "Автоматически добрать недостающие детали для текущих заказов": "Adicionar automaticamente peças faltantes para pedidos atuais",
  "Добрать": "Completar", "Каркас кабины": "Estrutura da cabine", "Остекление кабины": "Env envidraçamento da cabine",
  "Приборная панель": "Painel de instrumentos", "Дизель «Молот-4Ц»": "Diesel 'Martelo-4C'",
  "Дизель «Грохот-V8»": "Diesel 'Trovão-V8'", "Дизель «Титан-V12»": "Diesel 'Titã-V12'",
  "КПП механическая": "Câmbio manual", "КПП усиленная": "Câmbio reforçado",
  "Радиатор охлаждения": "Radiador de arrefecimento", "Капот стандартный": "Capô padrão", "Капот усиленный": "Capô reforçado",
  "Виброопоры кабины": "Coxins da cabine", "Колесо стандартное": "Roda padrão", "Колесо широкое": "Roda larga",
  "Колесо карьерное 6×6": "Roda de mineração 6×6", "Гусеничная лента": "Esteira de tração",
  "Крыло стандартное": "Para-lama padrão", "Крыло усиленное": "Para-lama reforçado",
  "Фронтальный ковш": "Pá carregadeira frontal", "Бульдозерный отвал": "Lâmina buldôzer", "Лесной захват": "Garra florestal",
  "Коммунальная щётка": "Escova municipal", "Экскаваторный ковш": "Caçamba escavadeira", "Трелёвочная лебёдка": "Guincho florestal",
  "[Ковш]": "[Pá]", "[Отвал]": "[Lâmina]", "[Захват]": "[Garra]", "[Щётка]": "[Escova]", "[Экскаватор]": "[Escavadeira]", "[Лебёдка]": "[Guincho]",
  "Склад:": "Estoque:", "Линия:": "Linha:", "В корзине:": "No carrinho:", "Итого к оплате:": "Total a pagar:",
  "Цена машины:": "Preço do trator:", "Требуется:": "Requer:", "сейчас": "agora",
  "Активные контракты": "Contratos ativos", "Доступные заказы": "Pedidos disponíveis",
  "Отлично, в цех!": "Ótimo, para a oficina!", "Сдать заказ": "Entregar pedido", "Взять заказ": "Aceitar pedido",
  "Сдать": "Entregar", "Взять": "Aceitar", "Срочный": "Urgente",
  "Срочный госзаказ": "Pedido estatal urgente", "Коммерческий заказ": "Pedido comercial"
});
Object.assign(I18N_PHRASES.pt, {
  "СПК «Заветы Урожая»": "Cooperativa 'Legado da Colheita'", "ООО «СнегПоКоленоДорСтрой»": "Ltda. 'Estradas NeveNoJoelho'",
  "Колхоз «Светлый Путь в Тупик»": "Kolhoz 'Caminho Iluminado ao Beco'", "АРТЕЛЬ «ТяниТолкайСельхоз»": "Artel 'PuxaEmpurra Agro'",
  "АО «КартошкаФриАгро»": "S.A. 'BatataFrita Agro'", "ЗАО «ЯмаНаЯмеАвтодор»": "S.A. 'BuracoSobreBuraco Rodovias'",
  "АО «ГлавТайгаЛесПром»": "S.A. 'Madeireira GrandeTaiga'", "МУП «ГрязьИЛужи ЖКХ»": "Empresa Municipal 'Lama e Poças'",
  "Трест «БульдозерБезТормозов»": "Consórcio 'Trator Sem Freios'", "Госзаказ: ГлавАгроПромСнаб": "Pedido Estatal: SuprimentoAgroPrincipal",
  "ПМК «ПеньКолодаЛесоповал»": "Equipe 'Toco e Tronco Florestal'", "Госзаказ: СеверМерзлотаТранс": "Pedido Estatal: TransPermafrostNorte",
  "Концерн «БолотоходНеТонет»": "Grupo 'PântanoNãoAfunda'", "Госзаказ: ГлавТундраНефтеГазСтрой": "Pedido Estatal: GásPetróleoTundra",
  "Госзаказ: АрктикРудаКарьерПром": "Pedido Estatal: MineraçãoÁrtica",
  "Табель посещаемости директора": "Folha de Ponto do Diretor", "Постоянный бонус передовика к выручке:": "Bônus permanente de vanguarda na receita:",
  "Юбилейные смены (7, 14, 21, 28, 30 дн.) дают +2% навсегда!": "Turnos de aniversário (7, 14, 21, 28, 30d) dão +2% para sempre!",
  "Поставьте отметку в табеле, чтобы забрать награду": "Assine a folha de ponto para resgatar a recompensa",
  "Расписаться": "Assinar", "Комплект": "Kit", "2 Модуля": "2 Módulos", "Беспл. ТО": "Manut. Grátis",
  "Ваша лига:": "Sua liga:", "Бронзовый стапель": "Estaleiro de Bronze", "Стальной конвейер": "Esteira de Aço",
  "Чугунный гигант": "Gigante de Ferro Fundido", "Элита ЧТМЗ": "Elite CHTMZ", "До конца пятилетки:": "Fim do plano quinquenal:",
  "Онлайн-рейтинг": "Ranking Online", "Пятилетка (7 дн.)": "Plano 5 Anos (7d)", "Зал Славы": "Hall da Fama",
  "Моя лига": "Minha Liga", "Все лиги": "Todas as Ligas", "Индекс": "Índice", "Уровень": "Nível",
  "Выпуск": "Produzidos", "Прибыль": "Lucro", "(Вы)": "(Você)",
  "Временные бустеры (Реклама или Червонцы)": "Boosters Temporários (Anúncio ou Chervontsy)", "Реклама": "Anúncio",
  "Ударная смена (15 мин)": "Turno de Choque (15 min)", "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%": "Desativa o desgaste em todas as linhas e acelera a montagem em +15%",
  "Премия Минпромторга (20 мин)": "Bônus do Ministério (20 min)", "Увеличивает денежную выручку с продаж и контрактов на +25%": "Aumenta a receita de vendas e contratos em +25%",
  "Двойной опыт наставника (20 мин)": "XP Duplo de Mentor (20 min)", "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей": "Dobra (×2) o XP do diretor e acelera a promoção dos mecânicos",
  "Аварийный спецрейс снабжения": "Envio Especial de Emergência", "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии": "Entrega na hora um kit de peças para 1 trator da linha atual",
  "Срочный госзаказ на биржу": "Pedido Estatal Urgente na Bolsa", "Обновляет биржу контрактов и добавляет выгодный государственный заказ": "Atualiza a bolsa de contratos e adiciona um pedido estatal lucrativo",
  "Постоянные VIP-улучшения (навсегда)": "Melhorias VIP Permanentes",
  "Золотой пропуск подрядчика": "Passe Dourado de Empreiteiro", "+1 слот активных контрактов и +15% времени на срочные госзаказы": "+1 vaga de contratos ativos e +15% de tempo em pedidos estatais",
  "Экспортная ливрея ЧТМЗ": "Pintura de Exportação CHTMZ", "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов": "Pintura premium e bônus permanente de +10% na receita de todos os tratores",
  "Инженерный допуск ОТК": "Tolerância de Engenharia CQ", "Снижает базовый шанс производственного брака на всех постах на 35%": "Reduz a chance base de defeitos de fabricação em todos os postos em 35%",
  "Круглосуточная вахта (24ч)": "Turno Contínuo (24h)", "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов": "Aumenta o limite máximo de cálculo de renda offline de 8 para 24 horas",
  "Автоснабжение цеха": "Autoabastecimento da Oficina", "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)": "Encomenda automaticamente um kit de peças ao zerar o estoque (se houver 💰)"
});
Object.assign(I18N_PHRASES.pt, {
  "Субсидии за рекламу (до 00:00)": "Subsídios por Anúncio (até 00:00)", "сегодня": "hoje", "Смотреть": "Assistir",
  "Дотация на червонцы": "Subsídio de Chervontsy", "в казну директора за просмотр ролика": "para o cofre do diretor ao assistir um anúncio",
  "Аванс на запчасти": "Adiantamento para Peças", "Пополнение бюджета на": "Reforço de orçamento em",
  "Резервный ящик снабжения": "Caixa de Suprimentos de Reserva", "случайных ходовых деталей на склад и": "peças populares aleatórias ao estoque e",
  "Обмен червонцев на бюджет": "Trocar Chervontsy por Orçamento", "В бюджет завода:": "Para o orçamento:", "дохода)": "renda)",
  "Оборотный транш": "Parcela Circulante", "Фонд модернизации": "Fundo de Modernização", "Государственный резерв": "Reserva Estatal",
  "Пополнение червонцев": "Recarregar Chervontsy", "Кошелёк мастера": "Carteira do Mestre", "Сейф начальника цеха": "Cofre do Chefe de Oficina",
  "Золотой запас директора": "Reserva de Ouro do Diretor", "Мгновенное пополнение казны Золотых Червонцев": "Recarga instantânea de Chervontsy de Ouro",
  "ХИТ": "TOP", "ВЫГОДА": "OFERTA", "Выпущено машин": "Tratores fabricados", "Продано / сдано": "Vendidos / entregues",
  "Дооснащено спецтехники": "Veículos equipados", "Контрактов закрыто": "Contratos fechados", "Выручка от продаж": "Receita de vendas",
  "Доход (income)": "Renda passiva", "Затраты завода": "Custos da fábrica", "Чистая прибыль": "Lucro líquido",
  "Проверок ОТК": "Inspeções CQ", "Сборка без брака": "Montagem sem defeitos", "Устранено поломок": "Falhas reparadas", "Проведено ТО": "Manutenções feitas",
  "Конвейерный гигант": "Gigante da Montagem", "Собрано тракторов на линиях завода": "Tratores montados nas linhas da fábrica",
  "Знак качества ЧТМЗ": "Selo de Qualidade CHTMZ", "Пройдено проверок ОТК без единого брака": "Inspeções de qualidade aprovadas sem defeitos",
  "Мастер спецоснастки": "Mestre em Equipamentos", "Дооснащено спецтехники навесным оборудованием": "Veículos especiais equipados com implementos",
  "Надёжный поставщик": "Fornecedor Confiável", "Выполнено коммерческих и госконтрактов": "Contratos comerciais e estatais concluídos",
  "Промышленный магнат": "Magnata Industrial", "Суммарная выручка от продаж и контрактов": "Receita total de vendas e contratos",
  "Открытый завод": "Fábrica Aberta", "Заработано на экскурсиях и сервисном центре": "Ganho com excursões e centro de serviço",
  "Без ранга": "Sem patente", "Бронза": "Bronze", "Серебро": "Prata", "Золото": "Ouro", "Платина": "Platina",
  "Прогресс:": "Progresso:", "След. награда:": "Próxima recompensa:", "Все ранги получены!": "Todas as patentes obtidas!",
  "Легенда чугунской индустрии": "Lenda da Indústria do Ferro", "Ветеран:": "Veterano:",
  "Позывной и портрет для онлайн-рейтинга:": "Codinome e retrato para ranking online:",
  "Сохранить": "Salvar", "Опыт директора:": "XP do diretor:", "Достигнут максимальный 100-й уровень легенды ЧТМЗ!": "Nível máximo 100 de Lenda CHTMZ alcançado!",
  "Изменить девиз завода": "Alterar lema da fábrica", "Чистая выручка:": "Receita líquida:", "с учётом 15% премии бригаде": "incl. 15% bônus da equipe",
  "Идеальный ОТК (+5%)": "CQ Impecável (+5%)", "Продать": "Vender", "Инструмент:": "Ferramenta:", "Обувь:": "Calçado:", "В штате": "Contratado",
  "Макс. уровень": "Nível máx.", "Макс. ур.": "Nv. máx.", "Макс.": "Máx.",
  "Экскурсия завершена:": "Excursão concluída:", "Сервисный центр:": "Centro de serviço:", "Недостаточно средств": "Fundos insuficientes",
  "Оплачено": "Pago", "Куплено": "Comprado", "Заказ оформлен": "Pedido feito", "Трактор продан": "Trator vendido",
  "Контракт выполнен": "Contrato concluído", "Профиль сохранён": "Perfil salvo",
  "Отчёт ночного дежурного": "Relatório do Vigia Noturno", "Время смены без директора:": "Tempo de turno sem diretor:",
  "Ночная ставка": "Taxa noturna", "/час": "/h", "Лимит за 8 часов на": "Limite de 8 horas em", "Лимит за 24 часа на": "Limite de 24 horas em",
  "Начислено за смену:": "Acumulado no turno:", "Забрать выручку за смену": "Coletar receita do turno", "Удвоить (×2)": "Dobrar (×2)",
  "1. Сборка кабины": "1. Montagem da cabine", "2. Силовая установка": "2. Grupo motopropulsor", "3. Охлаждение и капот": "3. Arrefecimento e capô",
  "4. Монтаж кабины": "4. Instalação da cabine", "5. Ходовая часть": "5. Trem de rodagem", "(Авто)": "(Auto)",
  "Бригадир": "Encarregado", "Ускорение постов и авто-подмена на ОТК": "Aceleração de postos e substituição auto no CQ",
  "Мастер цеха": "Chefe de turno", "Автозапуск свободных постов линии": "Início automático de postos livres",
  "Техническое обслуживание": "Manutenção", "Текущий износ линии:": "Desgaste atual da linha:", "Провести ТО": "Fazer manut.",
  "Сервисный центр ЧТМЗ": "Centro de Serviço CHTMZ", "Федеральная сеть ЧТМЗ": "Rede Federal CHTMZ",
  "Промышленные экскурсии": "Excursões Industriais", "Международный форум": "Fórum Internacional",
  "Автоматический склад-пост": "Prateleira Automática de Posto", "Склад техники:": "Estoque de tratores:",
  "Авто-платформа": "Auto-Plataforma", "Скорость тележек": "Velocidade dos carros", "Авто-кран кабины": "Guindaste Auto de Cabine",
  "Скорость кран-балки": "Velocidade da ponte rolante", "Логистический хаб ЧТМЗ": "Centro Logístico CHTMZ",
  "Фонд модернизации НИОКР (Инвестиции в завод)": "Fundo de Modernização P&D (Investimentos)",
  "Спецэмали быстрой сушки": "Esmaltes de Secagem Rápida", "Усиленные подшипники конвейера": "Rolamentos Reforçados da Esteira",
  "Представительство в Минпромторге": "Escritório no Ministério", "Лазерный стенд диагностики ОТК": "Bancada Laser de Diagnóstico CQ",
  "Ускоряет малярную камеру на всех линиях на 10% за уровень": "Acelera a cabine de pintura em 10% por nível",
  "Снижает износ оборудования линий на 14% за уровень": "Reduz o desgaste dos equipamentos em 14% por nível",
  "Открывает +1 дополнительный слот активных контрактов": "Desbloqueia +1 vaga extra de contratos ativos",
  "Ускоряет проверку на стенде ОТК на 12% за уровень": "Acelera a inspeção na bancada CQ em 12% por nível",
  "Сохранённая игра загружена.": "Jogo salvo carregado.",
  "Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.": "Conclua 3 tarefas diárias do Ministério para abrir o cofre premium do diretor.",
  "Установить навесное оборудование": "Instalar implementos", "Выпустить тракторы на линии": "Fabricar tratores nas linhas",
  "Провести техобслуживание линии": "Realizar manutenção da linha", "Собрать тракторы без брака": "Montar tratores sem defeitos",
  "Выполнить контракты": "Concluir contratos", "Продать тракторы": "Vender tratores",
  "Награда:": "Recompensa:", "В работе": "Em andamento", "Забрать": "Resgatar", "Премия Министерства": "Bônus do Ministério",
  "выполнено)": "concluído)", "Сейф дня:": "Cofre do dia:", "Закрыто": "Bloqueado"
});

Object.assign(I18N_PHRASES.ar, {
  "Выбор языка / Language": "اختر اللغة", "Язык: Русский": "اللغة: العربية",
  "Магазин": "المتجر", "Снабжение": "الإمدادات", "Склад завода ЧТМЗ": "مستودع مصنع CHTMZ",
  "Биржа контрактов и План дня": "بورصة العقود والخطة اليومية", "Личное дело директора ЧТМЗ": "ملف مدير CHTMZ",
  "Настройки цеха": "إعدادات الورشة", "Запчасти": "قطع الغيار", "Персонал": "الموظفون", "Цеха": "الورش", "Развитие": "التطوير",
  "Бустеры и VIP": "المعززات و VIP", "Госбанк": "البنك الحكومي", "Готовая техника": "الجرارات الجاهزة",
  "Запасные детали": "قطع احتياطية", "Госконтракты": "عقود حكومية", "План дня": "الخطة اليومية",
  "Профиль": "الملف الشخصي", "Табель 30 дн.": "سجل 30 يوماً", "Лидеры": "المتصدرون",
  "Статистика": "الإحصائيات", "Достижения": "الإنجازات", "Что нового (журнал обновлений)": "ما الجديد",
  "Звук цеха: ВКЛЮЧЁН": "صوت الورشة: مفعّل", "Звук цеха: ВЫКЛЮЧЕН": "صوت الورشة: متوقف",
  "Мелодия цеха: ВКЛЮЧЕНА": "الموسيقى: مفعّلة", "Мелодия цеха: ВЫКЛЮЧЕНА": "الموسيقى: متوقفة",
  "Пропустить обучение": "تخطي التعليم", "Обновить игру (сброс кэша)": "تحديث اللعبة (مسح التخزين المؤقت)",
  "Начать игру заново": "إعادة بدء اللعبة", "Войти": "دخول", "Выйти": "خروج",
  "Облачное сохранение и перенос прогресса": "الحفظ السحابي ونقل التقدم",
  "Площадка: Браузер (Web) • Вход без пароля по письму на почту": "المنصة: المتصفح (Web) • تسجيل دخول بدون كلمة مرور عبر البريد",
  "Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.": "بدون الربط السحابي، يُحفظ التقدم في ذاكرة هذا المتصفح فقط وقد يُفقد نهائياً عند مسح البيانات أو تغيير الجهاز. المطور غير مسؤول عن فقدان البيانات غير المحفوظة سحابياً.",
  "ПОСТ": "محطة", "ПУСТО": "فارغ", "Стеллаж:": "الرف:", "Кабин:": "الكابينات:",
  "Сборка:": "التجميع:", "ОТК: Брак!": "الجودة: عيب!", "Доставка: разгрузка...": "التسليم: جاري التفريغ...",
  "СБОРОЧНЫЙ ЦЕХ": "ورشة التجميع", "линия": "خط", "МОДЕЛЬ:": "الطراز:",
  "ЧТМЗ-310 «Трудяга»": "CHTMZ-310 «العامل»", "Базовый колёсный работяга": "جرار أساسي بعجلات",
  "ЧТМЗ-310.1 «Бурлак»": "CHTMZ-310.1 «بورلاك»", "Усиленный промышленный тягач": "جرار صناعي معزز",
  "ЧТМЗ-320 «Тайголом»": "CHTMZ-320 «تايغولوم»", "Тяжёлый равноколёсный лесовоз": "جرار غابات ثقيل متساوي العجلات",
  "ЧТМЗ-410Г «Мамонт»": "CHTMZ-410G «الماموث»", "Гусеничный покоритель болот": "قاهر المستنقعات المجنزر",
  "ЧТМЗ-500 «Титановоз»": "CHTMZ-500 «تيتانوفوز»", "Сверхтяжёлый карьерный гигант 6×6": "عملاق المحاجر فائق الثقل 6×6",
  "Цех дооснащения": "ورشة التجهيز", "Установка ковшей, отвалов и лебёдок": "تركيب الجرافات والشفرات والرافعات",
  "Перейти": "انتقال", "Активен": "نشط", "Купить": "شراء", "Заказать": "طلب", "Улучшить": "ترقية", "Нанять": "توظيف",
  "Тракторокомплект:": "طقم الجرار:", "Добавить в корзину все детали на 1 машину": "إضافة جميع قطع جرار واحد إلى السلة",
  "+1 комплект": "+1 طقم", "Дефицит под активные контракты": "النقص للعقود النشطة",
  "Автоматически добрать недостающие детали для текущих заказов": "إضافة القطع الناقصة تلقائياً للطلبات الحالية",
  "Добрать": "إكمال النقص", "Каркас кабины": "هيكل الكابينة", "Остекление кабины": "زجاج الكابينة",
  "Приборная панель": "لوحة العدادات", "Дизель «Молот-4Ц»": "محرك ديزل «المطرقة-4»",
  "Дизель «Грохот-V8»": "محرك ديزل «الرعد-V8»", "Дизель «Титан-V12»": "محرك ديزل «تيتان-V12»",
  "КПП механическая": "ناقل حركة يدوي", "КПП усиленная": "ناقل حركة معزز",
  "Радиатор охлаждения": "مبرد المحرك", "Капот стандартный": "غطاء محرك قياسي", "Капот усиленный": "غطاء محرك معزز",
  "Виброопоры кабины": "قواعد امتصاص اهتزاز الكابينة", "Колесо стандартное": "عجلة قياسية", "Колесо широкое": "عجلة عريضة",
  "Колесо карьерное 6×6": "عجلة محاجر 6×6", "Гусеничная лента": "جنزير مجنزر",
  "Крыло стандартное": "رفرف قياسي", "Крыло усиленное": "رفرف معزز",
  "Фронтальный ковш": "جرافة أمامية", "Бульдозерный отвал": "شفرة جرافة", "Лесной захват": "كلابة أخشاب",
  "Коммунальная щётка": "فرشاة بلدية", "Экскаваторный ковш": "دلو حفار", "Трелёвочная лебёдка": "رافعة سحب",
  "[Ковш]": "[جرافة]", "[Отвал]": "[شفرة]", "[Захват]": "[كلابة]", "[Щётка]": "[فرشاة]", "[Экскаватор]": "[حفار]", "[Лебёдка]": "[رافعة]",
  "Склад:": "المستودع:", "Линия:": "الخط:", "В корзине:": "في السلة:", "Итого к оплате:": "الإجمالي للدفع:",
  "Цена машины:": "سعر الجرار:", "Требуется:": "مطلوب:", "сейчас": "الآن",
  "Активные контракты": "العقود النشطة", "Доступные заказы": "الطلبات المتاحة",
  "Отлично, в цех!": "ممتاز، إلى الورشة!", "Сдать заказ": "تسليم الطلب", "Взять заказ": "قبول الطلب",
  "Сдать": "تسليم", "Взять": "قبول", "Срочный": "عاجل",
  "Срочный госзаказ": "طلب حكومي عاجل", "Коммерческий заказ": "طلب تجاري"
});
Object.assign(I18N_PHRASES.ar, {
  "СПК «Заветы Урожая»": "تعاونية «وصايا الحصاد»", "ООО «СнегПоКоленоДорСтрой»": "شركة «طرق الثلج حتى الركبة»",
  "Колхоз «Светлый Путь в Тупик»": "مزرعة «الطريق المشرق إلى طريق مسدود»", "АРТЕЛЬ «ТяниТолкайСельхоз»": "ورشة «اسحب وادفع الزراعية»",
  "АО «КартошкаФриАгро»": "شركة «البطاطس المقلية الزراعية»", "ЗАО «ЯмаНаЯмеАвтодор»": "شركة «حفرة فوق حفرة للطرق»",
  "АО «ГлавТайгаЛесПром»": "شركة «صناعة أخشاب التايغا»", "МУП «ГрязьИЛужи ЖКХ»": "مؤسسة «الطين والبرك للخدمات»",
  "Трест «БульдозерБезТормозов»": "مجموعة «جرافة بلا مكابح»", "Госзаказ: ГлавАгроПромСнаб": "طلب حكومي: الإمداد الزراعي العام",
  "ПМК «ПеньКолодаЛесоповал»": "فرقة «قطع الأخشاب والجذوع»", "Госзаказ: СеверМерзлотаТранс": "طلب حكومي: نقل الشمال المتجمد",
  "Концерн «БолотоходНеТонет»": "مؤسسة «عربة المستنقعات لا تغرق»", "Госзаказ: ГлавТундраНефтеГазСтрой": "طلب حكومي: إنشاءات نفط وغاز التندرا",
  "Госзаказ: АрктикРудаКарьерПром": "طلب حكومي: مناجم القطب الشمالي",
  "Табель посещаемости директора": "سجل حضور المدير", "Постоянный бонус передовика к выручке:": "مكافأة دائمة للأرباح:",
  "Юбилейные смены (7, 14, 21, 28, 30 дн.) дают +2% навсегда!": "المناوبات التذكارية (7، 14، 21، 28، 30 يوماً) تمنح +2% للأبد!",
  "Поставьте отметку в табеле, чтобы забрать награду": "وقّع في سجل الحضور لاستلام المكافأة",
  "Расписаться": "توقيع", "Комплект": "طقم", "2 Модуля": "وحدتان", "Беспл. ТО": "صيانة مجانية",
  "Ваша лига:": "دوريك:", "Бронзовый стапель": "المنصة البرونزية", "Стальной конвейер": "الناقل الفولاذي",
  "Чугунный гигант": "عملاق الحديد الزهر", "Элита ЧТМЗ": "نخبة CHTMZ", "До конца пятилетки:": "نهاية الخطة الخمسية:",
  "Онлайн-рейтинг": "التصنيف المباشر", "Пятилетка (7 дн.)": "خطة 5 سنوات (7 أيام)", "Зал Славы": "قاعة المشاهير",
  "Моя лига": "دوريي", "Все лиги": "كل الدوريات", "Индекс": "المؤشر", "Уровень": "المستوى",
  "Выпуск": "الإنتاج", "Прибыль": "الربح", "(Вы)": "(أنت)",
  "Временные бустеры (Реклама или Червонцы)": "معززات مؤقتة (إعلان أو عملات ذهبية)", "Реклама": "إعلان",
  "Ударная смена (15 мин)": "مناوبة صاعقة (15 دقيقة)", "Отключает износ оборудования на всех линиях и ускоряет сборку на +15%": "يوقف تآكل المعدات في جميع الخطوط ويسرّع التجميع بنسبة +15%",
  "Премия Минпромторга (20 мин)": "مكافأة الوزارة (20 دقيقة)", "Увеличивает денежную выручку с продаж и контрактов на +25%": "يزيد العائد النقدي من المبيعات والعقود بنسبة +25%",
  "Двойной опыт наставника (20 мин)": "خبرة مضاعفة للمدرب (20 دقيقة)", "Удваивает (×2) опыт директора и ускоряет прокачку разрядов слесарей": "يضاعف (×2) خبرة المدير ويسرّع ترقية درجات الفنيين",
  "Аварийный спецрейс снабжения": "رحلة إمداد طارئة", "Мгновенно доставляет на склад комплект деталей на 1 трактор текущей линии": "يسلّم فوراً طقم قطع لجرار واحد للخط الحالي إلى المستودع",
  "Срочный госзаказ на биржу": "طلب حكومي عاجل للبورصة", "Обновляет биржу контрактов и добавляет выгодный государственный заказ": "يحدّث بورصة العقود ويضيف طلباً حكومياً مربحاً",
  "Постоянные VIP-улучшения (навсегда)": "ترقيات VIP دائمة",
  "Золотой пропуск подрядчика": "تصريح المقاول الذهبي", "+1 слот активных контрактов и +15% времени на срочные госзаказы": "+1 خانة للعقود النشطة و+15% وقت للطلبات الحكومية العاجلة",
  "Экспортная ливрея ЧТМЗ": "طلاء التصدير CHTMZ", "Премиум-окраска и постоянный бонус +10% к выручке со всех тракторов": "طلاء فاخر ومكافأة دائمة +10% على أرباح جميع الجرارات",
  "Инженерный допуск ОТК": "تسامح الجودة الهندسي", "Снижает базовый шанс производственного брака на всех постах на 35%": "يقلل فرصة عيوب التصنيع الأساسية في جميع المحطات بنسبة 35%",
  "Круглосуточная вахта (24ч)": "مناوبة 24 ساعة", "Увеличивает максимальный лимит расчёта офлайн-дохода с 8 до 24 часов": "يزيد الحد الأقصى لحساب الدخل دون اتصال من 8 إلى 24 ساعة",
  "Автоснабжение цеха": "الإمداد التلقائي للورشة", "Автоматически заказывает комплект деталей при нуле на складе (если хватает 💰)": "يطلب تلقائياً طقم قطع عند نفاد المخزون (إذا توفر 💰)"
});

Object.assign(I18N_PHRASES.ar, {
  "Субсидии за рекламу (до 00:00)": "دعم الإعلانات (حتى 00:00)", "сегодня": "اليوم", "Смотреть": "مشاهدة",
  "Дотация на червонцы": "منحة العملات الذهبية", "в казну директора за просмотр ролика": "إلى خزينة المدير مقابل مشاهدة إعلان",
  "Аванс на запчасти": "سلفة قطع الغيار", "Пополнение бюджета на": "تعزيز الميزانية بمقدار",
  "Резервный ящик снабжения": "صندوق الإمداد الاحتياطي", "случайных ходовых деталей на склад и": "قطع غيار شائعة عشوائية للمستودع و",
  "Обмен червонцев на бюджет": "استبدال العملات بالميزانية", "В бюджет завода:": "إلى ميزانية المصنع:", "дохода)": "دخل)",
  "Оборотный транш": "شريحة تشغيلية", "Фонд модернизации": "صندوق التحديث", "Государственный резерв": "الاحتياطي الحكومي",
  "Пополнение червонцев": "شحن العملات الذهبية", "Кошелёк мастера": "محفظة المعلم", "Сейф начальника цеха": "خزنة رئيس الورشة",
  "Золотой запас директора": "احتياطي المدير الذهبي", "Мгновенное пополнение казны Золотых Червонцев": "شحن فوري لخزينة العملات الذهبية",
  "ХИТ": "الأكثر طلباً", "ВЫГОДА": "توفير", "Выпущено машин": "الجرارات المنتجة", "Продано / сдано": "المباعة / المسلمة",
  "Дооснащено спецтехники": "المعدات المجهزة", "Контрактов закрыто": "العقود المنجزة", "Выручка от продаж": "عائدات المبيعات",
  "Доход (income)": "الدخل السلبي", "Затраты завода": "نفقات المصنع", "Чистая прибыль": "صافي الربح",
  "Проверок ОТК": "فحوصات الجودة", "Сборка без брака": "التجميع بلا عيوب", "Устранено поломок": "الأعطال المصلحة", "Проведено ТО": "الصيانة المنفذة",
  "Конвейерный гигант": "عملاق خط التجميع", "Собрано тракторов на линиях завода": "جرارات تم تجميعها على خطوط المصنع",
  "Знак качества ЧТМЗ": "علامة جودة CHTMZ", "Пройдено проверок ОТК без единого брака": "فحوصات جودة اجتيزت بدون أي عيب",
  "Мастер спецоснастки": "خبير التجهيزات الخاصة", "Дооснащено спецтехники навесным оборудованием": "مركبات خاصة مجهزة بمعدات ملحقة",
  "Надёжный поставщик": "مورد موثوق", "Выполнено коммерческих и госконтрактов": "عقود تجارية وحكومية مكتملة",
  "Промышленный магнат": "قطب الصناعة", "Суммарная выручка от продаж и контрактов": "إجمالي العائدات من المبيعات والعقود",
  "Открытый завод": "المصنع المفتوح", "Заработано на экскурсиях и сервисном центре": "أرباح الجولات ومركز الخدمة",
  "Без ранга": "بلا رتبة", "Бронза": "برونزي", "Серебро": "فضي", "Золото": "ذهبي", "Платина": "بلاتيني",
  "Прогресс:": "التقدم:", "След. награда:": "المكافأة التالية:", "Все ранги получены!": "تم الحصول على جميع الرتب!",
  "Легенда чугунской индустрии": "أسطورة صناعة الحديد الزهر", "Ветеран:": "الخبرة:",
  "Позывной и портрет для онлайн-рейтинга:": "الاسم الرمزي والصورة للتصنيف المباشر:",
  "Сохранить": "حفظ", "Опыт директора:": "خبرة المدير:", "Достигнут максимальный 100-й уровень легенды ЧТМЗ!": "تم الوصول إلى المستوى الأقصى 100 أسطورة CHTMZ!",
  "Изменить девиз завода": "تغيير شعار المصنع", "Чистая выручка:": "صافي العائد:", "с учётом 15% премии бригаде": "شاملاً 15% مكافأة الفريق",
  "Идеальный ОТК (+5%)": "جودة مثالية (+5%)", "Продать": "بيع", "Инструмент:": "الأداة:", "Обувь:": "الأحذية:", "В штате": "موظف",
  "Макс. уровень": "الحد الأقصى", "Макс. ур.": "أقصى مستوى", "Макс.": "أقصى"
});
Object.assign(I18N_PHRASES.ar, {
  "Экскурсия завершена:": "انتهت الجولة:", "Сервисный центр:": "مركز الخدمة:", "Недостаточно средств": "الرصيد غير كافٍ",
  "Оплачено": "تم الدفع", "Куплено": "تم الشراء", "Заказ оформлен": "تم تقديم الطلب", "Трактор продан": "تم بيع الجرار",
  "Контракт выполнен": "تم إنجاز العقد", "Профиль сохранён": "تم حفظ الملف الشخصي",
  "Отчёт ночного дежурного": "تقرير المناوب الليلي", "Время смены без директора:": "مدة المناوبة بدون المدير:",
  "Ночная ставка": "التعرفة الليلية", "/час": "/ساعة", "Лимит за 8 часов на": "حد 8 ساعات عند", "Лимит за 24 часа на": "حد 24 ساعة عند",
  "Начислено за смену:": "المستحق عن المناوبة:", "Забрать выручку за смену": "استلام عائد المناوبة", "Удвоить (×2)": "مضاعفة (×2)",
  "1. Сборка кабины": "1. تجميع الكابينة", "2. Силовая установка": "2. وحدة الطاقة", "3. Охлаждение и капот": "3. التبريد وغطاء المحرك",
  "4. Монтаж кабины": "4. تركيب الكابينة", "5. Ходовая часть": "5. هيكل الحركة", "(Авто)": "(تلقائي)",
  "Бригадир": "رئيس العمال", "Ускорение постов и авто-подмена на ОТК": "تسريع المحطات والاستبدال التلقائي في الجودة",
  "Мастер цеха": "مدير الوردية", "Автозапуск свободных постов линии": "تشغيل تلقائي للمحطات الشاغرة",
  "Техническое обслуживание": "الصيانة الفنية", "Текущий износ линии:": "التآكل الحالي للخط:", "Провести ТО": "إجراء صيانة",
  "Сервисный центр ЧТМЗ": "مركز خدمة CHTMZ", "Федеральная сеть ЧТМЗ": "شبكة CHTMZ الفيدرالية",
  "Промышленные экскурсии": "جولات صناعية", "Международный форум": "المنتدى الدولي",
  "Автоматический склад-пост": "رف المحطة الآلي", "Склад техники:": "مخزون الجرارات:",
  "Авто-платформа": "منصة آلية", "Скорость тележек": "سرعة العربات", "Авто-кран кабины": "رافعة كابينة آلية",
  "Скорость кран-балки": "سرعة الرافعة الجسرية", "Логистический хаб ЧТМЗ": "المركز اللوجستي CHTMZ",
  "Фонд модернизации НИОКР (Инвестиции в завод)": "صندوق تحديث البحث والتطوير (استثمارات المصنع)",
  "Спецэмали быстрой сушки": "طلاء خاص سريع الجفاف", "Усиленные подшипники конвейера": "محامل ناقل معززة",
  "Представительство в Минпромторге": "مكتب تمثيل الوزارة", "Лазерный стенд диагностики ОТК": "منصة فحص الجودة بالليزر",
  "Ускоряет малярную камеру на всех линиях на 10% за уровень": "يسرّع غرفة الطلاء في جميع الخطوط بنسبة 10% لكل مستوى",
  "Снижает износ оборудования линий на 14% за уровень": "يقلل تآكل معدات الخطوط بنسبة 14% لكل مستوى",
  "Открывает +1 дополнительный слот активных контрактов": "يفتح +1 خانة إضافية للعقود النشطة",
  "Ускоряет проверку на стенде ОТК на 12% за уровень": "يسرّع الفحص على منصة الجودة بنسبة 12% لكل مستوى",
  "Сохранённая игра загружена.": "تم تحميل اللعبة المحفوظة.",
  "Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.": "أكمل 3 مهام يومية للوزارة لفتح خزنة المدير المميزة.",
  "Установить навесное оборудование": "تركيب المعدات الملحقة", "Выпустить тракторы на линии": "إنتاج جرارات على الخطوط",
  "Провести техобслуживание линии": "إجراء صيانة للخط", "Собрать тракторы без брака": "تجميع جرارات بلا عيوب",
  "Выполнить контракты": "إنجاز العقود", "Продать тракторы": "بيع الجرارات",
  "Награда:": "المكافأة:", "В работе": "قيد التنفيذ", "Забрать": "استلام", "Премия Министерства": "مكافأة الوزارة",
  "выполнено)": "مكتمل)", "Сейф дня:": "خزنة اليوم:", "Закрыто": "مغلق"
});

Object.keys(I18N_PHRASES).forEach(k => delete I18N_PHRASES[k]._sortedKeys);

window.addEventListener("DOMContentLoaded", () => {
  installMessageTranslator();
  applyGameLanguage(getGameLanguage());
  if (!_i18nObserver && document.body) {
    let scheduled = false;
    _i18nObserver = new MutationObserver(() => {
      installMessageTranslator();
      if (getGameLanguage() === "ru" || scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        translateNode(document.body);
      });
    });
    _i18nObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
});
