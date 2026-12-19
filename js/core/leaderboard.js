/* ================= 1. НАСТРОЙКИ SUPABASE И ПАРАМЕТРЫ РЕЙТИНГА ================= */
const SUPABASE_CONFIG = {
  url: "https://supabase.co",
  anonKey: "sb_publishable_BkahgTXyhY1tmMqH1kg1yw_3xr9M2N7",
  table: "chtmz_leaderboard"
};

let leaderboardUiState = {
  season: "weekly",   // "weekly" (Пятилетка 7 дн.) | "allTime" (Зал Славы)
  scope: "league",    // "league" (Моя лига) | "all" (Все лиги)
  metric: "index",    // "index" | "level" | "built" | "profit"
  remoteRows: null,
  loading: false,
  lastSyncAt: 0
};

function getCurrentFiveYearWeekKey(nowMs = Date.now()) {
  const mskMs = nowMs + 3 * 3600 * 1000;
  const d = new Date(mskMs);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - day + 1);
  d.setUTCHours(0, 0, 0, 0);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function getFiveYearTimeLeftText(nowMs = Date.now()) {
  const mskMs = nowMs + 3 * 3600 * 1000;
  const d = new Date(mskMs);
  const day = d.getUTCDay() || 7;
  const nextMonday = new Date(d);
  nextMonday.setUTCDate(d.getUTCDate() + (8 - day));
  nextMonday.setUTCHours(0, 0, 0, 0);
  const diffMs = Math.max(0, nextMonday.getTime() - mskMs);
  const days = Math.floor(diffMs / 86400000);
  const hours = Math.floor((diffMs % 86400000) / 3600000);
  return days > 0 ? `${days}д ${hours}ч` : `${hours}ч`;
}

function getPlayerLeague(lvl = playerProfile?.level || 1) {
  const list = typeof LEADERBOARD_LEAGUES !== "undefined" ? LEADERBOARD_LEAGUES : [];
  return list.find(l => lvl >= l.minLvl && lvl <= l.maxLvl) || list[0] || {
    id: "bronze", name: "Бронзовый стапель", icon: "🥉", minLvl: 1, maxLvl: 10
  };
}

function computeIndustrialIndex(data) {
  const w = typeof LEADERBOARD_WEIGHTS !== "undefined"
    ? LEADERBOARD_WEIGHTS
    : { level: 1000, built: 50, retrofitted: 80, otkClean: 40, contracts: 60 };
  return Math.max(0, Math.round(
    (data.level || 1) * w.level +
    (data.built || 0) * w.built +
    (data.retrofitted || 0) * w.retrofitted +
    (data.otkClean || 0) * w.otkClean +
    (data.contracts || 0) * w.contracts
  ));
}

function ensureWeeklyBaseline() {
  if (!playerProfile) return;
  const weekKey = getCurrentFiveYearWeekKey();
  if (!playerProfile.playerId) {
    playerProfile.playerId = `dir_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }
  const curNetProfit = (stats.totalRevenue || 0) + (stats.totalIncomeEarned || 0) - (stats.moneySpent || 0);
  if (playerProfile.weeklyKey !== weekKey || !playerProfile.weeklyBase) {
    playerProfile.weeklyKey = weekKey;
    playerProfile.weeklyBase = {
      level: Math.max(0, (playerProfile.level || 1) - 1),
      built: stats.totalBuilt || 0,
      retrofitted: stats.totalRetrofitted || 0,
      otkClean: stats.otkClean || 0,
      contracts: stats.contractsDone || 0,
      profit: Math.max(0, curNetProfit)
    };
  }
}

/* ================= 2. СБОР СТАТИСТИКИ ИГРОКА И ГЕНЕРАЦИЯ СОПЕРНИКОВ ЛИГИ ================= */
function getPlayerLeaderboardPayload() {
  ensureWeeklyBaseline();
  const lvl = playerProfile.level || 1;
  const built = stats.totalBuilt || 0;
  const retrofitted = stats.totalRetrofitted || 0;
  const otkClean = stats.otkClean || 0;
  const contracts = stats.contractsDone || 0;
  const profit = Math.max(0, (stats.totalRevenue || 0) + (stats.totalIncomeEarned || 0) - (stats.moneySpent || 0));

  const allTimeIndex = computeIndustrialIndex({ level: lvl, built, retrofitted, otkClean, contracts });
  const wb = playerProfile.weeklyBase || {};
  const wLvlDelta = Math.max(1, lvl - (wb.level || 0));
  const wBuilt = Math.max(0, built - (wb.built || 0));
  const wRetro = Math.max(0, retrofitted - (wb.retrofitted || 0));
  const wOtk = Math.max(0, otkClean - (wb.otkClean || 0));
  const wContracts = Math.max(0, contracts - (wb.contracts || 0));
  const wProfit = Math.max(0, profit - (wb.profit || 0));
  const weeklyIndex = computeIndustrialIndex({
    level: wLvlDelta, built: wBuilt, retrofitted: wRetro, otkClean: wOtk, contracts: wContracts
  });

  return {
    player_id: playerProfile.playerId,
    nickname: playerProfile.nickname || "Директор СВТЗ",
    avatar: playerProfile.avatar || "👨‍💼",
    level: lvl,
    league: getPlayerLeague(lvl).id,
    week_key: playerProfile.weeklyKey,
    all_time_index: allTimeIndex,
    weekly_index: weeklyIndex,
    total_built: built,
    weekly_built: wBuilt,
    net_profit: profit,
    weekly_profit: wProfit,
    isSelf: true
  };
}

function buildFallbackRivals(weekKey) {
  const presets = [
    { id: "bot_1",  nick: "Иваныч СВТЗ",       av: "👷‍♂️", lvl: 3,  built: 12,  profit: 11200 },
    { id: "bot_2",  nick: "Шеф-Механик",       av: "👩‍🔧", lvl: 5,  built: 24,  profit: 21500 },
    { id: "bot_3",  nick: "Тракторный Батя",   av: "👨‍💼", lvl: 7,  built: 38,  profit: 34800 },
    { id: "bot_4",  nick: "Слесарь Петрович",  av: "🧑‍🏭", lvl: 8,  built: 46,  profit: 42100 },
    { id: "bot_5",  nick: "Кувалда Севера",    av: "🦊", lvl: 10, built: 62,  profit: 58900 },
    { id: "bot_6",  nick: "Стальной Поршень",  av: "🎖️", lvl: 12, built: 84,  profit: 86400 },
    { id: "bot_7",  nick: "Бригадир Сибири",   av: "👷‍♂️", lvl: 15, built: 118, profit: 129000 },
    { id: "bot_8",  nick: "Северный Зубр",     av: "🦊", lvl: 18, built: 156, profit: 184000 },
    { id: "bot_9",  nick: "Мастер Чугуна",     av: "🧑‍🏭", lvl: 21, built: 204, profit: 256000 },
    { id: "bot_10", nick: "Главный Дизелист",  av: "👩‍🔧", lvl: 24, built: 260, profit: 342000 },
    { id: "bot_11", nick: "Хозяин Конвейера",  av: "👨‍💼", lvl: 28, built: 330, profit: 468000 },
    { id: "bot_12", nick: "Чугунный Барон",    av: "🎖️", lvl: 33, built: 425, profit: 640000 },
    { id: "bot_13", nick: "Генерал Сборочной", av: "🦊", lvl: 39, built: 540, profit: 890000 },
    { id: "bot_14", nick: "Титан Машстроя",    av: "🧑‍🏭", lvl: 46, built: 690, profit: 1240000 },
    { id: "bot_15", nick: "Легенда СВТЗ",      av: "🎖️", lvl: 55, built: 880, profit: 1750000 },
    { id: "bot_16", nick: "Нарком Трактора",   av: "👨‍💼", lvl: 68, built: 1210, profit: 2650000 },
    { id: "bot_17", nick: "Император Цеха",    av: "🦊", lvl: 84, built: 1690, profit: 4120000 }
  ];

  const seed = weekKey.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return presets.map((b, i) => {
    const jitter = ((seed + i * 17) % 9) - 4;
    const lvl = Math.max(1, Math.min(100, b.lvl + (b.lvl > 4 ? Math.floor(jitter / 2) : 0)));
    const built = Math.max(2, b.built + jitter * 2);
    const profit = Math.max(1500, b.profit + jitter * 1200);
    const allTimeIndex = computeIndustrialIndex({
      level: lvl, built, retrofitted: Math.floor(built * 0.35), otkClean: Math.floor(built * 0.65), contracts: Math.floor(built * 0.4)
    });
    const weeklyRatio = 0.22 + ((seed + i * 13) % 15) * 0.01;
    return {
      player_id: b.id, nickname: b.nick, avatar: b.av, level: lvl, league: getPlayerLeague(lvl).id, week_key: weekKey,
      all_time_index: allTimeIndex, weekly_index: Math.max(1200, Math.round(allTimeIndex * weeklyRatio)),
      total_built: built, weekly_built: Math.max(1, Math.round(built * weeklyRatio)),
      net_profit: profit, weekly_profit: Math.max(500, Math.round(profit * weeklyRatio)), isSelf: false
    };
  });
}


/* ================= 3. СИНХРОНИЗАЦИЯ С SUPABASE И СОРТИРОВКА ТАБЛИЦЫ ЛИДЕРОВ ================= */
function isSupabaseConfigured() {
  return Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) &&
    SUPABASE_CONFIG.url !== "https://supabase.co";
}

async function fetchLeaderboardWithTimeout(url, options = {}, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function syncLeaderboardScore(forceFetch = false) {
  if (!playerProfile || !playerProfile.profileCreated) return;
  const now = Date.now();
  if (!forceFetch && now - (leaderboardUiState.lastSyncAt || 0) < 30000) return;
  leaderboardUiState.lastSyncAt = now;

  const selfRow = getPlayerLeaderboardPayload();
  if (!isSupabaseConfigured()) {
    if (forceFetch && typeof renderProfileModal === "function") renderProfileModal();
    return;
  }

  try {
    leaderboardUiState.loading = true;
    const headers = {
      "Content-Type": "application/json",
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
      Prefer: "resolution=merge-duplicates"
    };

    const { isSelf, ...dbPayload } = selfRow;
    await fetchLeaderboardWithTimeout(`${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}?on_conflict=player_id`, {
      method: "POST",
      headers,
      body: JSON.stringify(dbPayload)
    });

    if (forceFetch) {
      const res = await fetchLeaderboardWithTimeout(
        `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}?select=*&order=all_time_index.desc&limit=100`,
        { headers }
      );
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) leaderboardUiState.remoteRows = rows;
      }
    }
  } catch (err) {
    console.warn("Таблица лидеров: переход на локальный режим", err);
  } finally {
    leaderboardUiState.loading = false;
    if (forceFetch && typeof renderProfileModal === "function") renderProfileModal();
  }
}

function getLeaderboardEntries() {
  const selfRow = getPlayerLeaderboardPayload();
  const weekKey = selfRow.week_key;
  const myLeague = getPlayerLeague(selfRow.level).id;

  let pool = [];
  if (Array.isArray(leaderboardUiState.remoteRows) && leaderboardUiState.remoteRows.length > 0) {
    pool = leaderboardUiState.remoteRows
      .filter(r => r.player_id !== selfRow.player_id)
      .map(r => ({
        ...r,
        weekly_index: r.week_key === weekKey ? (r.weekly_index || 0) : 0,
        weekly_built: r.week_key === weekKey ? (r.weekly_built || 0) : 0,
        weekly_profit: r.week_key === weekKey ? (r.weekly_profit || 0) : 0,
        isSelf: false
      }));
  } else {
    pool = buildFallbackRivals(weekKey);
  }

  pool.push(selfRow);

  if (leaderboardUiState.scope === "league") {
    pool = pool.filter(r => (r.league || getPlayerLeague(r.level).id) === myLeague);
  }

  const isWeekly = leaderboardUiState.season === "weekly";
  const metric = leaderboardUiState.metric;

  const getScoreValue = (row) => {
    if (metric === "level") return row.level || 1;
    if (metric === "built") return isWeekly ? (row.weekly_built || 0) : (row.total_built || 0);
    if (metric === "profit") return isWeekly ? (row.weekly_profit || 0) : (row.net_profit || 0);
    return isWeekly ? (row.weekly_index || 0) : (row.all_time_index || 0);
  };

  pool.sort((a, b) => getScoreValue(b) - getScoreValue(a) || (b.level || 1) - (a.level || 1));

  return pool.slice(0, 25).map((row, idx) => ({
    ...row,
    rank: idx + 1,
    displayValue: getScoreValue(row)
  }));
}

/* ================= 4. ПРОВЕРКА УНИКАЛЬНОСТИ ПОЗЫВНОГО В SUPABASE ================= */
async function checkNicknameAvailableInDb(cleanNick) {
  if (!isSupabaseConfigured()) return { ok: true };
  ensureWeeklyBaseline();
  try {
    const headers = {
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`
    };
    const encoded = encodeURIComponent(cleanNick);
    const myId = encodeURIComponent(playerProfile.playerId || "");
    const url = `${SUPABASE_CONFIG.url}/rest/v1/${SUPABASE_CONFIG.table}?select=player_id,nickname&nickname=ilike.${encoded}&player_id=neq.${myId}&limit=1`;
    const res = await fetchLeaderboardWithTimeout(url, { headers });
    if (!res.ok) return { ok: true };
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0) {
      return { ok: false, error: `⚠️ Этот ник уже занят! Придумайте другой позывной.` };
    }
    return { ok: true };
  } catch {
    return { ok: true };
  }
}
