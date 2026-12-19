/* ================= 1. ПРОВЕРКИ БУСТЕРОВ, VIP И ЛИМИТОВ РЕКЛАМЫ ================= */
let isAdRequestPending = false;

function isBoosterActive(boosterId, now = performance.now()) {
  if (typeof activeBoosters === "undefined" || !activeBoosters) return false;
  if (boosterId === "rushShift") return (activeBoosters.rushShiftEndsAt || 0) > now;
  if (boosterId === "profitBoost") return (activeBoosters.profitBoostEndsAt || 0) > now;
  if (boosterId === "xpBoost") return (activeBoosters.xpBoostEndsAt || 0) > now;
  return false;
}

function getBoosterRemainingMs(boosterId, now = performance.now()) {
  if (typeof activeBoosters === "undefined" || !activeBoosters) return 0;
  const map = {
    rushShift: activeBoosters.rushShiftEndsAt || 0,
    profitBoost: activeBoosters.profitBoostEndsAt || 0,
    xpBoost: activeBoosters.xpBoostEndsAt || 0
  };
  return Math.max(0, (map[boosterId] || 0) - now);
}

function ensureDailyAdLimitsReset() {
  const today = typeof getTodayDateKey === "function" ? getTodayDateKey() : new Date().toISOString().slice(0, 10);
  if (!dailyAdLimits || dailyAdLimits.dateKey !== today) {
    dailyAdLimits = { dateKey: today, adChervontsy: 0, adBudget: 0, adSupplyBox: 0 };
  }
}

function showRewardedAdWrapper(rewardTag, onSuccess) {
  if (isAdRequestPending) return;
  if (typeof window.showPlatformRewardedAd === "function") {
    isAdRequestPending = true;
    window.showPlatformRewardedAd(rewardTag, () => {
      isAdRequestPending = false;
      if (typeof onSuccess === "function") onSuccess();
    }, () => {
      isAdRequestPending = false;
    });
    return;
  }
  if (document.getElementById("simAdBackdrop")) return;

  const slogans = [
    "«Тракторы СВТЗ — стальная мощь на каждом гектаре!»",
    "«Профсоюз машиностроителей: путёвки в санаторий передовикам!»",
    "«Чугунский Домкомбинат — металл высшей пробы для вашего цеха!»",
    "«ПромТехСнаб: подшипники, шестерни и гидравлика без перебоев!»"
  ];
  const slogan = slogans[Math.floor(Math.random() * slogans.length)];
  const totalSec = 5;
  let leftSec = totalSec;
  let isPaused = false;
  const backdrop = document.createElement("div");
  backdrop.id = "simAdBackdrop";
  backdrop.className = "modal-backdrop";
  backdrop.style.zIndex = "9999";
  backdrop.innerHTML = `
    <div class="modal-card" style="max-width: 390px; text-align: center;">
      <div class="modal-header">
        <h2>📺 Рекламная пауза ПромТВ</h2>
        <button type="button" id="simAdCloseBtn" class="close-btn" title="Прервать просмотр">✕</button>
      </div>
      <div id="simAdMainBody" class="modal-body" style="gap: 10px;">
        <div style="font-size: 36px;">🚜📡</div>
        <p style="font-size: 13px; color: var(--text-main);"><b>${slogan}</b></p>
        <div style="background: var(--bg-main); border: 1px solid var(--border-dark); border-radius: 6px; height: 10px; overflow: hidden;">
          <div id="simAdBar" style="width: 0%; height: 100%; background: var(--gold-money); transition: width 1s linear;"></div>
        </div>
        <p id="simAdStatus" style="font-size: 12px; color: var(--text-muted);">До начисления награды: <b>${leftSec} сек.</b></p>
        <button type="button" id="simAdClaimBtn" disabled style="width: 100%;">⏳ Подождите ${leftSec} с...</button>
      </div>
      <div id="simAdConfirmBody" class="modal-body" style="gap: 10px;" hidden>
        <div style="font-size: 32px;">⚠️</div>
        <p style="font-size: 13px; color: var(--accent-danger-soft);"><b>Прервать рекламную паузу?</b></p>
        <p style="font-size: 12px; color: var(--text-soft);">Если закрыть окно до окончания таймера, <b>награда не будет выдана</b>.</p>
        <div style="display: flex; gap: 6px;">
          <button type="button" id="simAdResumeBtn" style="flex: 1;">▶ Смотреть дальше</button>
          <button type="button" id="simAdAbortBtn" class="danger-btn" style="flex: 1;">✕ Закрыть без награды</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);
  const mainBody = backdrop.querySelector("#simAdMainBody");
  const confirmBody = backdrop.querySelector("#simAdConfirmBody");
  const barEl = backdrop.querySelector("#simAdBar");
  const statusEl = backdrop.querySelector("#simAdStatus");
  const claimBtn = backdrop.querySelector("#simAdClaimBtn");

  const updateProgressBar = () => {
    const pct = Math.min(100, Math.round(((totalSec - leftSec) / totalSec) * 100));
    if (barEl) barEl.style.width = `${pct}%`;
  };
  requestAnimationFrame(() => { if (barEl) barEl.style.width = `${Math.round((1 / totalSec) * 100)}%`; });

  const timer = setInterval(() => {
    if (isPaused) return;
    leftSec -= 1;
    updateProgressBar();
    if (leftSec > 0) {
      if (statusEl) statusEl.innerHTML = `До начисления награды: <b>${leftSec} сек.</b>`;
      if (claimBtn) claimBtn.textContent = `⏳ Подождите ${leftSec} с...`;
    } else {
      clearInterval(timer);
      if (barEl) barEl.style.width = "100%";
      if (statusEl) statusEl.innerHTML = `<span style="color: var(--accent-success-light);">✅ Просмотр завершён! Награда готова.</span>`;
      if (claimBtn) {
        claimBtn.disabled = false;
        claimBtn.textContent = "🎁 Забрать награду";
      }
    }
  }, 1000);

  const closeAd = (rewarded) => {
    clearInterval(timer);
    backdrop.remove();
    if (rewarded && typeof onSuccess === "function") onSuccess();
    else if (!rewarded) showMessage("⚠️ Просмотр прерван — награда не начислена.");
  };

  backdrop.querySelector("#simAdCloseBtn")?.addEventListener("click", () => {
    if (leftSec <= 0) { closeAd(true); return; }
    isPaused = true;
    if (mainBody) mainBody.hidden = true;
    if (confirmBody) confirmBody.hidden = false;
  });

  backdrop.querySelector("#simAdResumeBtn")?.addEventListener("click", () => {
    isPaused = false;
    if (confirmBody) confirmBody.hidden = true;
    if (mainBody) mainBody.hidden = false;
  });

  backdrop.querySelector("#simAdAbortBtn")?.addEventListener("click", () => closeAd(false));
  claimBtn?.addEventListener("click", () => closeAd(true));
}

function spendChervontsy(amount) {
  const cost = Math.max(0, Number(amount) || 0);
  if ((chervontsy || 0) < cost) {
    showMessage(`⚠️ Недостаточно Золотых Червонцев (нужно ${cost} 🪙)!`);
    return false;
  }
  chervontsy -= cost;
  return true;
}

function addChervontsy(amount) {
  const add = Math.max(0, Number(amount) || 0);
  chervontsy = (chervontsy || 0) + add;
}

function buyVipUpgrade(upgradeId) {
  const cfg = typeof VIP_UPGRADES_CONFIG !== "undefined" ? VIP_UPGRADES_CONFIG[upgradeId] : null;
  if (!cfg || !vipUpgrades || vipUpgrades[upgradeId]) return false;
  if (!spendChervontsy(cfg.cost)) return false;

  vipUpgrades[upgradeId] = true;
  if (typeof playFactorySound === "function") playFactorySound("levelup");
  showMessage(`⭐ Активировано VIP-улучшение: «${cfg.name}»!`);
  if (typeof saveGame === "function") saveGame();
  render();
  return true;
}

/* ================= 2. ГИБРИДНЫЕ БУСТЕРЫ И КОНТЕКСТНЫЕ ДЕЙСТВИЯ (РЕКЛАМА / ЧЕРВОНЦЫ) ================= */
function applyBoosterEffect(boosterId) {
  const cfg = BOOSTERS_CONFIG[boosterId];
  if (!cfg) return;
  const now = performance.now();

  if (boosterId === "rushShift") {
    activeBoosters.rushShiftEndsAt = Math.max(now, activeBoosters.rushShiftEndsAt || 0) + cfg.durationMs;
    showMessage("⚡ Ударная смена запущена: 0% износа и +15% к скорости сборки!");
  } else if (boosterId === "profitBoost") {
    activeBoosters.profitBoostEndsAt = Math.max(now, activeBoosters.profitBoostEndsAt || 0) + cfg.durationMs;
    showMessage("📈 Премия Минпромторга активна: +25% к выручке завода!");
  } else if (boosterId === "xpBoost") {
    activeBoosters.xpBoostEndsAt = Math.max(now, activeBoosters.xpBoostEndsAt || 0) + cfg.durationMs;
    showMessage("🎓 Наставничество активно: двойной опыт (×2)!");
  } else if (boosterId === "emergencySupply") {
    const targetLine = activeWorkshopId === "retrofit" ? "line-1" : activeWorkshopId;
    const { model, parts } = getTractorKitInfo(targetLine);
    for (const [pid, qty] of Object.entries(parts)) {
      warehouseParts[pid] = (warehouseParts[pid] || 0) + qty;
    }
    showMessage(`🚚 Спецрейс доставил на склад комплект деталей для ${model.name}!`);
  } else if (boosterId === "urgentStateOrder") {
    if (contractsState) {
      contractsState.available = [];
      refreshAvailableContracts(true);
    }
    showMessage("🏛️ Биржа контрактов обновлена: поступили свежие заказы!");
  }

  if (typeof playFactorySound === "function") playFactorySound("levelup");
  if (typeof saveGame === "function") saveGame();
  render();
}

function triggerHybridBooster(boosterId, paymentType = "ad") {
  const cfg = typeof BOOSTERS_CONFIG !== "undefined" ? BOOSTERS_CONFIG[boosterId] : null;
  if (!cfg) return;

  if (paymentType === "chervontsy") {
    if (!spendChervontsy(cfg.chervontsyCost)) return;
    applyBoosterEffect(boosterId);
    return;
  }
  showRewardedAdWrapper(`booster_${boosterId}`, () => applyBoosterEffect(boosterId));
}

function executeHybridContextAction(actionId) {
  if (actionId === "doubleOffline" && pendingOfflineReport && !pendingOfflineReport.doubled) {
    pendingOfflineReport.earned *= 2;
    pendingOfflineReport.doubled = true;
    if (typeof playFactorySound === "function") playFactorySound("coin");
    showMessage(`🌙 Ночная выручка удвоена до ${pendingOfflineReport.earned} 💰!`);
    if (typeof openOfflineReportModal === "function") openOfflineReportModal();
    render();
  } else if (actionId === "instantTruck" && activeDelivery) {
    activeDelivery.endsAt = performance.now();
    if (typeof playFactorySound === "function") playFactorySound("horn");
    showMessage("🚚 Экспресс-рейс: фура прибыла на разгрузку!");
    render();
  } else if (actionId === "chefRepair") {
    const line = getLine(activeWorkshopId);
    if (line?.equipment) {
      line.equipment.wear = 0;
      stats.maintDone = (stats.maintDone || 0) + 1;
      if (typeof playFactorySound === "function") playFactorySound("wrench");
      showMessage("🛠️ Шеф-ремонт выполнен: оборудование восстановлено до 0% износа!");
      if (typeof checkAchievements === "function") checkAchievements();
      render();
    }
  }
}

function triggerHybridContextAction(actionId, paymentType = "ad") {
  const cfg = typeof HYBRID_ACTIONS_CONFIG !== "undefined" ? HYBRID_ACTIONS_CONFIG[actionId] : null;
  if (!cfg) return;

  if (paymentType === "chervontsy") {
    if (!spendChervontsy(cfg.chervontsyCost)) return;
    executeHybridContextAction(actionId);
    return;
  }
  showRewardedAdWrapper(`ctx_${actionId}`, () => executeHybridContextAction(actionId));
}

/* ================= 3. ГОСБАНК (СУБСИДИИ ЗА РЕКЛАМУ, ОБМЕН, ПОКУПКИ) И АВТОСНАБЖЕНИЕ ================= */
function getBankHourlyBaseline() {
  const rate = typeof getOfflineHourlyRate === "function" ? getOfflineHourlyRate() : 0;
  return Math.max(600, Math.round(rate));
}

function claimBankAdPack(packId) {
  ensureDailyAdLimitsReset();
  const pack = (BANK_AD_PACKS_CONFIG || []).find(p => p.id === packId);
  if (!pack) return;
  const used = dailyAdLimits[packId] || 0;
  if (used >= pack.dailyLimit) {
    showMessage("⚠️ Дневной лимит по этой субсидии исчерпан. Возвращайтесь завтра!");
    return;
  }

  showRewardedAdWrapper(`bank_${packId}`, () => {
    ensureDailyAdLimitsReset();
    dailyAdLimits[packId] = (dailyAdLimits[packId] || 0) + 1;

    if (pack.chervontsyReward > 0) addChervontsy(pack.chervontsyReward);
    if (pack.hoursOfflineReward > 0) {
      const cash = Math.round(getBankHourlyBaseline() * pack.hoursOfflineReward);
      money += cash;
      showMessage(`💰 Аванс Госбанка зачислен: +${cash} 💰!`);
    } else if (pack.partsCount > 0) {
      const keys = Object.keys(partsCatalog);
      for (let i = 0; i < pack.partsCount; i++) {
        const pid = keys[Math.floor(Math.random() * keys.length)];
        warehouseParts[pid] = (warehouseParts[pid] || 0) + 1;
      }
      showMessage(`📦 Получен резервный ящик: ${pack.partsCount} деталей на склад и +${pack.chervontsyReward} 🪙!`);
    } else {
      showMessage(`🪙 Дотация получена: +${pack.chervontsyReward} 🪙!`);
    }

    if (typeof playFactorySound === "function") playFactorySound("coin");
    if (typeof saveGame === "function") saveGame();
    render();
  });
}

function buyBankExchangePack(packId) {
  const pack = (BANK_EXCHANGE_PACKS_CONFIG || []).find(p => p.id === packId);
  if (!pack || !spendChervontsy(pack.chervontsyCost)) return;

  const cash = Math.round(getBankHourlyBaseline() * pack.hoursOfflineReward);
  money += cash;
  if (typeof playFactorySound === "function") playFactorySound("coin");
  showMessage(`🏦 Госбанк перевёл в бюджет завода +${cash} 💰!`);
  if (typeof saveGame === "function") saveGame();
  render();
}

function grantPlatformIapReward(packId) {
  const pack = (typeof BANK_IAP_PACKS_CONFIG !== "undefined" ? BANK_IAP_PACKS_CONFIG : []).find(p => p.id === packId);
  if (!pack) return false;
  addChervontsy(pack.chervontsyAmount);
  if (typeof playFactorySound === "function") playFactorySound("levelup");
  showMessage(`👑 Начислено +${pack.chervontsyAmount} 🪙 (${pack.name})!`);
  if (typeof saveGame === "function") saveGame();
  if (typeof render === "function") render();
  return true;
}

window.grantPlatformIapReward = grantPlatformIapReward;

function buyBankIapPack(packId) {
  const pack = (BANK_IAP_PACKS_CONFIG || []).find(p => p.id === packId);
  if (!pack) return;

  if (typeof window.purchasePlatformIap === "function") {
    window.purchasePlatformIap(pack.id, () => {
      grantPlatformIapReward(pack.id);
    });
    return;
  }

  showMessage("⚠️ Внутриигровые покупки временно недоступны на этой площадке.");
}


let lastAutoSupplyCheckAt = 0;
function processAutoSupply(now = performance.now()) {
  if (!vipUpgrades?.autoSupply || isTruckBusy()) return false;
  if (now - lastAutoSupplyCheckAt < 5000) return false;
  lastAutoSupplyCheckAt = now;

  for (const line of Object.values(lines)) {
    if (!line.unlocked) continue;
    const { parts, totalCost, totalItems } = getTractorKitInfo(line.id);
    if (totalItems <= 0 || money < totalCost) continue;

    const isLow = Object.entries(parts).some(([pid, needQty]) => {
      const total = (line.inventory[pid] || 0) + (warehouseParts[pid] || 0);
      return total < needQty;
    });

    if (isLow) {
      addTractorKitToCart(line.id, 1);
      submitPartsOrder();
      return true;
    }
  }
  return false;
}
