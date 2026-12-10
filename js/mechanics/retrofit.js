/* ================= 1. РАСЧЁТ ХАРАКТЕРИСТИК ТРАКТОРА С НАВЕСКОЙ И ОТКРЫТИЕ ЦЕХА ================= */
function getTractorFullStats(tr) {
  const model = TRACTOR_MODELS[tr.modelId] || TRACTOR_MODELS["chlmz-310"];
  const fAtt = tr.frontAttachment ? ATTACHMENTS_CONFIG[tr.frontAttachment] : null;
  const rAtt = tr.rearAttachment ? ATTACHMENTS_CONFIG[tr.rearAttachment] : null;
  const mods = [fAtt?.shortName, rAtt?.shortName].filter(Boolean);
  const fullName = mods.length > 0 ? `${model.name} [${mods.join(" + ")}]` : model.name;
  const totalPrice = (tr.sellPrice || model.sellPrice) + (fAtt?.priceBonus || 0) + (rAtt?.priceBonus || 0);
  const totalXp = (tr.xpReward || model.xpReward) + (fAtt?.xpBonus || 0) + (rAtt?.xpBonus || 0);
  return { fullName, totalPrice, totalXp };
}

function canUnlockRetrofitShop() {
  if (!retrofitShop || retrofitShop.unlocked) return false;
  return playerProfile.level >= RETROFIT_CONFIG.unlockLevel && money >= RETROFIT_CONFIG.unlockCost;
}

function unlockRetrofitShop() {
  if (!canUnlockRetrofitShop()) return;
  money -= RETROFIT_CONFIG.unlockCost;
  stats.moneySpent = (stats.moneySpent || 0) + RETROFIT_CONFIG.unlockCost;
  retrofitShop.unlocked = true;
  activeWorkshopId = "retrofit";

  if (typeof refreshAvailableContracts === "function") {
    contractsState.available = [];
    refreshAvailableContracts(true);
  }

  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage("🔧 Цех дооснащения открыт! Доступны заказы на спецтехнику с навеской.");
  render();
}

function canUnlockRetrofitBay2() {
  if (!retrofitShop || !retrofitShop.unlocked) return false;
  const bay2 = retrofitShop.bays[1];
  if (!bay2 || bay2.unlocked) return false;
  return playerProfile.level >= RETROFIT_CONFIG.bay2UnlockLevel && money >= RETROFIT_CONFIG.bay2UnlockCost;
}

function unlockRetrofitBay2() {
  if (!canUnlockRetrofitBay2()) return;
  money -= RETROFIT_CONFIG.bay2UnlockCost;
  stats.moneySpent = (stats.moneySpent || 0) + RETROFIT_CONFIG.bay2UnlockCost;
  retrofitShop.bays[1].unlocked = true;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage("🏗️ Открыт второй стапель дооснащения!");
  render();
}

/* ================= 2. СТЕЛЛАЖ МОДУЛЕЙ НАВЕСКИ И ПЕРСОНАЛ СТАПЕЛЕЙ ================= */
function getRetrofitRackCapacity() {
  const lvl = retrofitShop?.rackLevel || 1;
  return RETROFIT_CONFIG.rackConfig[lvl]?.capacity || 8;
}

function getRetrofitRackCount() {
  if (!retrofitShop || !retrofitShop.inventory) return 0;
  return Object.values(retrofitShop.inventory).reduce((sum, n) => sum + (n || 0), 0);
}

function upgradeRetrofitRack() {
  if (!retrofitShop || !retrofitShop.unlocked) return;
  const lvl = retrofitShop.rackLevel || 1;
  const cfg = RETROFIT_CONFIG.rackConfig[lvl];
  const next = RETROFIT_CONFIG.rackConfig[lvl + 1];
  if (!next || playerProfile.level < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;

  money -= cfg.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  retrofitShop.rackLevel = lvl + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🗄️ Стеллаж навески улучшен: ${next.name}!`);
  render();
}

function hireRetrofitWorker(bayIdx) {
  const bay = retrofitShop?.bays?.[bayIdx];
  if (!bay || !bay.unlocked || bay.worker.hired) return;
  const cost = RETROFIT_CONFIG.bayWorkerHireCosts[bayIdx] || 280;
  if (money < cost) { showMessage("Недостаточно средств для найма."); return; }

  money -= cost;
  stats.moneySpent = (stats.moneySpent || 0) + cost;
  bay.worker.hired = true;
  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage(`👷 На стапель №${bayIdx + 1} нанят слесарь-монтажник!`);
  render();
}

function upgradeRetrofitWorkerRank(bayIdx) {
  const bay = retrofitShop?.bays?.[bayIdx];
  const w = bay?.worker;
  if (!w || !w.hired || w.rank >= 4 || bay.status === "working") return;
  const cfg = RANK_CONFIG[w.rank];
  const next = RANK_CONFIG[w.rank + 1];
  if (!next || playerProfile.level < (next.unlockLevel || 1)) return;
  if (w.builtCount < cfg.nextExp || money < cfg.upgradeCost) return;

  money -= cfg.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  w.rank += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`Монтажник стапеля №${bayIdx + 1} повышен до ${w.rank} разряда!`);
  render();
}

function upgradeRetrofitWorkerTool(bayIdx) {
  const bay = retrofitShop?.bays?.[bayIdx];
  const w = bay?.worker;
  if (!w || !w.hired || w.tool >= 4 || bay.status === "working") return;
  const cfg = TOOL_CONFIG[w.tool];
  const next = TOOL_CONFIG[w.tool + 1];
  if (!next || playerProfile.level < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;

  money -= cfg.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  w.tool += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`Инструмент стапеля №${bayIdx + 1}: ${TOOL_CONFIG[w.tool].name}!`);
  render();
}
/* ================= 3. ВЫБОР ТРАКТОРА, НАВЕСКИ И ЗАПУСК МОНТАЖА НА СТАПЕЛЕ ================= */
function getRetrofitBayDuration(bayIdx) {
  const bay = retrofitShop?.bays?.[bayIdx];
  const w = bay?.worker;
  const rFactor = w?.hired ? (RANK_CONFIG[w.rank]?.speedFactor || 1) : 1;
  const tFactor = w?.hired ? (TOOL_CONFIG[w.tool]?.speedFactor || 1) : 1;
  const modsCount = (bay?.selectedFront ? 1 : 0) + (bay?.selectedRear ? 1 : 0);
  const mult = modsCount >= 2 ? 1.45 : 1.0;
  return Math.round(RETROFIT_CONFIG.baseMountDuration * mult * rFactor * tFactor);
}

function selectTractorForBay(bayIdx, tractorId) {
  const bay = retrofitShop?.bays?.[bayIdx];
  if (!bay || !bay.unlocked || bay.status === "working") return;
  bay.selectedTractorId = tractorId ? Number(tractorId) : null;
  bay.selectedFront = null;
  bay.selectedRear = null;
  renderPosts();
}

function toggleBayAttachment(bayIdx, slot, attachmentId) {
  const bay = retrofitShop?.bays?.[bayIdx];
  if (!bay || !bay.unlocked || bay.status === "working") return;
  if (slot === "front") {
    bay.selectedFront = bay.selectedFront === attachmentId ? null : attachmentId;
  } else if (slot === "rear") {
    bay.selectedRear = bay.selectedRear === attachmentId ? null : attachmentId;
  }
  renderPosts();
}

function canStartRetrofitBay(bayIdx) {
  const bay = retrofitShop?.bays?.[bayIdx];
  if (!bay || !bay.unlocked || bay.status === "working") return false;
  if (!bay.worker || !bay.worker.hired) return false;
  if (!bay.selectedTractorId) return false;

  const tr = warehouseTractors.find(t => t.id === bay.selectedTractorId);
  if (!tr) return false;

  const fId = bay.selectedFront;
  const rId = bay.selectedRear;
  if (!fId && !rId) return false;

  if (fId) {
    const fCfg = ATTACHMENTS_CONFIG[fId];
    if (!fCfg || !fCfg.compatibleModels.includes(tr.modelId)) return false;
    if ((retrofitShop.inventory[fId] || 0) < 1) return false;
  }
  if (rId) {
    const rCfg = ATTACHMENTS_CONFIG[rId];
    if (!rCfg || !rCfg.compatibleModels.includes(tr.modelId)) return false;
    if ((retrofitShop.inventory[rId] || 0) < 1) return false;
  }
  return true;
}

function startRetrofitBay(bayIdx) {
  if (!canStartRetrofitBay(bayIdx)) return;
  const bay = retrofitShop.bays[bayIdx];
  const trIdx = warehouseTractors.findIndex(t => t.id === bay.selectedTractorId);
  if (trIdx === -1) return;

  const [tr] = warehouseTractors.splice(trIdx, 1);
  if (bay.selectedFront) retrofitShop.inventory[bay.selectedFront] -= 1;
  if (bay.selectedRear) retrofitShop.inventory[bay.selectedRear] -= 1;

  const now = performance.now();
  const dur = getRetrofitBayDuration(bayIdx);

  bay.status = "working";
  bay.tractor = tr;
  bay.frontAttachment = bay.selectedFront || null;
  bay.rearAttachment = bay.selectedRear || null;
  bay.startedAt = now;
  bay.endsAt = now + dur;
  bay.selectedTractorId = null;

  if (typeof playFactorySound === "function") playFactorySound("wrench");
  showMessage(`🔧 Стапель №${bayIdx + 1}: начат монтаж навесного оборудования!`);
  render();
}


function updateRetrofitShop(now) {
  if (!retrofitShop || !retrofitShop.unlocked) return false;
  let changed = false;

  for (const bay of retrofitShop.bays) {
    if (bay.status === "working" && now >= bay.endsAt) {
      const tr = bay.tractor;
      if (tr) {
        if (bay.selectedFront) tr.frontAttachment = bay.selectedFront;
        if (bay.selectedRear) tr.rearAttachment = bay.selectedRear;
        const fullInfo = getTractorFullStats(tr);
        tr.sellPrice = fullInfo.totalPrice;
        tr.xpReward = fullInfo.totalXp;
        warehouseTractors.push(tr);

        const fXp = bay.selectedFront ? (ATTACHMENTS_CONFIG[bay.selectedFront]?.xpBonus || 0) : 0;
        const rXp = bay.selectedRear ? (ATTACHMENTS_CONFIG[bay.selectedRear]?.xpBonus || 0) : 0;
        const mountXp = Math.round((fXp + rXp) * PLAYER_LEVEL_CONFIG.buildXpShare);

        stats.totalRetrofitted = (stats.totalRetrofitted || 0) + 1;
        addPlayerXp(mountXp, `🚜 Дооснащение завершено: ${fullInfo.fullName}`);
        if (typeof checkAchievements === "function") checkAchievements();
      }

      if (bay.worker && bay.worker.hired) {
        bay.worker.builtCount = (bay.worker.builtCount || 0) + 1;
        const cfg = RANK_CONFIG[bay.worker.rank];
        if (bay.worker.rank < 4 && bay.worker.builtCount === cfg.nextExp && activeWorkshopId === "retrofit") {
          showMessage(`Стапель №${bay.id + 1}: монтажник набрал опыт для ${bay.worker.rank + 1} разряда!`);
        }
      }

      bay.status = "idle";
      bay.startedAt = 0;
      bay.endsAt = 0;
      bay.tractor = null;
      bay.selectedFront = null;
      bay.selectedRear = null;
      changed = true;
    }
  }

  return changed;
}
