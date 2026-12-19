/* ================= 1. ГЕНЕРАЦИЯ КОНТРАКТОВ, ГОСЗАКАЗОВ И ПАКЕТНЫХ ЗАКАЗОВ ================= */
let nextContractSeq = 1;

function getContractPositions(c) {
  if (!c) return [];
  if (Array.isArray(c.items) && c.items.length > 0) return c.items;
  return [{ modelId: c.modelId, qty: c.qty || 1, delivered: c.delivered || 0, reqFront: c.reqFront || null, reqRear: c.reqRear || null }];
}

function isTractorMatchingPosition(t, pos) {
  return t.modelId === pos.modelId &&
    (!pos.reqFront || t.frontAttachment === pos.reqFront) &&
    (!pos.reqRear || t.rearAttachment === pos.reqRear);
}

function isTractorMatchingContract(t, c) {
  return getContractPositions(c).some(pos => (pos.delivered || 0) < (pos.qty || 1) && isTractorMatchingPosition(t, pos));
}

function canFulfillContract(c) {
  if (!c || !Array.isArray(warehouseTractors)) return false;
  return warehouseTractors.some(t => isTractorMatchingContract(t, c));
}

function generateSingleContract(now = performance.now(), usedNames = []) {
  const lvl = playerProfile?.level || 1;
  const unlockedModels = Object.values(TRACTOR_MODELS).filter(m => lvl >= m.unlockLevel);
  const modelPool = unlockedModels.length > 0 ? unlockedModels : [TRACTOR_MODELS["svtz-310"]];

  let customers = CONTRACT_CUSTOMERS.filter(c => lvl >= c.minLevel && !usedNames.includes(c.name));
  if (customers.length === 0) customers = CONTRACT_CUSTOMERS.filter(c => lvl >= c.minLevel);
  const customer = customers[Math.floor(Math.random() * customers.length)] || CONTRACT_CUSTOMERS[0];

  const isState = customer.type === "state";
  const isMultiModel = modelPool.length >= 2 && Math.random() < (isState ? 0.45 : 0.25);
  const mult = Number((customer.priceMultMin + Math.random() * (customer.priceMultMax - customer.priceMultMin)).toFixed(2));

  const shuffled = [...modelPool].sort(() => Math.random() - 0.5);
  const pickedModels = [shuffled[0]];
  if (isMultiModel) pickedModels.push(shuffled[1]);

  let totalQty = 0, rawReward = 0, rawXp = 0;
  const items = pickedModels.map(model => {
    const qty = isMultiModel ? 1 : (isState ? (lvl >= 12 ? (Math.random() < 0.5 ? 2 : 3) : 2) : (lvl >= 10 && Math.random() < 0.35 ? 2 : 1));
    let reqFront = null, reqRear = null, attPrice = 0, attXp = 0;

    if (typeof retrofitShop !== "undefined" && retrofitShop.unlocked && lvl >= 3 && Math.random() < (isState ? 0.55 : 0.30)) {
      const fPool = Object.values(ATTACHMENTS_CONFIG).filter(a => a.slot === "front" && a.compatibleModels.includes(model.id));
      const rPool = Object.values(ATTACHMENTS_CONFIG).filter(a => a.slot === "rear" && a.compatibleModels.includes(model.id));
      if (fPool.length > 0 && Math.random() < 0.65) {
        const att = fPool[Math.floor(Math.random() * fPool.length)];
        reqFront = att.id; attPrice += att.priceBonus; attXp += att.xpBonus;
      } else if (rPool.length > 0) {
        const att = rPool[Math.floor(Math.random() * rPool.length)];
        reqRear = att.id; attPrice += att.priceBonus; attXp += att.xpBonus;
      }
    }
    totalQty += qty;
    rawReward += (model.sellPrice + attPrice) * qty;
    rawXp += (model.xpReward + attXp) * qty;
    return { modelId: model.id, qty, delivered: 0, reqFront, reqRear };
  });

  const vipTimeMult = (typeof vipUpgrades !== "undefined" && vipUpgrades?.goldenPass) ? 1.15 : 1;
  const scaledDuration = isState && customer.durationMs
    ? Math.round((customer.durationMs + Math.max(0, totalQty - 1) * 90000) * vipTimeMult)
    : null;
  const minC = CHERVONTSY_REWARDS_CONFIG?.stateContractMin || 3;
  const maxC = CHERVONTSY_REWARDS_CONFIG?.stateContractMax || 8;
  const chervontsyReward = isState ? Math.min(maxC, minC + totalQty + (isMultiModel ? 2 : 0)) : 0;
  const first = items[0];

  return {
    id: `ctr_${Date.now()}_${nextContractSeq++}`,
    customer: customer.name,
    type: customer.type,
    modelId: first.modelId,
    qty: totalQty,
    delivered: 0,
    reqFront: first.reqFront,
    reqRear: first.reqRear,
    items,
    reward: Math.round(rawReward * mult),
    xpReward: Math.round(rawXp * customer.xpMult),
    chervontsyReward,
    expiresAt: scaledDuration ? now + scaledDuration : null
  };
}
function getSortedActiveContracts() {
  return [...(contractsState?.active || [])].sort((a, b) => {
    const aReady = canFulfillContract(a) ? 1 : 0;
    const bReady = canFulfillContract(b) ? 1 : 0;
    if (aReady !== bReady) return bReady - aReady;
    if (a.expiresAt && b.expiresAt) return a.expiresAt - b.expiresAt;
    return a.expiresAt ? -1 : (b.expiresAt ? 1 : 0);
  });
}

function getMissingPartsForActiveContracts() {
  const missing = {};
  if (!contractsState || !Array.isArray(contractsState.active)) return missing;

  const inTransit = {};
  const addCargo = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item) continue;
      if (item.partId) {
        inTransit[item.partId] = (inTransit[item.partId] || 0) + (item.qty || 0);
      } else if (item.parts && typeof item.parts === "object") {
        for (const [pid, q] of Object.entries(item.parts)) {
          inTransit[pid] = (inTransit[pid] || 0) + (q || 0);
        }
      }
    }
  };
  if (typeof activeDelivery !== "undefined" && activeDelivery) addCargo(activeDelivery.cargo);
  if (typeof truckState !== "undefined" && truckState) addCargo(truckState.cargo);

  for (const c of contractsState.active) {
    for (const pos of getContractPositions(c)) {
      const rem = Math.max(0, (pos.qty || 1) - (pos.delivered || 0));
      if (rem <= 0) continue;
      const model = TRACTOR_MODELS[pos.modelId] || TRACTOR_MODELS["svtz-310"];
      const line = getLine(model.lineId);
      const ready = warehouseTractors.filter(t => isTractorMatchingPosition(t, pos)).length;
      const inWork = (line.post0.state !== "empty" ? 1 : 0) + line.cabinsReady + line.trolleys.filter(t => t.state === "inUse").length;
      const needTr = Math.max(0, rem - ready - inWork);
      if (needTr <= 0) continue;

      for (const recipe of model.postRecipes) {
        for (const [partId, cnt] of Object.entries(recipe)) {
          const totalNeed = cnt * needTr;
          const inStock = (line.inventory[partId] || 0) + (warehouseParts[partId] || 0) + (inTransit[partId] || 0);
          if (totalNeed > inStock) missing[partId] = (missing[partId] || 0) + (totalNeed - inStock);
        }
      }
    }
  }
  return missing;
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
  if (typeof playFactorySound === "function") playFactorySound("click");
  showMessage(`📑 Контракт с «${contract.customer}» подписан!`);
  render();
}

function fulfillContract(contractId) {
  if (!contractsState) return;
  const cIdx = contractsState.active.findIndex(c => String(c.id) === String(contractId));
  if (cIdx === -1) return;
  const contract = contractsState.active[cIdx];

  const positions = getContractPositions(contract);
  let foundPos = null;
  let trIdx = -1;

  for (const pos of positions) {
    if ((pos.delivered || 0) >= (pos.qty || 1)) continue;
    const idx = warehouseTractors.findIndex(t => isTractorMatchingPosition(t, pos));
    if (idx !== -1) {
      foundPos = pos;
      trIdx = idx;
      break;
    }
  }

  if (trIdx === -1) {
    showMessage("⚠️ На складе нет подходящего трактора для этого контракта!");
    return;
  }

  const [tractor] = warehouseTractors.splice(trIdx, 1);
  if (foundPos) foundPos.delivered = (foundPos.delivered || 0) + 1;
  contract.delivered = (contract.delivered || 0) + 1;
  stats.totalSold = (stats.totalSold || 0) + 1;

  if (typeof playFactorySound === "function") playFactorySound("coin");

  if (contract.delivered >= contract.qty) {
    contractsState.active.splice(cIdx, 1);
    const excBonus = typeof getExcursionContractBonus === "function" ? getExcursionContractBonus() : 0;
    const finalPay = typeof calculateFinalPayout === "function"
      ? calculateFinalPayout(contract.reward, excBonus, Boolean(tractor.perfectOtk))
      : contract.reward;
    money += finalPay;
    stats.totalRevenue = (stats.totalRevenue || 0) + finalPay;
    stats.contractsDone = (stats.contractsDone || 0) + 1;

    const chervBonus = Number(contract.chervontsyReward) || 0;
    if (chervBonus > 0 && typeof addChervontsy === "function") addChervontsy(chervBonus);
    const chervTag = chervBonus > 0 ? ` и +${chervBonus} 🪙` : "";

    const buildShare = PLAYER_LEVEL_CONFIG.buildXpShare || 0.30;
    const sellXp = Math.round((contract.xpReward || 120) * (1 - buildShare));
    addPlayerXp(sellXp, `🎉 Контракт «${contract.customer}» выполнен! Получено ${finalPay} 💰${chervTag} (+${sellXp} XP)!`);
  } else {
    showMessage(`🚚 Трактор #${tractor.id} отгружен заказчику (${contract.delivered}/${contract.qty})!`);
  }

  if (typeof checkAchievements === "function") checkAchievements();
  render();
}

function cancelContract(contractId) {
  if (!contractsState) return;
  const idx = contractsState.active.findIndex(c => String(c.id) === String(contractId));
  if (idx === -1) return;
  const [removed] = contractsState.active.splice(idx, 1);
  showMessage(`❌ Контракт с «${removed.customer}» расторгнут.`);
  render();
}

function updateContractsTimers(now) {
  if (!contractsState) return;
  for (let i = contractsState.active.length - 1; i >= 0; i--) {
    const c = contractsState.active[i];
    if (c.expiresAt && now >= c.expiresAt) {
      contractsState.active.splice(i, 1);
      showMessage(`⌛ Срок госзаказа «${c.customer}» истёк!`);
    }
  }
  for (let i = contractsState.available.length - 1; i >= 0; i--) {
    const c = contractsState.available[i];
    if (c.expiresAt && now >= c.expiresAt) {
      contractsState.available.splice(i, 1);
    }
  }
  if (contractsState.available.length < CONTRACTS_CONFIG.maxAvailable && now - (contractsState.lastRefreshAt || 0) >= CONTRACTS_CONFIG.refreshIntervalMs) {
    refreshAvailableContracts(false);
  }
}
