/* ================= 1. РАСЧЁТ ГАРАНТИРОВАННОГО ДОХОДА (INCOME) И ОФЛАЙН-ЛИМИТА ================= */
function getServiceCenterPayout() {
  if (!incomeState || incomeState.serviceLevel <= 0) return 0;
  const cfg = SERVICE_CENTER_CONFIG.levels[incomeState.serviceLevel];
  if (!cfg) return 0;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  return Math.round((cfg.baseIncome + (stats.totalBuilt || 0) * SERVICE_CENTER_CONFIG.perBuiltBonus) * vetMult);
}

function getExcursionPayout() {
  if (!incomeState || incomeState.excursionLevel <= 0) return 0;
  const cfg = EXCURSION_CONFIG[incomeState.excursionLevel];
  if (!cfg) return 0;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  return Math.round(cfg.income * vetMult);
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
    if (cfg) perSec += getExcursionPayout() / (cfg.intervalMs / 1000);
  }
  return perSec;
}

function getOfflineMax8hCap() {
  const lvl = Math.max(1, Math.min(100, playerProfile?.level || 1));
  if (lvl <= 10) {
    return Math.round(2400 + ((lvl - 1) / 9) * 1600);
  }
  if (lvl <= 25) {
    return Math.round(4000 + ((lvl - 10) / 15) * 3500);
  }
  if (lvl <= 50) {
    return Math.round(7500 + ((lvl - 25) / 25) * 3500);
  }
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

/* ================= 3. ОБНОВЛЕНИЕ ЭКСКУРСИОННОЙ ГРУППЫ И ВЫПЛАТ В ЦИКЛЕ ================= */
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
      if (now >= incomeState.nextExcursionAt) {
        incomeState.excursion = { active: true, phase: "walkIn", x: 160, pauseUntil: 0 };
        changed = true;
      }
    }
  }

  const exc = incomeState.excursion;
  if (exc && exc.active) {
    const stopX = SHOP_OFFSET_X + 430;
    const speed = 135;

    if (exc.phase === "walkIn") {
      exc.x += speed * dtSec;
      if (exc.x >= stopX) {
        exc.x = stopX;
        exc.phase = "pause";
        exc.pauseUntil = now + 4500;
        changed = true;
      }
    } else if (exc.phase === "pause") {
      if (now >= exc.pauseUntil) {
        exc.phase = "walkOut";
        const cfg = EXCURSION_CONFIG[incomeState.excursionLevel] || EXCURSION_CONFIG[1];
        const payout = getExcursionPayout();
        money += payout;
        stats.totalIncomeEarned = (stats.totalIncomeEarned || 0) + payout;
        if (typeof playFactorySound === "function") playFactorySound("coin");
        addPlayerXp(cfg.xp, `🎟️ Экскурсия завершена: +${payout} 💰 и +${cfg.xp} XP!`);
        changed = true;
      }
    } else if (exc.phase === "walkOut") {
      exc.x -= speed * dtSec;
      if (exc.x <= 150) {
        incomeState.excursion = { active: false, phase: "idle", x: 160, pauseUntil: 0 };
        const cfg = EXCURSION_CONFIG[incomeState.excursionLevel] || EXCURSION_CONFIG[1];
        incomeState.nextExcursionAt = now + cfg.intervalMs;
        changed = true;
      }
    }
  }

  return changed;
}
