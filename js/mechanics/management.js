/* ================= 1. ВСПОМОГАТЕЛЬНЫЕ ПРОВЕРКИ ЦЕХА, ПОСТОВ И ВМЕСТИМОСТИ ================= */
function getTractorAtPost(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  return line.activeTractors.find(t => t.stage === postIndex) || null;
}

function getDepartingTractors(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  return line.activeTractors.filter(t => t.stage === "departing");
}

function getInspectingTractor(lineId = activeWorkshopId) {
  return getDepartingTractors(lineId).find(t => t.inspection && t.inspection.phase !== "complete") || null;
}

function hasPendingOtkDefect(lineId = activeWorkshopId) {
  const tr = getInspectingTractor(lineId);
  return Boolean(tr && tr.inspection && tr.inspection.phase === "waiting");
}

function getWarehouseCapacity() {
  const maxWhLvl = Math.max(1, ...Object.values(lines).map(l => l.equipment?.warehouseLevel || 1));
  return WAREHOUSE_CONFIG[maxWhLvl]?.capacity || 6;
}

function getRackCapacity(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const lvl = line.equipment?.rackLevel || 1;
  return RACK_CONFIG[lvl]?.capacity || 12;
}

function getPostNeeds(postIndex, lineId = activeWorkshopId) {
  const model = getLineModel(lineId);
  return model.postRecipes[postIndex] || {};
}

function getPostRackCount(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const needs = getPostNeeds(postIndex, lineId);
  return Object.keys(needs).reduce((sum, pid) => sum + (line.inventory[pid] || 0), 0);
}

function hasPartsForPost(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const needs = getPostNeeds(postIndex, lineId);
  return Object.entries(needs).every(([pid, qty]) => (line.inventory[pid] || 0) >= qty);
}

function isPostWorking(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (postIndex === 0) return line.post0.state === "working";
  const tr = getTractorAtPost(postIndex, lineId);
  return Boolean(tr && tr.status === "working");
}

function isWorkerAtRepair(postIndex, lineId = activeWorkshopId) {
  const tr = getInspectingTractor(lineId);
  return Boolean(
    tr && tr.inspection &&
    tr.inspection.workerPost === postIndex &&
    ["walkingToTractor", "repairing", "walkingBack"].includes(tr.inspection.phase)
  );
}

function isWorkerBusy(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (isPostWorking(postIndex, lineId)) return true;
  if (isWorkerAtRepair(postIndex, lineId)) return true;
  if (line.workerLogistics[postIndex]) return true;
  if (postIndex === 4 && line.returningWorker) return true;
  if (postIndex === 4 && (line.equipment.trolleyLevel || 1) < 4 && line.trolleys.some(t => t.state === "returning")) return true;
  return false;
}

function isWorkerReadyForRankUp(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  if (!w || !w.hired || w.rank >= 4) return false;
  const rCfg = RANK_CONFIG[w.rank];
  const nextRCfg = RANK_CONFIG[w.rank + 1];
  const curLvl = playerProfile?.level || 1;
  return w.builtCount >= rCfg.nextExp && curLvl >= (nextRCfg?.unlockLevel || 1);
}
/* ================= 2. РАСЧЁТ ДЛИТЕЛЬНОСТЕЙ СБОРКИ, ХОДЬБЫ И УРОВНЯ ДИРЕКТОРА ================= */
function assemblyDuration(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const base = definitions[postIndex]?.time || 13000;
  const w = line.workers[postIndex];
  const rankFactor = w ? (RANK_CONFIG[w.rank]?.speedFactor || 1) : 1;
  const toolFactor = w ? (TOOL_CONFIG[w.tool]?.speedFactor || 1) : 1;
  const foremanFactor = (line.foremanState?.hired && line.foremanState.assistingPost === postIndex)
    ? (FOREMAN_CONFIG[line.foremanState.rank]?.speedFactor || 1)
    : 1;
  const wearPenalty = 1 + ((line.equipment?.wear || 0) / 250);
  return Math.max(1500, Math.round(base * rankFactor * toolFactor * foremanFactor * wearPenalty));
}

function workerFetchDuration(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.max(800, Math.round(BASE_FETCH_DURATION * shoesFactor));
}

function workerUnloadDuration(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.max(800, Math.round(BASE_UNLOAD_DURATION * shoesFactor));
}

function workerWalkDuration(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.max(1200, Math.round(REPAIR_WALK_DURATION * shoesFactor));
}

function craneDuration(baseMs, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const lvl = line.equipment?.craneLevel || 1;
  const factor = CRANE_CONFIG[lvl]?.speedFactor || 1;
  return Math.max(700, Math.round(baseMs * factor));
}

function trolleyMoveDuration(baseMs, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const lvl = line.equipment?.trolleyLevel || 1;
  const factor = TROLLEY_CONFIG[lvl]?.speedFactor || 1;
  return Math.max(800, Math.round(baseMs * factor));
}

function getModelFinalTotal(modelId) {
  const model = TRACTOR_MODELS[modelId] || TRACTOR_MODELS["chlmz-310"];
  const paintDur = model.paintDuration || FINAL_PAINT;
  return FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP +
    FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE + paintDur +
    FINAL_PAINT_EXIT_OPEN + FINAL_EXIT_PAINT + FINAL_PAINT_EXIT_CLOSE +
    FINAL_APPROACH_EXIT + FINAL_EXIT_GATE_OPEN + FINAL_EXIT + FINAL_EXIT_GATE_CLOSE;
}

function getWorkerHireCost(postIndex) {
  return WORKER_HIRE_COSTS[postIndex] || 150;
}

function getUnplannedMaintCost(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const wear = Math.round(line.equipment?.wear || 0);
  return Math.max(50, wear * UNPLANNED_MAINT_PER_PERCENT);
}

function addEquipmentWear(amount, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (!line || !line.equipment) return;
  line.equipment.wear = Math.min(100, (line.equipment.wear || 0) + amount);
}

function addWorkerExperience(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  if (w && w.hired) w.builtCount = (w.builtCount || 0) + 1;
}

function getDirectorTitle(lvl) {
  let res = DIRECTOR_TITLES[0].title;
  for (const item of DIRECTOR_TITLES) {
    if (lvl >= item.minLvl) res = item.title;
  }
  return res;
}

function getVeteranIncomeMultiplier(lvl = playerProfile?.level || 1) {
  return 1 + Math.max(0, lvl - 1) * 0.005;
}

function getLevelRewardPreview(targetLvl) {
  const isMilestone = targetLvl % 5 === 0;
  const mult = Math.pow(PLAYER_LEVEL_CONFIG.rewardGrowthFactor, Math.max(0, targetLvl - 1));
  const moneyReward = Math.round((PLAYER_LEVEL_CONFIG.baseLevelReward * mult * (isMilestone ? 1.6 : 1)) / 10) * 10;
  const partKeys = Object.keys(partsCatalog);
  const partId = partKeys[(targetLvl - 1) % partKeys.length];
  const partQty = isMilestone ? 4 : 2;
  const unlocks = [];

  WORKSHOPS_CONFIG.forEach(ws => {
    const m = TRACTOR_MODELS[ws.modelId];
    if (m && m.unlockLevel === targetLvl) unlocks.push(`Линия ${m.name}`);
  });
  if (RETROFIT_CONFIG.unlockLevel === targetLvl) unlocks.push(RETROFIT_CONFIG.name);
  if (FOREMAN_UNLOCK_LEVEL === targetLvl) unlocks.push("Найм Бригадира");
  if (MASTER_UNLOCK_LEVEL === targetLvl) unlocks.push("Найм Мастера цеха");

  return { isMilestone, moneyReward, partId, partName: partsCatalog[partId]?.name || "Детали", partQty, unlocks };
}

function addPlayerXp(xpAmount, statusMsg = "") {
  if (!playerProfile || xpAmount <= 0) {
    if (statusMsg) showMessage(statusMsg);
    return;
  }
  playerProfile.xp += xpAmount;
  let leveledUp = false;

  while (playerProfile.level < PLAYER_LEVEL_CONFIG.maxLevel && playerProfile.xp >= playerProfile.nextLevelXp) {
    playerProfile.xp -= playerProfile.nextLevelXp;
    playerProfile.level += 1;
    playerProfile.nextLevelXp = Math.round(PLAYER_LEVEL_CONFIG.baseXp * Math.pow(PLAYER_LEVEL_CONFIG.growthFactor, playerProfile.level - 1));
    const rew = getLevelRewardPreview(playerProfile.level);
    money += rew.moneyReward;
    warehouseParts[rew.partId] = (warehouseParts[rew.partId] || 0) + rew.partQty;
    leveledUp = true;
  }

  if (leveledUp) {
    if (typeof playFactorySound === "function") playFactorySound("levelup");
    showMessage(`🎖️ Новый уровень директора: ${playerProfile.level} ур.! Получена премия + деталей на склад.`);
  } else if (statusMsg) {
    showMessage(statusMsg);
  }
}

function checkAchievements() {
  if (!achievementsState) return;
  for (const ach of ACHIEVEMENTS_CONFIG) {
    const val = stats[ach.statKey] || 0;
    let tier = achievementsState[ach.id] || 0;
    while (tier < 4 && val >= ach.tiers[tier]) {
      const reward = ach.rewards[tier];
      tier += 1;
      achievementsState[ach.id] = tier;
      money += reward;
      if (typeof playFactorySound === "function") playFactorySound("coin");
      showMessage(`🏆 Достижение «${ach.name}» (ранг ${tier}): +${reward} 💰!`);
    }
  }
}
/* ================= 3. ЗАПУСК ОПЕРАЦИЙ, НАЙМ И УЛУЧШЕНИЕ ОБОРУДОВАНИЯ ================= */
function canDeliverTrolley(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (!line || !line.unlocked) return false;
  const hasDepot = line.trolleys.some(t => t.state === "depot");
  const hasDeliveringOrReady = line.trolleys.some(t => t.state === "delivering" || t.state === "ready");
  const trOnPost2 = getTractorAtPost(1, lineId);
  return hasDepot && !hasDeliveringOrReady && !trOnPost2;
}

function deliverTrolley(lineId = activeWorkshopId) {
  if (!canDeliverTrolley(lineId)) return false;
  const line = getLine(lineId);
  const t = line.trolleys.find(tr => tr.state === "depot");
  if (!t) return false;
  const now = performance.now();
  t.state = "delivering";
  t.startedAt = now;
  t.endsAt = now + trolleyMoveDuration(TROLLEY_DELIVERY_DURATION, lineId);
  if (lineId === activeWorkshopId) {
    if (typeof playFactorySound === "function") playFactorySound("crane");
    showMessage(`🚜 Тележка #${t.id + 1} подаётся на 2-й пост.`);
    render();
  }
  return true;
}

function canStart(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (!line || !line.unlocked) return false;
  if ((line.equipment?.wear || 0) >= 100) return false;
  const w = line.workers[postIndex];
  if (!w || !w.hired || isWorkerBusy(postIndex, lineId)) return false;
  if (!hasPartsForPost(postIndex, lineId)) return false;

  if (postIndex === 0) {
    return line.post0.state === "idle" && line.cabinsReady < MAX_READY_CABINS;
  }
  if (postIndex === 1) {
    const readyTrolley = line.trolleys.find(t => t.state === "ready");
    return Boolean(readyTrolley) && !getTractorAtPost(1, lineId);
  }
  if (postIndex === 2) {
    const prev = getTractorAtPost(1, lineId);
    return Boolean(prev && prev.status === "done") && !getTractorAtPost(2, lineId);
  }
  if (postIndex === 3) {
    const prev = getTractorAtPost(2, lineId);
    return Boolean(prev && prev.status === "done") && !getTractorAtPost(3, lineId) && line.cabinsReady > 0;
  }
  if (postIndex === 4) {
    const prev = getTractorAtPost(3, lineId);
    return Boolean(prev && prev.status === "done") && !getTractorAtPost(4, lineId);
  }
  return false;
}

function startPost(postIndex, lineId = activeWorkshopId, isAuto = false) {
  if (!canStart(postIndex, lineId)) return false;
  const line = getLine(lineId);
  const now = performance.now();
  const needs = getPostNeeds(postIndex, lineId);
  for (const [pid, qty] of Object.entries(needs)) {
    line.inventory[pid] = Math.max(0, (line.inventory[pid] || 0) - qty);
  }

  if (postIndex === 0) {
    const fetchDur = workerFetchDuration(0, lineId);
    const workDur = assemblyDuration(0, lineId);
    line.post0 = { state: "working", startedAt: now, endsAt: now + fetchDur + workDur, fetchDuration: fetchDur };
    if (!isAuto && lineId === activeWorkshopId) {
      if (typeof playFactorySound === "function") playFactorySound("wrench");
      showMessage("👷 Пост 1: сборка кабины запущена.");
      render();
    }
    return true;
  }

  if (postIndex === 1) {
    const t = line.trolleys.find(tr => tr.state === "ready");
    t.state = "inUse";
    const workDur = assemblyDuration(1, lineId);
    line.activeTractors.push({
      id: nextTractorId++,
      modelId: line.modelId,
      trolleyId: t.id,
      stage: 1,
      status: "working",
      startedAt: now,
      endsAt: now + workDur,
      transportDuration: 0,
      cabinTransferDuration: 0,
      transportShown: true,
      defects: [],
      hadDefects: false,
      isPainted: false
    });
    if (!isAuto && lineId === activeWorkshopId) {
      if (typeof playFactorySound === "function") playFactorySound("wrench");
      showMessage("⚙️ Пост 2: монтаж силовой установки запущен.");
      render();
    }
    return true;
  }

  const tr = getTractorAtPost(postIndex - 1, lineId);
  if (!tr) return false;
  const moveDur = trolleyMoveDuration(TRACTOR_MOVE_DURATION, lineId);
  const cabDur = postIndex === 3 ? craneDuration(CABIN_TRANSFER_DURATION, lineId) : 0;
  if (postIndex === 3) line.cabinsReady = Math.max(0, line.cabinsReady - 1);

  tr.stage = postIndex;
  tr.status = "working";
  tr.startedAt = now;
  tr.transportDuration = moveDur;
  tr.cabinTransferDuration = cabDur;
  tr.transportShown = false;
  tr.endsAt = now + moveDur + cabDur + assemblyDuration(postIndex, lineId);

  if (!isAuto && lineId === activeWorkshopId) {
    if (typeof playFactorySound === "function") playFactorySound("wrench");
    showMessage(`🔧 Трактор #${tr.id} переведён на Пост ${postIndex + 1}.`);
    render();
  }
  return true;
}

function hireWorker(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  if (!w || w.hired) return;
  const cost = getWorkerHireCost(postIndex);
  if (money < cost) return;
  money -= cost;
  stats.moneySpent = (stats.moneySpent || 0) + cost;
  w.hired = true;
  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage(`👷 Нанят слесарь на ${definitions[postIndex].name}!`);
  render();
}

function upgradeWorkerRank(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  if (!isWorkerReadyForRankUp(postIndex, lineId)) return;
  const cost = RANK_CONFIG[w.rank].upgradeCost;
  if (money < cost) return;
  money -= cost;
  stats.moneySpent = (stats.moneySpent || 0) + cost;
  w.rank += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🎓 Слесарь повысил квалификацию до ${w.rank} разряда!`);
  render();
}

function upgradeWorkerTool(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  const cur = TOOL_CONFIG[w?.tool], next = TOOL_CONFIG[(w?.tool || 1) + 1];
  if (!w || !next || (playerProfile.level || 1) < (next.unlockLevel || 1) || money < cur.upgradeCost) return;
  money -= cur.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cur.upgradeCost;
  w.tool += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🔧 Выдан новый инструмент: ${next.name}!`);
  render();
}

function upgradeWorkerShoes(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex];
  const cur = SHOES_CONFIG[w?.shoes], next = SHOES_CONFIG[(w?.shoes || 1) + 1];
  if (!w || !next || (playerProfile.level || 1) < (next.unlockLevel || 1) || money < cur.upgradeCost) return;
  money -= cur.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cur.upgradeCost;
  w.shoes += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`👢 Выдана спецобувь: ${next.name}!`);
  render();
}

function upgradeCrane(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const lvl = line.equipment.craneLevel || 1;
  const cur = CRANE_CONFIG[lvl], next = CRANE_CONFIG[lvl + 1];
  if (!next || (playerProfile.level || 1) < (next.unlockLevel || 1) || money < cur.upgradeCost) return;
  money -= cur.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cur.upgradeCost;
  line.equipment.craneLevel = lvl + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🏗️ Кран-балка модернизирована: ${next.name}!`);
  render();
}

function upgradeTrolley(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const lvl = line.equipment.trolleyLevel || 1;
  const cur = TROLLEY_CONFIG[lvl], next = TROLLEY_CONFIG[lvl + 1];
  if (!next || (playerProfile.level || 1) < (next.unlockLevel || 1) || money < cur.upgradeCost) return;
  money -= cur.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cur.upgradeCost;
  line.equipment.trolleyLevel = lvl + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🚃 Тележки модернизированы: ${next.name}!`);
  render();
}

function upgradeRack(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const lvl = line.equipment.rackLevel || 1;
  const cur = RACK_CONFIG[lvl], next = RACK_CONFIG[lvl + 1];
  if (!next || (playerProfile.level || 1) < (next.unlockLevel || 1) || money < cur.upgradeCost) return;
  money -= cur.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cur.upgradeCost;
  line.equipment.rackLevel = lvl + 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🗄️ Стеллажи расширены: ${next.name}!`);
  render();
}

function upgradeWarehouse() {
  const lvl = Math.max(1, ...Object.values(lines).map(l => l.equipment?.warehouseLevel || 1));
  const cur = WAREHOUSE_CONFIG[lvl], next = WAREHOUSE_CONFIG[lvl + 1];
  if (!next || (playerProfile.level || 1) < (next.unlockLevel || 1) || money < cur.upgradeCost) return;
  money -= cur.upgradeCost;
  stats.moneySpent = (stats.moneySpent || 0) + cur.upgradeCost;
  Object.values(lines).forEach(l => { if (l.equipment) l.equipment.warehouseLevel = lvl + 1; });
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🏭 Склад техники расширен: ${next.name}!`);
  render();
}

function serviceLineEquipment(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const wear = Math.round(line.equipment?.wear || 0);
  if (wear === 0) return;
  const cost = wear >= 100 ? PLANNED_MAINT_COST : getUnplannedMaintCost(lineId);
  if (money < cost) return;
  money -= cost;
  stats.moneySpent = (stats.moneySpent || 0) + cost;
  stats.maintDone = (stats.maintDone || 0) + 1;
  line.equipment.wear = 0;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage("🛠️ Техническое обслуживание проведено, износ линии сброшен до 0%!");
  render();
}

function switchWorkshop(targetId) {
  if (targetId === "retrofit") {
    if (!retrofitShop?.unlocked) return;
activeWorkshopId = "retrofit";
} else if (lines[targetId]?.unlocked) {
activeWorkshopId = targetId;
}
selectedPost = null;
render();
}
function unlockWorkshopLine(lineId) {
const line = lines[lineId];
const model = TRACTOR_MODELS[line?.modelId];
if (!line || line.unlocked || !model) return;
if ((playerProfile.level || 1) < model.unlockLevel || money < model.lineUnlockCost) return;
money -= model.lineUnlockCost;
stats.moneySpent = (stats.moneySpent || 0) + model.lineUnlockCost;
line.unlocked = true;
activeWorkshopId = lineId;
if (typeof playFactorySound === "function") playFactorySound("levelup");
showMessage(🏭 Открыта новая линия: ${model.name}!);
render();
}