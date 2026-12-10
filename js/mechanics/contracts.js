/* ================= 1. ГЕНЕРАЦИЯ КОНТРАКТОВ И ГОСЗАКАЗОВ ================= */
let nextContractSeq = 1;

function generateSingleContract(now = performance.now(), excludedNames = []) {
  const lvl = playerProfile.level || 1;
  const availableCustomers = CONTRACT_CUSTOMERS.filter(c => lvl >= c.minLevel);
  const uniquePool = availableCustomers.filter(c => !excludedNames.includes(c.name));
  const pool = uniquePool.length > 0 ? uniquePool : availableCustomers;
  const cust = pool[Math.floor(Math.random() * pool.length)] || CONTRACT_CUSTOMERS[0];

  const unlockedModels = WORKSHOPS_CONFIG
    .filter(w => lines[w.id]?.unlocked)
    .map(w => TRACTOR_MODELS[w.modelId])
    .filter(Boolean);
  const model = unlockedModels[Math.floor(Math.random() * unlockedModels.length)] || TRACTOR_MODELS["chlmz-310"];

  let reqFront = null;
  let reqRear = null;
  let attPriceBonus = 0;
  let attXpBonus = 0;

  if (retrofitShop?.unlocked && Math.random() < 0.65) {
    const fronts = Object.values(ATTACHMENTS_CONFIG).filter(a => a.slot === "front" && a.compatibleModels.includes(model.id));
    const rears = Object.values(ATTACHMENTS_CONFIG).filter(a => a.slot === "rear" && a.compatibleModels.includes(model.id));

    if (fronts.length > 0 && Math.random() < 0.6) {
      const f = fronts[Math.floor(Math.random() * fronts.length)];
      reqFront = f.id;
      attPriceBonus += f.priceBonus;
      attXpBonus += f.xpBonus;
    }
    if (rears.length > 0 && (!reqFront || Math.random() < 0.45)) {
      const r = rears[Math.floor(Math.random() * rears.length)];
      reqRear = r.id;
      attPriceBonus += r.priceBonus;
      attXpBonus += r.xpBonus;
    }
  }

  const maxQty = lvl >= 15 ? 6 : (lvl >= 6 ? 5 : 4);
  const qty = 1 + Math.floor(Math.random() * maxQty);

  const minMult = cust.priceMultMin || cust.priceMult || 1.15;
  const maxMult = cust.priceMultMax || (minMult + 0.18);
  const randomMult = minMult + Math.random() * (maxMult - minMult);
  const bulkBonus = qty >= 4 ? 0.08 : (qty >= 3 ? 0.04 : 0);

  const unitBasePrice = model.sellPrice + attPriceBonus;
  const unitBaseXp = model.xpReward + attXpBonus;
  const unitReward = Math.round((unitBasePrice * (randomMult + bulkBonus)) / 10) * 10;

  return {
    id: `c_${Date.now()}_${nextContractSeq++}`,
    customer: cust.name,
    type: cust.type,
    modelId: model.id,
    reqFront,
    reqRear,
    qty,
    delivered: 0,
    unitReward,
    reward: unitReward * qty,
    xpReward: Math.round(unitBaseXp * qty * cust.xpMult),
    expiresAt: cust.durationMs ? now + cust.durationMs : 0
  };
}
function refreshAvailableContracts(force = false) {
  if (!contractsState) return;
  const now = performance.now();
  if (!force && contractsState.available.length >= CONTRACTS_CONFIG.maxAvailable) return;

  while (contractsState.available.length < CONTRACTS_CONFIG.maxAvailable) {
    const usedNames = [
      ...contractsState.available.map(c => c.customer),
      ...contractsState.active.map(c => c.customer)
    ];
    contractsState.available.push(generateSingleContract(now, usedNames));
  }
  contractsState.lastRefreshAt = now;
}

/* ================= 2. ПРИНЯТИЕ, СДАЧА И ОТМЕНА КОНТРАКТА ================= */
function acceptContract(contractId) {
  const maxActive = typeof getMaxActiveContractsLimit === "function" ? getMaxActiveContractsLimit() : CONTRACTS_CONFIG.maxActive;
  if (!contractsState || contractsState.active.length >= maxActive) return;
  const idx = contractsState.available.findIndex(c => String(c.id) === String(contractId));
  if (idx === -1) return;

  const [contract] = contractsState.available.splice(idx, 1);
  contractsState.active.push(contract);
  refreshAvailableContracts(false);

  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage(`📑 Взят заказ от «${contract.customer}»!`);
  render();
}

function cancelContract(contractId) {
  if (!contractsState) return;
  const idx = contractsState.active.findIndex(c => String(c.id) === String(contractId));
  if (idx === -1) return;

  const [removed] = contractsState.active.splice(idx, 1);
  showMessage(`❌ Контракт «${removed.customer}» отменён.`);
  render();
}

function fulfillContract(contractId) {
  if (!contractsState) return;
  const cIdx = contractsState.active.findIndex(c => String(c.id) === String(contractId));
  if (cIdx === -1) return;
  const contract = contractsState.active[cIdx];

  const trIdx = warehouseTractors.findIndex(t =>
    t.modelId === contract.modelId &&
    (!contract.reqFront || t.frontAttachment === contract.reqFront) &&
    (!contract.reqRear || t.rearAttachment === contract.reqRear)
  );
  if (trIdx === -1) {
    showMessage("⚠️ На складе нет подходящего трактора для этого заказа.");
    return;
  }

  warehouseTractors.splice(trIdx, 1);
  contract.delivered += 1;

  if (contract.delivered >= contract.qty) {
    const excBonus = typeof getExcursionContractBonus === "function" ? getExcursionContractBonus() : 0;
    const totalPay = typeof calculateFinalPayout === "function"
      ? calculateFinalPayout(contract.reward, excBonus)
      : Math.round(contract.reward * (1 + excBonus));
    const totalXp = Math.round(contract.xpReward * (1 - (PLAYER_LEVEL_CONFIG.buildXpShare || 0.3)));

    money += totalPay;
    stats.totalSold = (stats.totalSold || 0) + contract.qty;
    stats.totalRevenue = (stats.totalRevenue || 0) + totalPay;
    stats.contractsDone = (stats.contractsDone || 0) + 1;
    contractsState.active.splice(cIdx, 1);

    if (typeof playFactorySound === "function") playFactorySound("coin");
    addPlayerXp(totalXp, `🏆 Контракт «${contract.customer}» выполнен! Получено +${totalPay} 💰 (с учётом 15% премии бригаде) и +${totalXp} XP`);
    if (typeof checkAchievements === "function") checkAchievements();
  } else {
    if (typeof playFactorySound === "function") playFactorySound("wrench");
    showMessage(`📦 Передана техника по контракту (${contract.delivered}/${contract.qty}).`);
  }

  render();
}

/* ================= 3. ОБНОВЛЕНИЕ ТАЙМЕРОВ КОНТРАКТОВ В ЦИКЛЕ ================= */
function updateContracts(now) {
  if (!contractsState) return false;
  let changed = false;

  if (contractsState.available.length === 0 || now - (contractsState.lastRefreshAt || 0) >= CONTRACTS_CONFIG.refreshIntervalMs) {
    if (contractsState.available.length > 0 && now - (contractsState.lastRefreshAt || 0) >= CONTRACTS_CONFIG.refreshIntervalMs) {
      contractsState.available.shift();
    }
    refreshAvailableContracts(false);
    changed = true;
  }

  for (let i = contractsState.active.length - 1; i >= 0; i--) {
    const c = contractsState.active[i];
    if (c.expiresAt && c.expiresAt > 0 && now >= c.expiresAt) {
      contractsState.active.splice(i, 1);
      showMessage(`⌛ Срок госконтракта «${c.customer}» истёк!`);
      changed = true;
    }
  }

  return changed;
}
