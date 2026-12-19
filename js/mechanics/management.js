/* ================= 1. ПРОВЕРКИ ЦЕХА, ПОСТОВ, ОТК И ВМЕСТИМОСТИ ================= */
function getTractorAtPost(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  return line.activeTractors.find(t => t.stage === postIndex) || null;
}

function getDepartingTractors(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  return line.activeTractors.filter(t => t.stage === "departing");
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

function isWorkerBusy(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (isPostWorking(postIndex, lineId)) return true;
  if (postIndex === 4 && getTractorAtPost(4, lineId)?.status === "done") return true;
  if (typeof isWorkerAtRepair === "function" && isWorkerAtRepair(postIndex, lineId)) return true;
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
/* ================= 2. ДЛИТЕЛЬНОСТИ ОПЕРАЦИЙ, НИОКР, ХОДЬБЫ И УРОВНЯ ДИРЕКТОРА ================= */
function getRndBonus(upgradeId) {
  if (typeof RND_UPGRADES_CONFIG === "undefined" || typeof rndUpgrades === "undefined") return 0;
  const cfg = RND_UPGRADES_CONFIG[upgradeId];
  const lvl = rndUpgrades[upgradeId] || 0;
  return cfg ? lvl * cfg.bonusPerLvl : 0;
}

function getMaxActiveContractsLimit() {
  const vipExtra = (typeof vipUpgrades !== "undefined" && vipUpgrades?.goldenPass) ? 1 : 0;
  return (CONTRACTS_CONFIG?.maxActive || 2) + getRndBonus("contractQuotas") + vipExtra;
}

function buyRndUpgrade(upgradeId) {
  if (typeof RND_UPGRADES_CONFIG === "undefined" || typeof rndUpgrades === "undefined") return;
  const cfg = RND_UPGRADES_CONFIG[upgradeId];
  if (!cfg) return;
  const curLvl = rndUpgrades[upgradeId] || 0;
  if (curLvl >= cfg.maxLevel) return;
  const reqLvl = cfg.unlockLevels[curLvl] || 1;
  const cost = cfg.costs[curLvl] || 10000;
  if ((playerProfile?.level || 1) < reqLvl || money < cost) return;

  money -= cost;
  stats.moneySpent = (stats.moneySpent || 0) + cost;
  rndUpgrades[upgradeId] = curLvl + 1;
  if (typeof playFactorySound === "function") playFactorySound("levelup");
  showMessage(`🔬 НИОКР внедрён: ${cfg.name} (${curLvl + 1}/${cfg.maxLevel} ур.)!`);
  render();
}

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
  const rushFactor = (typeof isBoosterActive === "function" && isBoosterActive("rushShift")) ? 0.85 : 1;
  return Math.max(1500, Math.round(base * rankFactor * toolFactor * foremanFactor * wearPenalty * rushFactor));
}

function workerFetchDuration(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.max(800, Math.round(BASE_FETCH_DURATION * shoesFactor));
}

function workerUnloadDuration(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.max(800, Math.round(BASE_UNLOAD_DURATION * shoesFactor));
}

function workerWalkDuration(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  const shoesFactor = w ? (SHOES_CONFIG[w.shoes]?.walkFactor || 1) : 1;
  return Math.max(1200, Math.round(REPAIR_WALK_DURATION * shoesFactor));
}

function craneDuration(baseMs, lineId = activeWorkshopId) {
  const lvl = getLine(lineId).equipment?.craneLevel || 1;
  return Math.max(700, Math.round(baseMs * (CRANE_CONFIG[lvl]?.speedFactor || 1)));
}

function trolleyMoveDuration(baseMs, lineId = activeWorkshopId) {
  const lvl = getLine(lineId).equipment?.trolleyLevel || 1;
  return Math.max(800, Math.round(baseMs * (TROLLEY_CONFIG[lvl]?.speedFactor || 1)));
}
function getModelPaintDuration(modelId) {
  const model = TRACTOR_MODELS[modelId] || TRACTOR_MODELS["chlmz-310"];
  const basePaint = model.paintDuration || FINAL_PAINT;
  const speedBonus = Math.min(0.60, getRndBonus("fastPaint"));
  return Math.max(2500, Math.round(basePaint * (1 - speedBonus)));
}

function getModelInspectionDuration() {
  const speedBonus = Math.min(0.60, getRndBonus("otkScanner"));
  return Math.max(1500, Math.round(INSPECTION_DURATION * (1 - speedBonus)));
}

function getModelFinalTotal(modelId) {
  const paintDur = getModelPaintDuration(modelId);
  const testDur = getModelInspectionDuration();
  return FINAL_DRIVE_DOWN + testDur + FINAL_DRIVE_UP +
    FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE + paintDur +
    FINAL_PAINT_EXIT_OPEN + FINAL_EXIT_PAINT + FINAL_PAINT_EXIT_CLOSE +
    FINAL_APPROACH_EXIT + FINAL_EXIT_GATE_OPEN + FINAL_EXIT + FINAL_EXIT_GATE_CLOSE;
}

function getWorkerHireCost(postIndex) { return WORKER_HIRE_COSTS[postIndex] || 150; }
function getUnplannedMaintCost(lineId = activeWorkshopId) {
  const wear = Math.round(getLine(lineId).equipment?.wear || 0);
  return Math.max(50, wear * UNPLANNED_MAINT_PER_PERCENT);
}
function getWearDefectPenalty(lineId = activeWorkshopId) {
  const wear = getLine(lineId).equipment?.wear || 0;
  return wear > 25 ? ((wear - 25) / 75) * 0.25 : 0;
}
function addEquipmentWear(amount, lineId = activeWorkshopId) {
  if (typeof isBoosterActive === "function" && isBoosterActive("rushShift")) return;
  const line = getLine(lineId);
  const reduction = Math.min(0.75, getRndBonus("hardBearings"));
  const finalWear = amount * (1 - reduction);
  if (line?.equipment) line.equipment.wear = Math.min(100, (line.equipment.wear || 0) + finalWear);
}
function addWorkerExperience(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  const step = (typeof isBoosterActive === "function" && isBoosterActive("xpBoost")) ? 2 : 1;
  if (w && w.hired) w.builtCount = (w.builtCount || 0) + step;
}
function getDirectorTitle(lvl) {
  let res = DIRECTOR_TITLES[0].title;
  for (const item of DIRECTOR_TITLES) { if (lvl >= item.minLvl) res = item.title; }
  return res;
}
function getVeteranIncomeMultiplier(lvl = playerProfile?.level || 1) { return 1 + Math.max(0, lvl - 1) * 0.004; }

function calculateFinalPayout(baseAmount, extraBonusPercent = 0, isPerfectOtk = false) {
  const gross = Number(baseAmount) || 0;
  const brigadeShare = typeof BALANCE_REWORK_CONFIG !== "undefined" ? (BALANCE_REWORK_CONFIG.brigadeBonusShare || 0.15) : 0.15;
  const attBonus = (typeof retentionState !== "undefined" && retentionState?.permRevenueBonusPct) ? (retentionState.permRevenueBonusPct / 100) : 0;
  const otkBonus = isPerfectOtk ? 0.05 : 0;
  const vipBonus = (typeof vipUpgrades !== "undefined" && vipUpgrades?.exportLivery) ? 0.10 : 0;
  const boosterBonus = (typeof isBoosterActive === "function" && isBoosterActive("profitBoost")) ? 0.25 : 0;
  const mult = Math.max(0.1, 1 - brigadeShare + (Number(extraBonusPercent) || 0) + attBonus + otkBonus + vipBonus + boosterBonus);
  return Math.round(gross * mult);
}

/* ================= 3. ОПЫТ ДИРЕКТОРА, СВЕРХУРОЧНАЯ СМЕНА, ДОСТИЖЕНИЯ И КОНВЕЙЕР ================= */
function getTodayDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getDailyXpEfficiency() {
  if (typeof dailyXpState === "undefined" || typeof BALANCE_REWORK_CONFIG === "undefined") return 1;
  const today = getTodayDateKey();
  if (dailyXpState.dateKey !== today) {
    dailyXpState.dateKey = today;
    dailyXpState.builtToday = 0;
  }
  const limit = BALANCE_REWORK_CONFIG.dailyFullXpTractors || 12;
  return dailyXpState.builtToday >= limit ? (BALANCE_REWORK_CONFIG.overtimeXpMultiplier || 0.5) : 1;
}

function registerDailyTractorBuilt() {
  if (typeof dailyXpState === "undefined") return;
  const today = getTodayDateKey();
  if (dailyXpState.dateKey !== today) {
    dailyXpState.dateKey = today;
    dailyXpState.builtToday = 0;
  }
  dailyXpState.builtToday += 1;
}

function getXpRequiredForLevel(lvl) {
  const base = PLAYER_LEVEL_CONFIG.baseXp || 420;
  const softCap = typeof BALANCE_REWORK_CONFIG !== "undefined" ? BALANCE_REWORK_CONFIG.softCapLevel : 5;
  if (lvl <= softCap) {
    return Math.round(base * Math.pow(PLAYER_LEVEL_CONFIG.growthFactor || 1.095, Math.max(0, lvl - 1)));
  }
  const capXp = Math.round(base * Math.pow(PLAYER_LEVEL_CONFIG.growthFactor || 1.095, softCap - 1));
  const extraLvls = lvl - softCap;
  const postGrowth = BALANCE_REWORK_CONFIG.postCapGrowthFactor || 1.155;
  const flatAdd = (BALANCE_REWORK_CONFIG.postCapFlatXpPerLvl || 220) * extraLvls;
  return Math.round(capXp * Math.pow(postGrowth, extraLvls) + flatAdd);
}

function getLevelRewardPreview(targetLvl) {
  const isMilestone = targetLvl % 5 === 0;
  const mult = Math.pow(PLAYER_LEVEL_CONFIG.rewardGrowthFactor, Math.max(0, targetLvl - 1));
  const moneyReward = Math.round((PLAYER_LEVEL_CONFIG.baseLevelReward * mult * (isMilestone ? 1.6 : 1)) / 10) * 10;
  const chervReward = isMilestone
    ? (CHERVONTSY_REWARDS_CONFIG?.levelUpMilestone5 || 10)
    : (CHERVONTSY_REWARDS_CONFIG?.levelUpBase || 2);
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

  return { isMilestone, moneyReward, chervReward, partId, partName: partsCatalog[partId]?.name || "Детали", partQty, unlocks };
}

function addPlayerXp(xpAmount, statusMsg = "") {
  if (!playerProfile || xpAmount <= 0) { if (statusMsg) showMessage(statusMsg); return; }
  const eff = getDailyXpEfficiency();
  const boosterMult = (typeof isBoosterActive === "function" && isBoosterActive("xpBoost")) ? 2 : 1;
  const actualXp = Math.max(1, Math.round(xpAmount * eff * boosterMult));
  playerProfile.xp += actualXp;
  let leveledUp = false;
  let earnedChervTotal = 0;
  const gainedRewards = [];

  while (playerProfile.level < PLAYER_LEVEL_CONFIG.maxLevel && playerProfile.xp >= playerProfile.nextLevelXp) {
    playerProfile.xp -= playerProfile.nextLevelXp;
    playerProfile.level += 1;
    playerProfile.nextLevelXp = getXpRequiredForLevel(playerProfile.level);
    const rew = getLevelRewardPreview(playerProfile.level);
    money += rew.moneyReward;
    earnedChervTotal += rew.chervReward;
    warehouseParts[rew.partId] = (warehouseParts[rew.partId] || 0) + rew.partQty;
    gainedRewards.push({ level: playerProfile.level, ...rew });
    leveledUp = true;
  }

  if (earnedChervTotal > 0 && typeof addChervontsy === "function") addChervontsy(earnedChervTotal);

  if (leveledUp) {
    if (typeof playFactorySound === "function") playFactorySound("levelup");
    showMessage(`🎖️ Новый уровень директора: ${playerProfile.level} ур.! Премия +${earnedChervTotal} 🪙 и детали на склад.`);
    if (typeof openLevelUpModal === "function") {
      const maxLvl = PLAYER_LEVEL_CONFIG.maxLevel || 100;
      const nextLvl = Math.min(maxLvl, playerProfile.level + 1);
      const nextReward = playerProfile.level < maxLvl ? getLevelRewardPreview(nextLvl) : null;
      openLevelUpModal({ newLevel: playerProfile.level, gainedRewards, nextLevel: nextLvl, nextReward });
    }
  } else if (statusMsg) {
    const overtimeTag = eff < 1 ? " [Сверхурочная смена: 50% XP]" : "";
    showMessage(`${statusMsg}${overtimeTag}`);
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

function canDeliverTrolley(lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (!line || !line.unlocked || getTractorAtPost(1, lineId)) return false;
  if (line.trolleys.some(t => t.state === "ready" || t.state === "delivering")) return false;
  return line.trolleys.some(t => t.state === "depot");
}

function deliverTrolley(lineId = activeWorkshopId) {
  if (!canDeliverTrolley(lineId)) return false;
  const line = getLine(lineId);
  const tr = line.trolleys.find(t => t.state === "depot");
  const now = performance.now();
  tr.state = "delivering"; tr.startedAt = now; tr.endsAt = now + craneDuration(TROLLEY_DELIVERY_DURATION, lineId);
  if (lineId === activeWorkshopId) { showMessage(`Кран-балка подаёт тележку #${tr.id + 1} на второй пост.`); render(); }
  return true;
}

function getPostBlockReason(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (!line || !line.unlocked) return "Линия ещё не открыта.";
  const w = line.workers[postIndex];
  const hasForeman = line.foremanState?.hired && line.foremanState.assistingPost === postIndex;
  if ((!w || !w.hired) && !hasForeman) return "Сначала наймите слесаря на этот пост.";
  if (isPostWorking(postIndex, lineId)) return "На посту уже выполняется сборка.";
  if (typeof isWorkerAtRepair === "function" && isWorkerAtRepair(postIndex, lineId) && !hasForeman) return "Слесарь сейчас на стенде ОТК устраняет брак.";
  if (line.workerLogistics[postIndex] && !hasForeman) return "Слесарь переносит детали из ящика на стеллаж.";
  if (postIndex === 4 && !hasForeman && (line.returningWorker || ((line.equipment.trolleyLevel || 1) < 4 && line.trolleys.some(t => t.state === "returning")))) {
    return "Ожидается возврат тележки и слесаря из отстойника.";
  }
  if (!hasPartsForPost(postIndex, lineId)) return "Недостаточно деталей на стеллаже поста (дождитесь разгрузки или привезите со склада).";
  if (postIndex === 0) return line.cabinsReady >= MAX_READY_CABINS ? `Накопитель кабин заполнен (${line.cabinsReady}/${MAX_READY_CABINS}).` : "";
  if (postIndex === 1) {
    if (getTractorAtPost(1, lineId)) return "Пост занят другим трактором.";
    if (line.trolleys.some(t => t.state === "delivering")) return "Кран-балка подаёт тележку на пост...";
    return !line.trolleys.some(t => t.state === "ready") ? "Нажмите «Подать пустую тележку» выше." : "";
  }
  if (getTractorAtPost(postIndex, lineId)) return "Пост занят другим трактором.";
  const prevTr = getTractorAtPost(postIndex - 1, lineId);
  if (!prevTr) return `На ${postIndex}-м посту нет трактора для продолжения сборки.`;
  if (prevTr.status !== "done") return `Дождитесь завершения операции на ${postIndex}-м посту.`;
  return postIndex === 3 && line.cabinsReady < 1 ? "В накопителе 1-го поста нет готовой кабины." : "";
}


function canStart(postIndex, lineId = activeWorkshopId) { return getPostBlockReason(postIndex, lineId) === ""; }
function startPost(postIndex, lineId = activeWorkshopId, isAuto = false) {
  if (!canStart(postIndex, lineId)) return false;
  const line = getLine(lineId), now = performance.now(), needs = getPostNeeds(postIndex, lineId);
  Object.entries(needs).forEach(([pid, qty]) => { line.inventory[pid] = Math.max(0, (line.inventory[pid] || 0) - qty); });
  if (postIndex === 0) {
    const fetchDur = workerFetchDuration(0, lineId);
    line.post0 = { state: "working", startedAt: now, fetchDuration: fetchDur, endsAt: now + fetchDur + assemblyDuration(0, lineId) };
  } else if (postIndex === 1) {
    const trolley = line.trolleys.find(t => t.state === "ready");
    trolley.state = "inUse";
    line.activeTractors.push({ id: nextTractorId++, modelId: line.modelId, stage: 1, status: "working", trolleyId: trolley.id, startedAt: now, endsAt: now + assemblyDuration(1, lineId), transportDuration: 0, cabinTransferDuration: 0, defects: [], hadDefects: false });
  } else {
    const tr = getTractorAtPost(postIndex - 1, lineId);
    const transDur = trolleyMoveDuration(typeof TROLLEY_MOVE_DURATION !== "undefined" ? TROLLEY_MOVE_DURATION : 2400, lineId);
    const cabDur = postIndex === 3 ? craneDuration(typeof CABIN_TRANSFER_DURATION !== "undefined" ? CABIN_TRANSFER_DURATION : 2600, lineId) : 0;
    if (postIndex === 3) line.cabinsReady = Math.max(0, line.cabinsReady - 1);
    tr.stage = postIndex; tr.status = "working"; tr.startedAt = now; tr.transportDuration = transDur; tr.cabinTransferDuration = cabDur; tr.transportShown = false;
    tr.endsAt = now + transDur + cabDur + assemblyDuration(postIndex, lineId);
  }
  if (!isAuto && lineId === activeWorkshopId) render();
  return true;
}

function hireWorker(postIndex, lineId = activeWorkshopId) {
  const line = getLine(lineId), w = line.workers[postIndex], cost = getWorkerHireCost(postIndex);
  if (!w || w.hired || money < cost) return;
  money -= cost; stats.moneySpent = (stats.moneySpent || 0) + cost; w.hired = true;
  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage(`👷 Нанят слесарь на ${definitions[postIndex].name}!`); render();
}

function upgradeWorkerRank(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (!isWorkerReadyForRankUp(postIndex, lineId) || money < RANK_CONFIG[w.rank].upgradeCost) return;
  money -= RANK_CONFIG[w.rank].upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + RANK_CONFIG[w.rank].upgradeCost; w.rank += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🎓 Слесарь повысил квалификацию до ${w.rank} разряда!`); render();
}

function upgradeWorkerTool(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (!w || !w.hired || w.tool >= 4 || isPostWorking(postIndex, lineId)) return;
  const cfg = TOOL_CONFIG[w.tool], next = TOOL_CONFIG[w.tool + 1];
  if (!next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost; w.tool += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`${next.icon} Инструмент обновлён: ${next.name}!`); render();
}

function upgradeWorkerShoes(postIndex, lineId = activeWorkshopId) {
  const w = getLine(lineId).workers[postIndex];
  if (!w || !w.hired || w.shoes >= 4 || isPostWorking(postIndex, lineId)) return;
  const cfg = SHOES_CONFIG[w.shoes], next = SHOES_CONFIG[w.shoes + 1];
  if (!next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost; w.shoes += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`${next.icon} Обувь обновлена: ${next.name}!`); render();
}

function upgradeCrane(lineId = activeWorkshopId) {
  const eq = getLine(lineId).equipment, cfg = CRANE_CONFIG[eq.craneLevel], next = CRANE_CONFIG[eq.craneLevel + 1];
  if (!next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost; eq.craneLevel += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🏗️ Установлено: ${next.name}!`); render();
}

function upgradeTrolley(lineId = activeWorkshopId) {
  const eq = getLine(lineId).equipment, cfg = TROLLEY_CONFIG[eq.trolleyLevel], next = TROLLEY_CONFIG[eq.trolleyLevel + 1];
  if (!next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost; eq.trolleyLevel += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🚃 Установлено: ${next.name}!`); render();
}

function upgradeRack(lineId = activeWorkshopId) {
  const eq = getLine(lineId).equipment, cfg = RACK_CONFIG[eq.rackLevel], next = RACK_CONFIG[eq.rackLevel + 1];
  if (!next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost; eq.rackLevel += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🗄️ Стеллажи обновлены: ${next.name}!`); render();
}
function upgradeWarehouse() {
  const maxLvl = Math.max(1, ...Object.values(lines).map(l => l.equipment?.warehouseLevel || 1));
  const cfg = WAREHOUSE_CONFIG[maxLvl], next = WAREHOUSE_CONFIG[maxLvl + 1];
  if (!next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost;
  Object.values(lines).forEach(l => { if (l.equipment) l.equipment.warehouseLevel = maxLvl + 1; });
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🏭 Склад расширен: ${next.name} (до ${next.capacity} маш.)!`); render();
}

function serviceLineEquipment(lineId = activeWorkshopId) {
  const line = getLine(lineId), wear = Math.round(line.equipment?.wear || 0);
  if (wear <= 0) return;
  const cost = wear >= 100 ? PLANNED_MAINT_COST : getUnplannedMaintCost(lineId);
  if (money < cost) return;
  money -= cost; stats.moneySpent = (stats.moneySpent || 0) + cost;
  line.equipment.wear = 0; stats.maintDone = (stats.maintDone || 0) + 1;
  if (typeof playFactorySound === "function") playFactorySound("wrench");
  showMessage(`🛠️ Техобслуживание линии завершено! Износ сброшен до 0%.`);
  if (typeof checkAchievements === "function") checkAchievements(); render();
}

function hireMaster(lineId = activeWorkshopId) {
  const m = getLine(lineId).masterState;
  if (m.hired || (playerProfile?.level || 1) < MASTER_UNLOCK_LEVEL || money < MASTER_HIRE_COST) return;
  money -= MASTER_HIRE_COST; stats.moneySpent = (stats.moneySpent || 0) + MASTER_HIRE_COST; m.hired = true;
  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage("📋 Нанят Сменный мастер! Он контролирует ОТК, разбор деталей и запуск постов."); render();
}

function upgradeMaster(lineId = activeWorkshopId) {
  const m = getLine(lineId).masterState, cfg = MASTER_CONFIG[m.level], next = MASTER_CONFIG[m.level + 1];
  if (!m.hired || !next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost; m.level += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`📋 Мастер цеха повышен: ${next.name}!`); render();
}

function hireForeman(lineId = activeWorkshopId) {
  const f = getLine(lineId).foremanState;
  if (f.hired || (playerProfile?.level || 1) < FOREMAN_UNLOCK_LEVEL || money < FOREMAN_HIRE_COST) return;
  money -= FOREMAN_HIRE_COST; stats.moneySpent = (stats.moneySpent || 0) + FOREMAN_HIRE_COST; f.hired = true;
  if (typeof playFactorySound === "function") playFactorySound("hire");
  showMessage("🦺 Нанят Бригадир цеха!"); render();
}

function upgradeForeman(lineId = activeWorkshopId) {
  const f = getLine(lineId).foremanState, cfg = FOREMAN_CONFIG[f.rank], next = FOREMAN_CONFIG[f.rank + 1];
  if (!f.hired || !next || (playerProfile?.level || 1) < (next.unlockLevel || 1) || money < cfg.upgradeCost) return;
  money -= cfg.upgradeCost; stats.moneySpent = (stats.moneySpent || 0) + cfg.upgradeCost; f.rank += 1;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🦺 Бригадир повышен: ${next.title}!`); render();
}

function switchWorkshop(targetId) {
  if (targetId === "retrofit" && retrofitShop?.unlocked) activeWorkshopId = "retrofit";
  else if (lines[targetId]?.unlocked) activeWorkshopId = targetId;
  else return;
  selectedPost = null; render();
}

function unlockWorkshopLine(lineId) {
  const line = lines[lineId];
  if (!line || line.unlocked) return;
  const model = getLineModel(lineId);
  if ((playerProfile?.level || 1) < model.unlockLevel || money < model.lineUnlockCost) return;
  money -= model.lineUnlockCost; stats.moneySpent = (stats.moneySpent || 0) + model.lineUnlockCost;
  line.unlocked = true; activeWorkshopId = lineId;
  if (typeof playFactorySound === "function") playFactorySound("upgrade");
  showMessage(`🏭 Открыта новая сборочная линия: ${model.name}!`); render();
}

function canUnpackPostContainer(postIndex, lineId) {
  const line = getLine(lineId);
  const w = line.workers[postIndex], c = line.postContainers[postIndex];
  if (!w || !w.hired || isWorkerBusy(postIndex, lineId) || !c || c.state !== "full") return false;
  return Object.entries(c.parts || {}).some(([pid, q]) => q > 0 && (line.inventory[pid] || 0) < getPartRackLimit(postIndex, pid, lineId));
}

function findMasterPriorityTask(line) {
  let blockedRepairPost = -1;
  const insTr = typeof getInspectingTractor === "function" ? getInspectingTractor(line.id) : null;
  if (insTr?.inspection?.phase === "waiting" && typeof currentInspectionDefect === "function") {
    const defect = currentInspectionDefect(insTr.inspection, line.id);
    if (defect) {
      blockedRepairPost = defect.postIndex;
      if (typeof canStartInspectionRepair === "function" && canStartInspectionRepair(line.id)) {
        return { type: "repair", postIdx: defect.postIndex, targetX: SHOP_OFFSET_X + defect.postIndex * 200 + 145, label: "Ремонт ОТК!" };
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    if (i === blockedRepairPost) continue;
    if (i === 1 && canDeliverTrolley(line.id)) {
      return { type: "trolley", postIdx: 1, targetX: SHOP_OFFSET_X + 260, label: "Запуск поста" };
    }
    if (canStart(i, line.id)) {
      return { type: "start", postIdx: i, targetX: SHOP_OFFSET_X + i * 200 + 145, label: "Запуск поста" };
    }
  }
  return null;
}

function syncForemanSubstitution(line) {
  if (!line.foremanState?.hired) return false;
  const prevPost = line.foremanState.assistingPost;
  let bestPost = null;

  for (let i = 4; i >= 0; i--) {
    const isUnpacking = line.workerLogistics[i]?.type === "unload";
    const missingWorker = !line.workers[i]?.hired;
    if (!isUnpacking && !(line.foremanState.rank >= 4 && missingWorker)) continue;

    if (isPostWorking(i, line.id)) {
      bestPost = i;
      break;
    }
    line.foremanState.assistingPost = i;
    const hasWork = canStart(i, line.id);
    line.foremanState.assistingPost = prevPost;
    if (hasWork) {
      bestPost = i;
      break;
    }
  }

  if (prevPost !== bestPost) {
    line.foremanState.assistingPost = bestPost;
    return true;
  }
  return false;
}


function updateAutomation(dtSec, now) {
  let changed = false;
  if (typeof processAutoSupply === "function" && processAutoSupply(now)) changed = true;
  for (const line of Object.values(lines)) {
    if (!line.unlocked) continue;
    const isActive = line.id === activeWorkshopId;
    if (syncForemanSubstitution(line) && isActive) changed = true;
    if (!line.masterState?.hired || (line.equipment?.wear || 0) >= 100) continue;

    const m = line.masterState;
    if (m.action) {
      if (now < (m.pauseUntil || 0) && (m.pauseUntil - now) <= 1500) continue;
      m.action = false;
      m.actionLabel = "";
      if (isActive) changed = true;
    }

    const baseSpd = MASTER_CONFIG[m.level]?.walkSpeedPxPerSec || 90;
    const speed = Math.max(58, Math.round(baseSpd * 0.65));
    const task = findMasterPriorityTask(line);

    if (task) {
      const dx = task.targetX - m.x;
      if (Math.abs(dx) > 14) {
        m.dir = dx > 0 ? 1 : -1;
        m.x += m.dir * Math.min(Math.abs(dx), speed * dtSec);
      } else {
        m.x = task.targetX;
        m.action = true;
        m.pauseUntil = now + 750;
        m.actionLabel = task.label;
        if (task.type === "repair" && typeof startInspectionRepair === "function") startInspectionRepair(line.id);
        else if (task.type === "trolley") deliverTrolley(line.id);
        else if (task.type === "start") startPost(task.postIdx, line.id, true);
        if (isActive) changed = true;
      }
    } else {
      m.x += (m.dir || 1) * speed * 0.75 * dtSec;
      if (m.x >= SHOP_OFFSET_X + 920) { m.x = SHOP_OFFSET_X + 920; m.dir = -1; }
      if (m.x <= SHOP_OFFSET_X + 90) { m.x = SHOP_OFFSET_X + 90; m.dir = 1; }
    }
  }
  return changed;
}
