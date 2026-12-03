/* ================= 1. РАСЧЁТ ДОХОДОВ ЭКСКУРСИЙ, СЕРВИСНОГО ЦЕНТРА И ДОХОДА/СЕК ================= */
function getUnlockedWorkshopsCount() {
  const linesCount = Object.values(lines).filter(l => l.unlocked).length;
  const retrofitCount = retrofitShop?.unlocked ? 1 : 0;
  return Math.max(1, linesCount + retrofitCount);
}

function getExcursionPayout() {
  const lvl = incomeState?.excursionLevel || 0;
  if (lvl <= 0) return 0;
  const cfg = EXCURSION_CONFIG[lvl] || EXCURSION_CONFIG[1];
  const scaleBonus = 1 + (getUnlockedWorkshopsCount() - 1) * 0.15;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  return Math.round(cfg.income * scaleBonus * vetMult);
}

function getExcursionContractBonus() {
  const lvl = incomeState?.excursionLevel || 0;
  if (lvl <= 0) return 0;
  return (EXCURSION_CONFIG[lvl]?.contractBonus || 0);
}

function getServiceCenterPayout() {
  const lvl = incomeState?.serviceLevel || 0;
  if (lvl <= 0) return 0;
  const cfg = SERVICE_CENTER_CONFIG.levels[lvl] || SERVICE_CENTER_CONFIG.levels[1];
  const builtBonus = (stats.totalBuilt || 0) * SERVICE_CENTER_CONFIG.perBuiltBonus;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  return Math.round((cfg.baseIncome + builtBonus) * vetMult);
}

/* Суммарный пассивный доход завода в секунду (для отображения в верхнем HUD) */
function getTotalIncomePerSecond() {
  let perSec = 0;

  if ((incomeState?.serviceLevel || 0) > 0) {
    perSec += getServiceCenterPayout() / (SERVICE_CENTER_CONFIG.intervalMs / 1000);
  }

  const excLvl = incomeState?.excursionLevel || 0;
  if (excLvl > 0) {
    const cfg = EXCURSION_CONFIG[excLvl] || EXCURSION_CONFIG[1];
    const cycleSec = (cfg.intervalMs / 1000) + 24;
    perSec += getExcursionPayout() / cycleSec;
  }

  return perSec;
}
/* ================= 2. ПОКУПКА И ПРОКАЧКА ЭКСКУРСИЙ И СЕРВИСНОГО ЦЕНТРА ================= */
function upgradeExcursion() {
  if (!incomeState) return;
  const nextLvl = (incomeState.excursionLevel || 0) + 1;
  const cfg = EXCURSION_CONFIG[nextLvl];
  if (!cfg || playerProfile.level < (cfg.unlockLevel || 1) || money < cfg.cost) return;

  money -= cfg.cost;
  stats.moneySpent = (stats.moneySpent || 0) + cfg.cost;
  incomeState.excursionLevel = nextLvl;
  if (nextLvl === 1) {
    incomeState.nextExcursionAt = performance.now() + 3000;
  }

  if (typeof playFactorySound === "function") playFactorySound("coin");
  showMessage(`🎟️ Программа «${cfg.name}» (Ур. ${nextLvl}) запущена!`);
  render();
}

function upgradeServiceCenter() {
  if (!incomeState) return;
  const nextLvl = (incomeState.serviceLevel || 0) + 1;
  const cfg = SERVICE_CENTER_CONFIG.levels[nextLvl];
  if (!cfg || playerProfile.level < (cfg.unlockLevel || 1) || money < cfg.cost) return;

  money -= cfg.cost;
  stats.moneySpent = (stats.moneySpent || 0) + cfg.cost;
  incomeState.serviceLevel = nextLvl;
  if (nextLvl === 1) {
    incomeState.nextServiceAt = performance.now() + SERVICE_CENTER_CONFIG.intervalMs;
  }

  if (typeof playFactorySound === "function") playFactorySound("coin");
  showMessage(`🏢 ${cfg.name} открыт! Пассивный доход зачисляется каждую секунду.`);
  render();
}

/* ================= 3. ЕЖЕСЕКУНДНОЕ НАЧИСЛЕНИЕ ДОХОДА И ДВИЖЕНИЕ ЭКСКУРСИИ ================= */
function updateIncome(dtSec, now) {
  if (!incomeState) return false;
  let changed = false;

  // 1. Плавное ежесекундное начисление дохода Сервисного центра с мгновенным обновлением баланса в HUD
  if (incomeState.serviceLevel > 0) {
    const perSec = getServiceCenterPayout() / (SERVICE_CENTER_CONFIG.intervalMs / 1000);
    incomeState.serviceAccrued = (incomeState.serviceAccrued || 0) + perSec * dtSec;
    if (incomeState.serviceAccrued >= 1) {
      const wholeCoins = Math.floor(incomeState.serviceAccrued);
      incomeState.serviceAccrued -= wholeCoins;
      money += wholeCoins;
      incomeState.totalPassiveEarned = (incomeState.totalPassiveEarned || 0) + wholeCoins;
      stats.totalIncomeEarned = (stats.totalIncomeEarned || 0) + wholeCoins;

      const moneyEl = document.getElementById("money");
      const shopMoneyEl = document.getElementById("shopMoneyBadge");
      if (moneyEl) moneyEl.textContent = money;
      if (shopMoneyEl) shopMoneyEl.textContent = money;
      if (typeof checkAchievements === "function") checkAchievements();
    }
  }

  // 2. Промышленная экскурсия по цеху
  if (incomeState.excursionLevel > 0) {
    const cfg = EXCURSION_CONFIG[incomeState.excursionLevel] || EXCURSION_CONFIG[1];
    const exc = incomeState.excursion;

    if (!exc.active && now >= incomeState.nextExcursionAt) {
      exc.active = true;
      exc.phase = "walkIn";
      exc.x = 60;
      exc.pauseUntil = 0;
      changed = true;
    }

    if (exc.active) {
      const walkSpeed = 75;
      const stopX = SHOP_OFFSET_X + 460;
      const exitX = SHOP_OFFSET_X + 1480;

      if (exc.phase === "walkIn") {
        exc.x += walkSpeed * dtSec;
        if (exc.x >= stopX) {
          exc.x = stopX;
          exc.phase = "pause";
          exc.pauseUntil = now + 4000;
        }
      } else if (exc.phase === "pause") {
        if (now >= exc.pauseUntil) {
          exc.phase = "walkOut";
        }
      } else if (exc.phase === "walkOut") {
        exc.x += walkSpeed * dtSec;
        if (exc.x >= exitX) {
          const payout = getExcursionPayout();
          money += payout;
          exc.earnedTotal = (exc.earnedTotal || 0) + payout;
          stats.totalIncomeEarned = (stats.totalIncomeEarned || 0) + payout;
          exc.active = false;
          incomeState.nextExcursionAt = now + cfg.intervalMs;
          if (typeof playFactorySound === "function") playFactorySound("coin");
          addPlayerXp(cfg.xp, `🎟️ Экскурсия завершена: +${payout} 💰 (+${cfg.xp} XP)`);
          if (typeof checkAchievements === "function") checkAchievements();
          changed = true;
        }
      }
    }
  }

  return changed;
}
