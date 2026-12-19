/* ================= 1. РАСЧЁТ ГАРАНТИРОВАННОГО ДОХОДА (INCOME) И ОФЛАЙН-ЛИМИТА ================= */
function getServiceCenterPayout() {
  if (!incomeState || incomeState.serviceLevel <= 0) return 0;
  const cfg = SERVICE_CENTER_CONFIG.levels[incomeState.serviceLevel];
  if (!cfg) return 0;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  return Math.round((cfg.baseIncome + (stats.totalBuilt || 0) * SERVICE_CENTER_CONFIG.perBuiltBonus) * vetMult);
}

function getExcursionPayout(linesVisited = 1) {
  if (!incomeState || incomeState.excursionLevel <= 0) return 0;
  const cfg = EXCURSION_CONFIG[incomeState.excursionLevel];
  if (!cfg) return 0;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  const mult = Math.max(1, Number(linesVisited) || 1);
  return Math.round(cfg.income * vetMult * mult);
}

function getExcursionContractBonus() {
  if (!incomeState || incomeState.excursionLevel <= 0) return 0;
  return EXCURSION_CONFIG[incomeState.excursionLevel]?.contractBonus || 0;
}

function getTotalIncomePerSecond() {
  let perSec = 0;
  if (incomeState && incomeState.serviceLevel > 0) {
    perSec += getServiceCenterPayout() / (SERVICE_CENTER_CONFIG.intervalMs / 1000);
  }
  if (incomeState && incomeState.excursionLevel > 0) {
    const cfg = EXCURSION_CONFIG[incomeState.excursionLevel];
    if (cfg) perSec += getExcursionPayout(1) / (cfg.intervalMs / 1000);
  }
  return perSec;
}

function getOfflineMax8hCap() {
  const lvl = Math.max(1, Math.min(100, playerProfile?.level || 1));
  if (lvl <= 10) return Math.round(2400 + ((lvl - 1) / 9) * 1600);
  if (lvl <= 25) return Math.round(4000 + ((lvl - 10) / 15) * 3500);
  if (lvl <= 50) return Math.round(7500 + ((lvl - 25) / 25) * 3500);
  return Math.round(11000 + ((lvl - 50) / 50) * 4000);
}

function getOfflineHourlyRate() {
  const cap8h = getOfflineMax8hCap();
  const maxHourlyByCap = cap8h / 8;
  const activePerSec = getTotalIncomePerSecond();
  const baseFloor = Math.round(cap8h / 16);
  const rawHourly = Math.max(baseFloor, activePerSec * 3600 * 0.45);
  return Math.min(maxHourlyByCap, rawHourly);
}
/* ================= 2. ПОКУПКА И УЛУЧШЕНИЕ ЭКСКУРСИЙ И СЕРВИСНОГО ЦЕНТРА ================= */
function upgradeExcursion() {
  if (!incomeState) return;
  const nextLvl = (incomeState.excursionLevel || 0) + 1;
  const cfg = EXCURSION_CONFIG[nextLvl];
  if (!cfg || (playerProfile.level || 1) < (cfg.unlockLevel || 1) || money < cfg.cost) return;

  money -= cfg.cost;
  stats.moneySpent = (stats.moneySpent || 0) + cfg.cost;
  incomeState.excursionLevel = nextLvl;
  if (nextLvl === 1) incomeState.nextExcursionAt = performance.now() + 8000;

  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🎟️ Программа «${cfg.name}» запущена!`);
  render();
}

function upgradeServiceCenter() {
  if (!incomeState) return;
  const nextLvl = (incomeState.serviceLevel || 0) + 1;
  const cfg = SERVICE_CENTER_CONFIG.levels[nextLvl];
  if (!cfg || (playerProfile.level || 1) < (cfg.unlockLevel || 1) || money < cfg.cost) return;

  money -= cfg.cost;
  stats.moneySpent = (stats.moneySpent || 0) + cfg.cost;
  incomeState.serviceLevel = nextLvl;
  if (nextLvl === 1) incomeState.nextServiceAt = performance.now() + SERVICE_CENTER_CONFIG.intervalMs;

  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🏢 Открыт уровень сервиса: «${cfg.name}»!`);
  render();
}

/* ================= 3. ПОШАГОВАЯ ЭКСКУРСИЯ ПО ПОСТАМ 1–5 И ОТКРЫТЫМ ЛИНИЯМ ================= */
const EXCURSION_POST_SPEECHES = [
  "Пост 1: Кабины",
  "Пост 2: Двигатель",
  "Пост 3: Капот",
  "Пост 4: Монтаж",
  "Пост 5: Ходовая"
];

function getOpenWorkshopLineIds() {
  return WORKSHOPS_CONFIG.map(w => w.id).filter(id => Boolean(lines[id]?.unlocked));
}

function startNextExcursionRoute(now) {
  const openIds = getOpenWorkshopLineIds();
  if (openIds.length === 0) return false;
  incomeState.excursion = {
    active: true,
    phase: "walkToPost",
    currentLineId: openIds[0],
    lineOrderIdx: 0,
    visitedLines: 1,
    postIndex: 0,
    x: 150,
    dir: 1,
    pauseUntil: 0,
    speechText: ""
  };
  return true;
}

function advanceExcursionStep(exc, cfg, now) {
  const openIds = getOpenWorkshopLineIds();
  const exitX = SHOP_OFFSET_X + 1060;
  const postX = SHOP_OFFSET_X + (exc.postIndex || 0) * 200 + 115;

  if (exc.phase === "walkToPost") {
    exc.x = postX;
    exc.phase = "pause";
    exc.pauseUntil = now + 2600;
    exc.speechText = EXCURSION_POST_SPEECHES[exc.postIndex] || "Рассказ о посте";
    return true;
  }
  if (exc.phase === "pause") {
    exc.speechText = "";
    if ((exc.postIndex || 0) < 4) {
      exc.postIndex = (exc.postIndex || 0) + 1;
      exc.phase = "walkToPost";
    } else {
      exc.phase = "walkExit";
    }
    return true;
  }
  if (exc.phase === "walkExit") {
    const nextIdx = (exc.lineOrderIdx || 0) + 1;
    if (nextIdx < openIds.length) {
      exc.lineOrderIdx = nextIdx;
      exc.currentLineId = openIds[nextIdx];
      exc.visitedLines = (exc.visitedLines || 1) + 1;
      exc.postIndex = 0;
      exc.x = 150;
      exc.phase = "walkToPost";
    } else {
      const linesCount = Math.max(1, exc.visitedLines || 1);
      const payout = getExcursionPayout(linesCount);
      const totalXp = Math.round((cfg.xp || 12) * linesCount);
      money += payout;
      stats.totalIncomeEarned = (stats.totalIncomeEarned || 0) + payout;
      if (typeof playFactorySound === "function") playFactorySound("coin");
      addPlayerXp(totalXp, `🎟️ Экскурсия завершена (${linesCount} л.): +${payout} 💰 и +${totalXp} XP!`);
      incomeState.excursion = { active: false, phase: "idle", currentLineId: null, x: 150, pauseUntil: 0 };
      incomeState.nextExcursionAt = now + cfg.intervalMs;
    }
    return true;
  }
  return false;
}

function updateIncome(dtSec, now) {
  if (!incomeState) return false;
  let changed = false;

  if (incomeState.serviceLevel > 0) {
    if (!incomeState.nextServiceAt) incomeState.nextServiceAt = now + SERVICE_CENTER_CONFIG.intervalMs;
    if (now >= incomeState.nextServiceAt) {
      const payout = getServiceCenterPayout();
      money += payout;
      stats.totalIncomeEarned = (stats.totalIncomeEarned || 0) + payout;
      incomeState.nextServiceAt = now + SERVICE_CENTER_CONFIG.intervalMs;
      changed = true;
    }
  }

  if (incomeState.excursionLevel > 0) {
    const cfg = EXCURSION_CONFIG[incomeState.excursionLevel];
    if (cfg && !incomeState.excursion?.active) {
      if (!incomeState.nextExcursionAt) incomeState.nextExcursionAt = now + cfg.intervalMs;
      if (now >= incomeState.nextExcursionAt && startNextExcursionRoute(now)) changed = true;
    }
  }

  const exc = incomeState.excursion;
  if (exc && exc.active) {
    const cfg = EXCURSION_CONFIG[incomeState.excursionLevel] || EXCURSION_CONFIG[1];
    const speed = 135;
    if (exc.phase === "walkToPost") {
      const targetX = SHOP_OFFSET_X + (exc.postIndex || 0) * 200 + 115;
      exc.dir = targetX >= exc.x ? 1 : -1;
      exc.x += exc.dir * speed * dtSec;
      if ((exc.dir > 0 && exc.x >= targetX) || (exc.dir < 0 && exc.x <= targetX)) {
        if (advanceExcursionStep(exc, cfg, now) && exc.currentLineId === activeWorkshopId) changed = true;
      }
    } else if (exc.phase === "pause") {
      if (now >= exc.pauseUntil && advanceExcursionStep(exc, cfg, now)) changed = true;
    } else if (exc.phase === "walkExit") {
      const exitX = SHOP_OFFSET_X + 1060;
      exc.dir = 1;
      exc.x += speed * dtSec;
      if (exc.x >= exitX) {
        if (advanceExcursionStep(exc, cfg, now)) changed = true;
      }
    }
  }
  return changed;
}
