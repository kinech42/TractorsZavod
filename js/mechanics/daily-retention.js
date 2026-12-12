/* ================= 1. КОНФИГУРАЦИЯ ТАБЕЛЯ НА 30 ДНЕЙ И ПЛАНА ДНЯ ================= */
function getTodayCalendarKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const MONTHLY_ATTENDANCE_REWARDS = Array.from({ length: 30 }, (_, idx) => {
  const day = idx + 1;
  if (day === 30) return { day, icon: "🏆", label: "+15000 💰 +25 🪙", type: "money", amount: 15000, chervBonus: 25, permBonusPct: 2, isMilestone: true };
  if (day % 7 === 0) {
    const chervMap = { 7: 10, 14: 12, 21: 15, 28: 20 };
    const cBonus = chervMap[day] || 10;
    return { day, icon: "⭐", label: `+${day * 350} 💰 +${cBonus} 🪙`, type: "milestone", amount: day * 350, chervBonus: cBonus, permBonusPct: 2, isMilestone: true };
  }
  if (day % 5 === 0) return { day, icon: "🛠️", label: "Беспл. ТО", type: "free_maint", amount: 0, isMilestone: false };
  if (day % 4 === 0) return { day, icon: "🔧", label: "2 Модуля", type: "attachments", amount: 2, isMilestone: false };
  if (day % 3 === 0) return { day, icon: "📦", label: "Комплект", type: "kit", amount: 1, isMilestone: false };
  if (day % 2 === 0) return { day, icon: "🎖️", label: `+${120 + day * 25} XP`, type: "xp", amount: 120 + day * 25, isMilestone: false };
  return { day, icon: "💰", label: `+${400 + day * 180} 💰`, type: "money", amount: 400 + day * 180, isMilestone: false };
});

const DAILY_QUEST_TEMPLATES = [
  { id: "q_build", icon: "🚜", title: "Выпустить тракторы на линии", statKey: "totalBuilt", baseTarget: 2, perLvl: 0.12, money: 480, xp: 85 },
  { id: "q_otk", icon: "⭐", title: "Пройти ОТК без единого брака", statKey: "otkClean", baseTarget: 1, perLvl: 0.08, money: 420, xp: 95 },
  { id: "q_sell", icon: "💰", title: "Продать или сдать технику", statKey: "totalSold", baseTarget: 2, perLvl: 0.12, money: 520, xp: 90 },
  { id: "q_contracts", icon: "📑", title: "Закрыть контракты на бирже", statKey: "contractsDone", baseTarget: 1, perLvl: 0.05, money: 650, xp: 120 },
  { id: "q_retrofit", icon: "🔧", title: "Установить навесное оборудование", statKey: "totalRetrofitted", baseTarget: 1, perLvl: 0.06, money: 580, xp: 110, requiresRetrofit: true },
  { id: "q_maint", icon: "🛠️", title: "Провести техобслуживание линии", statKey: "maintDone", baseTarget: 1, perLvl: 0.03, money: 360, xp: 75 }
];

function createDefaultRetentionState() {
  return {
    attendanceDay: 0,
    lastClaimDate: "",
    permRevenueBonusPct: 0,
    dailyDate: "",
    dailyQuests: [],
    dailyChestClaimed: false
  };
}
/* ================= 2. ЛОГИКА ТАБЕЛЯ ПОСЕЩАЕМОСТИ И ПЛАНА ДНЯ ================= */
function ensureRetentionInitialized() {
  if (!retentionState || typeof retentionState !== "object") {
    retentionState = createDefaultRetentionState();
  }
  const today = getTodayCalendarKey();
  if (retentionState.dailyDate !== today || !Array.isArray(retentionState.dailyQuests) || retentionState.dailyQuests.length === 0) {
    generateDailyQuestsForToday(today);
  }
}

function getAttendanceRevenueMultiplier() {
  ensureRetentionInitialized();
  return 1 + ((retentionState.permRevenueBonusPct || 0) / 100);
}

function canClaimTodayAttendance() {
  ensureRetentionInitialized();
  return retentionState.lastClaimDate !== getTodayCalendarKey();
}

function claimMonthlyAttendanceReward() {
  ensureRetentionInitialized();
  const today = getTodayCalendarKey();
  if (retentionState.lastClaimDate === today) return false;

  const nextIdx = retentionState.attendanceDay % 30;
  const reward = MONTHLY_ATTENDANCE_REWARDS[nextIdx];
  retentionState.attendanceDay = nextIdx + 1;
  retentionState.lastClaimDate = today;

  let msgText = `📅 Смена ${retentionState.attendanceDay}/30 отмечена! `;

  if (reward.type === "money") {
    money += reward.amount;
    if (reward.chervBonus && typeof addChervontsy === "function") addChervontsy(reward.chervBonus);
    if (reward.permBonusPct) {
      retentionState.permRevenueBonusPct = Math.min(20, (retentionState.permRevenueBonusPct || 0) + reward.permBonusPct);
    }
    msgText += reward.chervBonus
      ? `Юбилейная 30-я смена: +${reward.amount} 💰, +${reward.chervBonus} 🪙 и +${reward.permBonusPct}% к выручке!`
      : `Получена премия +${reward.amount} 💰.`;
  } else if (reward.type === "milestone") {
    money += reward.amount;
    if (reward.chervBonus && typeof addChervontsy === "function") addChervontsy(reward.chervBonus);
    retentionState.permRevenueBonusPct = Math.min(20, (retentionState.permRevenueBonusPct || 0) + (reward.permBonusPct || 2));
    msgText += `Юбилейная смена: +${reward.amount} 💰, +${reward.chervBonus || 0} 🪙 и +${reward.permBonusPct}% к выручке!`;
  } else if (reward.type === "xp") {
    addPlayerXp(reward.amount, `📅 Смена ${retentionState.attendanceDay}/30: +${reward.amount} XP директора!`);
    if (typeof playFactorySound === "function") playFactorySound("coin");
    render();
    return true;
  } else if (reward.type === "kit") {
    const model = getLineModel("line-1");
    model.postRecipes.forEach(recipe => {
      for (const [pid, qty] of Object.entries(recipe)) warehouseParts[pid] = (warehouseParts[pid] || 0) + qty;
    });
    msgText += `На склад поступил бесплатный тракторокомплект ${model.name}!`;
  } else if (reward.type === "attachments") {
    const attIds = Object.keys(ATTACHMENTS_CONFIG);
    const chosen = attIds[Math.floor(Math.random() * attIds.length)];
    warehouseAttachments[chosen] = (warehouseAttachments[chosen] || 0) + reward.amount;
    msgText += `На склад поступило: ${ATTACHMENTS_CONFIG[chosen].name} (${reward.amount} шт.)!`;
  } else if (reward.type === "free_maint") {
    Object.values(lines).forEach(l => { if (l.unlocked && l.equipment) l.equipment.wear = 0; });
    msgText += `Бригада наладчиков бесплатно провела полное ТО всех цехов!`;
  }

  if (typeof playFactorySound === "function") playFactorySound("levelup");
  showMessage(msgText);
  render();
  return true;
}
function generateDailyQuestsForToday(todayStr = getTodayCalendarKey()) {
  const lvl = playerProfile?.level || 1;
  const pool = DAILY_QUEST_TEMPLATES.filter(t => !t.requiresRetrofit || Boolean(retrofitShop?.unlocked));
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);

  retentionState.dailyDate = todayStr;
  retentionState.dailyChestClaimed = false;
  retentionState.dailyQuests = shuffled.map(tpl => {
    const target = Math.max(1, Math.round(tpl.baseTarget + (lvl - 1) * tpl.perLvl));
    const startVal = stats[tpl.statKey] || 0;
    return {
      id: tpl.id,
      icon: tpl.icon,
      title: tpl.title,
      statKey: tpl.statKey,
      startVal,
      progress: 0,
      target,
      money: Math.round(tpl.money * (1 + (lvl - 1) * 0.04)),
      xp: Math.round(tpl.xp * (1 + (lvl - 1) * 0.03)),
      claimed: false
    };
  });
}

function updateDailyQuestsProgress() {
  ensureRetentionInitialized();
  let changed = false;
  for (const q of retentionState.dailyQuests) {
    const curStat = stats[q.statKey] || 0;
    if (curStat < q.startVal) q.startVal = curStat;
    const nextProg = Math.min(q.target, Math.max(0, curStat - q.startVal));
    if (nextProg !== q.progress) {
      q.progress = nextProg;
      changed = true;
    }
  }
  return changed;
}

function hasClaimableDailyReward() {
  ensureRetentionInitialized();
  const anyQuestReady = retentionState.dailyQuests.some(q => q.progress >= q.target && !q.claimed);
  const allClaimed = retentionState.dailyQuests.length === 3 && retentionState.dailyQuests.every(q => q.claimed);
  return anyQuestReady || (allClaimed && !retentionState.dailyChestClaimed);
}

function claimSingleDailyQuest(questIdx) {
  ensureRetentionInitialized();
  const q = retentionState.dailyQuests[questIdx];
  if (!q || q.claimed || q.progress < q.target) return;
  q.claimed = true;
  money += q.money;
  if (typeof playFactorySound === "function") playFactorySound("coin");
  addPlayerXp(q.xp, `📋 План дня выполнен: +${q.money} 💰 и +${q.xp} XP!`);
  render();
}

function claimDailyMinistryChest() {
  ensureRetentionInitialized();
  const allClaimed = retentionState.dailyQuests.length === 3 && retentionState.dailyQuests.every(q => q.claimed);
  if (!allClaimed || retentionState.dailyChestClaimed) return;

  retentionState.dailyChestClaimed = true;
  const lvl = playerProfile?.level || 1;
  const chestMoney = Math.round(1200 * (1 + (lvl - 1) * 0.06));
  const chestXp = Math.round(220 * (1 + (lvl - 1) * 0.04));
  const chervReward = CHERVONTSY_REWARDS_CONFIG?.dailyPlanComplete || 5;
  money += chestMoney;
  if (typeof addChervontsy === "function") addChervontsy(chervReward);
  if (typeof playFactorySound === "function") playFactorySound("levelup");
  addPlayerXp(chestXp, `🏆 Премиальный фонд Министерства: +${chestMoney} 💰, +${chervReward} 🪙 и +${chestXp} XP!`);
  render();
}
