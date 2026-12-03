/* ================= 1. ОТКРЫТИЕ И ПЕРЕКЛЮЧЕНИЕ СБОРОЧНЫХ ЛИНИЙ ================= */
function canUnlockLine(lineId) {
  const line = lines[lineId];
  if (!line || line.unlocked) return false;
  const model = TRACTOR_MODELS[line.modelId];
  if (!model) return false;
  return playerProfile.level >= model.unlockLevel && money >= model.lineUnlockCost;
}

function unlockAssemblyLine(lineId) {
  if (!canUnlockLine(lineId)) return;
  const line = lines[lineId];
  const model = TRACTOR_MODELS[line.modelId];

  money -= model.lineUnlockCost;
  stats.moneySpent = (stats.moneySpent || 0) + model.lineUnlockCost;
  line.unlocked = true;

  model.postRecipes.forEach(recipe => {
    for (const [partId, qty] of Object.entries(recipe)) {
      line.inventory[partId] = (line.inventory[partId] || 0) + qty;
    }
  });

  activeWorkshopId = lineId;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🏭 Открыта сборочная линия ${model.name}!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function unlockWorkshopLine(lineId) {
  unlockAssemblyLine(lineId);
}

function switchWorkshop(lineId) {
  if (lineId === "retrofit") {
    if (!retrofitShop || !retrofitShop.unlocked) return;
    activeWorkshopId = "retrofit";
    selectedPost = null;
    render();
    return;
  }

  const line = lines[lineId];
  if (!line || !line.unlocked) return;
  activeWorkshopId = lineId;
  selectedPost = null;
  render();
}

/* ================= 2. ТЕХНИЧЕСКОЕ ОБСЛУЖИВАНИЕ И УЛУЧШЕНИЯ ОБОРУДОВАНИЯ ================= */
function addEquipmentWear(amount = WEAR_PER_TRACTOR, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const eq = line.equipment;
  eq.wear = Math.min(100, (eq.wear || 0) + amount);
  if (eq.wear >= 100 && !eq.wearNotified) {
    eq.wearNotified = true;
    showMessage(`⚠️ ${getLineModel(lineId).name}: износ оборудования 100%! Требуется плановое ТО.`);
  }
}

function getWearDefectPenalty(lineId = activeWorkshopId) {
  const wear = getLine(lineId).equipment.wear || 0;
  return Math.floor(wear / 20) * 0.03;
}

function getUnplannedMaintCost(lineId = activeWorkshopId) {
  const wear = Math.round(getLine(lineId).equipment.wear || 0);
  return wear > 0 ? Math.max(25, wear * UNPLANNED_MAINT_PER_PERCENT) : 0;
}

function performUnplannedMaint(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const eq = line.equipment;
  const wear = Math.round(eq.wear || 0);
  if (wear <= 0) return;
  const cost = getUnplannedMaintCost(lineId);
  if (money < cost) { showMessage("Недостаточно средств для внепланового ТО."); return; }

  money -= cost; stats.moneySpent = (stats.moneySpent || 0) + cost;
  eq.wear = 0; eq.wearNotified = false; stats.maintDone = (stats.maintDone || 0) + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage("Внеплановое ТО проведено! Износ сброшен до 0%.");
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}
function performPlannedMaint(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const eq = line.equipment;
  if (Math.round(eq.wear || 0) < 100) return;
  if (money < PLANNED_MAINT_COST) { showMessage("Недостаточно средств для планового ТО."); return; }

  money -= PLANNED_MAINT_COST; stats.moneySpent = (stats.moneySpent || 0) + PLANNED_MAINT_COST;
  eq.wear = 0; eq.wearNotified = false; stats.maintDone = (stats.maintDone || 0) + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage("Плановое ТО завершено! Оборудование восстановлено.");
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function serviceLineEquipment(lineId = activeWorkshopId) {
  const wear = Math.round(getLine(lineId).equipment.wear || 0);
  if (wear >= 100) performPlannedMaint(lineId);
  else if (wear > 0) performUnplannedMaint(lineId);
}

function upgradeCrane(lineId = activeWorkshopId) {
  const eq = getLine(lineId).equipment;
  const next = CRANE_CONFIG[eq.craneLevel + 1];
  if (!next || money < CRANE_CONFIG[eq.craneLevel].upgradeCost) return;
  const cost = CRANE_CONFIG[eq.craneLevel].upgradeCost;
  money -= cost; stats.moneySpent = (stats.moneySpent || 0) + cost; eq.craneLevel += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`Кран-балка обновлена: ${next.name}!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function upgradeTrolleys(lineId = activeWorkshopId) {
  const eq = getLine(lineId).equipment;
  const next = TROLLEY_CONFIG[eq.trolleyLevel + 1];
  if (!next || money < TROLLEY_CONFIG[eq.trolleyLevel].upgradeCost) return;
  const cost = TROLLEY_CONFIG[eq.trolleyLevel].upgradeCost;
  money -= cost; stats.moneySpent = (stats.moneySpent || 0) + cost; eq.trolleyLevel += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`Тележки обновлены: ${next.name}!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function upgradeTrolley(lineId = activeWorkshopId) {
  upgradeTrolleys(lineId);
}

function upgradeRacks(lineId = activeWorkshopId) {
  const eq = getLine(lineId).equipment;
  const lvl = eq.rackLevel || 1;
  const next = RACK_CONFIG[lvl + 1];
  if (!next || money < RACK_CONFIG[lvl].upgradeCost) return;
  const cost = RACK_CONFIG[lvl].upgradeCost;
  money -= cost; stats.moneySpent = (stats.moneySpent || 0) + cost; eq.rackLevel = lvl + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`Стеллажи линии улучшены: ${next.name}!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function upgradeRack(lineId = activeWorkshopId) {
  upgradeRacks(lineId);
}

function upgradeWarehouse(lineId = "line-1") {
  const eq = getLine(lineId).equipment;
  const lvl = eq.warehouseLevel || 1;
  const next = WAREHOUSE_CONFIG[lvl + 1];
  if (!next || money < WAREHOUSE_CONFIG[lvl].upgradeCost) return;
  const cost = WAREHOUSE_CONFIG[lvl].upgradeCost;
  money -= cost; stats.moneySpent = (stats.moneySpent || 0) + cost; eq.warehouseLevel = lvl + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`Склад завода расширен: ${next.name}!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}
/* ================= 3. НАЙМ И ПРОКАЧКА СЛЕСАРЕЙ ================= */
function getWorkerHireCost(postIndex) {
  const val = WORKER_HIRE_COSTS[postIndex];
  return typeof val === "number" ? val : 150;
}

function hireWorker(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  if (!w || w.hired) return;

  const cost = getWorkerHireCost(postIndex);
  if (money < cost) {
    showMessage(`Недостаточно средств для найма слесаря (нужно ${cost} 💰).`);
    return;
  }

  money -= cost;
  stats.moneySpent = (stats.moneySpent || 0) + cost;
  w.hired = true;
  w.rank = w.rank || 1;
  w.tool = w.tool || 1;
  w.shoes = w.shoes || 1;
  w.builtCount = w.builtCount || 0;

  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage(`👷 Нанят слесарь на пост «${definitions[postIndex]?.name || postIndex + 1}»!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function upgradeWorkerRank(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (!w || !w.hired || w.rank >= 4 || isPostWorking(postIndex, lineId)) return;
  const cfg = RANK_CONFIG[w.rank];
  if (!cfg || !isWorkerReadyForRankUp(postIndex, lineId) || money < cfg.upgradeCost) return;

  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  w.rank += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🎓 Слесарь поста ${postIndex + 1} повышен до ${w.rank} разряда!`);
  render();
}

function upgradeWorkerTool(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (!w || !w.hired || isPostWorking(postIndex, lineId)) return;
  const cfg = TOOL_CONFIG[w.tool], next = TOOL_CONFIG[w.tool + 1];
  if (!cfg || !next || money < cfg.upgradeCost) return;

  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  w.tool += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`${next.icon} Слесарь поста ${postIndex + 1} получил: ${next.name}!`);
  render();
}

function upgradeWorkerShoes(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (!w || !w.hired || isPostWorking(postIndex, lineId)) return;
  const cfg = SHOES_CONFIG[w.shoes], next = SHOES_CONFIG[w.shoes + 1];
  if (!cfg || !next || money < cfg.upgradeCost) return;

  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  w.shoes += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`${next.icon} Слесарь поста ${postIndex + 1} получил: ${next.name}!`);
  render();
}

/* ================= 4. НАЙМ, ПРОКАЧКА И АВТОМАТИЗАЦИЯ МАСТЕРА И БРИГАДИРА ================= */
function hireMaster(lineId = activeWorkshopId) {
  const m = getLine(lineId).masterState;
  if (!m || m.hired || money < MASTER_HIRE_COST) return;
  money -= MASTER_HIRE_COST; stats.moneySpent = (stats.moneySpent || 0) + MASTER_HIRE_COST;
  m.hired = true; m.level = 1; m.x = SHOP_OFFSET_X + 120; m.dir = 1;
  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage(`📋 Мастер цеха вышел на линию ${getLineModel(lineId).name}!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function upgradeMaster(lineId = activeWorkshopId) {
  const m = getLine(lineId).masterState;
  if (!m || !m.hired || m.level >= 4) return;
  const cfg = MASTER_CONFIG[m.level], next = MASTER_CONFIG[m.level + 1];
  if (!cfg || !next || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  m.level += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`📋 Мастер цеха улучшен: ${next.name}!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function hireForeman(lineId = activeWorkshopId) {
  const f = getLine(lineId).foremanState;
  if (!f || f.hired || money < FOREMAN_HIRE_COST) return;
  money -= FOREMAN_HIRE_COST; stats.moneySpent = (stats.moneySpent || 0) + FOREMAN_HIRE_COST;
  f.hired = true; f.rank = 1; f.assistingPost = null;
  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage(`🦺 Бригадир заступил на смену (${getLineModel(lineId).name})!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function upgradeForeman(lineId = activeWorkshopId) {
  const f = getLine(lineId).foremanState;
  if (!f || !f.hired || f.rank >= 4) return;
  const cfg = FOREMAN_CONFIG[f.rank], next = FOREMAN_CONFIG[f.rank + 1];
  if (!cfg || !next || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  f.rank += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🦺 Бригадир повышен до ${f.rank} разряда!`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

function updateAutomation(dtSec) {
  let changed = false;
  const minX = SHOP_OFFSET_X + 60;
  const maxX = SHOP_OFFSET_X + 4 * 200 + 140;

  for (const line of Object.values(lines)) {
    if (!line.unlocked) continue;
    const isActive = line.id === activeWorkshopId;

    // 1. Обход линии Мастером цеха
    const m = line.masterState;
    if (m && m.hired) {
      const speed = MASTER_CONFIG[m.level]?.walkSpeedPxPerSec || 95;
      m.x += (m.dir || 1) * speed * dtSec;
      if (m.x >= maxX) { m.x = maxX; m.dir = -1; }
      if (m.x <= minX) { m.x = minX; m.dir = 1; }

      for (let i = 0; i < definitions.length; i++) {
        const postX = SHOP_OFFSET_X + i * 200 + 100;
        if (Math.abs(m.x - postX) <= 24) {
          if (i === 1 && canDeliverTrolley(line.id) && deliverTrolley(line.id) && isActive) changed = true;
          if (canStart(i, line.id) && startPost(i, line.id) && isActive) changed = true;
        }
      }
      if (isActive) changed = true;
    }

    // 2. Авто-подмена слесаря Бригадиром (на 4 разряде)
    const f = line.foremanState;
    if (f && f.hired) {
      if (f.assistingPost !== null && !isWorkerAtRepair(f.assistingPost, line.id)) {
        f.assistingPost = null;
        if (isActive) changed = true;
      }
      if (f.rank >= 4 && f.assistingPost === null) {
        const repairIdx = definitions.findIndex((_, idx) => isWorkerAtRepair(idx, line.id));
        if (repairIdx !== -1) {
          f.assistingPost = repairIdx;
          if (isActive) changed = true;
        }
      }
    }
  }
  return changed;
}
