/* ================= 1. СОСТОЯНИЕ ОБЛАЧНОЙ СЕССИИ И ВАЛИДАЦИЯ ДАННЫХ ================= */
const CLOUD_AUTH_STORAGE_KEY = "chtmz_supabase_auth_v1";
const CLOUD_TABLE_NAME = "chtmz_cloud_saves";

const cloudSaveState = {
  accessToken: null,
  refreshToken: null,
  userId: null,
  email: null,
  pendingEmail: "",
  step: "email", // "email" | "code" | "loggedIn"
  busy: false,
  lastSyncWallClock: 0,
  lastError: "",
  conflictData: null
};

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isCloudBackendReady() {
  return typeof SUPABASE_CONFIG !== "undefined" &&
    Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) &&
    SUPABASE_CONFIG.url !== "https://supabase.co";
}

function loadCloudSessionFromStorage() {
  try {
    const raw = localStorage.getItem(CLOUD_AUTH_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.accessToken && parsed.userId) {
      cloudSaveState.accessToken = parsed.accessToken;
      cloudSaveState.refreshToken = parsed.refreshToken || null;
      cloudSaveState.userId = parsed.userId;
      cloudSaveState.email = parsed.email || "";
      cloudSaveState.step = "loggedIn";
    }
  } catch { /* Игнорируем повреждённую сессию */ }
}

function persistCloudSession() {
  try {
    if (!cloudSaveState.accessToken || !cloudSaveState.userId) {
      localStorage.removeItem(CLOUD_AUTH_STORAGE_KEY);
      return;
    }
    localStorage.setItem(CLOUD_AUTH_STORAGE_KEY, JSON.stringify({
      accessToken: cloudSaveState.accessToken,
      refreshToken: cloudSaveState.refreshToken,
      userId: cloudSaveState.userId,
      email: cloudSaveState.email
    }));
  } catch { /* Игнорируем ошибку localStorage */ }
}

function sanitizeIncomingSavePayload(data) {
  if (!data || typeof data !== "object") return null;
  const clean = { ...data };
  clean.money = Math.max(0, Math.min(999999999, Number.isFinite(clean.money) ? clean.money : 1150));
  clean.chervontsy = Math.max(0, Math.min(999999, Number.isFinite(clean.chervontsy) ? clean.chervontsy : 10));
  if (clean.playerProfile && typeof clean.playerProfile === "object") {
    const lvl = Math.max(1, Math.min(100, Math.floor(Number(clean.playerProfile.level) || 1)));
    clean.playerProfile = { ...clean.playerProfile, level: lvl };
  }
  return clean;
}
function getCloudRedirectUrl() {
  if (typeof window === "undefined" || !window.location) return "";
  return `${window.location.origin}${window.location.pathname}`;
}

async function handleCloudMagicLinkCallback() {
  if (!isCloudBackendReady() || typeof window === "undefined" || !window.location?.hash) return false;
  const hash = window.location.hash.replace(/^#/, "");
  const params = new URLSearchParams(hash);

  if (params.get("error")) {
    const desc = params.get("error_description") || "Ссылка для входа устарела или уже использована.";
    cloudSaveState.lastError = `⚠️ ${decodeURIComponent(desc.replace(/\+/g, " "))}`;
    window.history.replaceState(null, "", getCloudRedirectUrl());
    if (typeof renderCloudSettingsSection === "function") renderCloudSettingsSection();
    return false;
  }

  if (!hash.includes("access_token=")) return false;
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  if (!accessToken) return false;

  try {
    const res = await fetchWithTimeout(`${SUPABASE_CONFIG.url}/auth/v1/user`, {
      headers: { apikey: SUPABASE_CONFIG.anonKey, Authorization: `Bearer ${accessToken}` }
    });
    const user = await res.json().catch(() => ({}));
    if (!res.ok || !user.id) return false;

    cloudSaveState.accessToken = accessToken;
    cloudSaveState.refreshToken = refreshToken || null;
    cloudSaveState.userId = user.id;
    cloudSaveState.email = user.email || "";
    cloudSaveState.step = "loggedIn";
    cloudSaveState.lastError = "";
    persistCloudSession();
    window.history.replaceState(null, "", getCloudRedirectUrl());
    await checkAndSyncCloudOnLogin();
    if (typeof renderCloudSettingsSection === "function") renderCloudSettingsSection();
    if (typeof showMessage === "function") {
      showMessage("☁️ Вход по ссылке выполнен! Облачная синхронизация активна.");
    }
    return true;
  } catch {
    return false;
  }
}

async function sendEmailOtpCode(rawEmail) {
  if (!isCloudBackendReady()) {
    cloudSaveState.lastError = "⚠️ Облачный сервер не настроен.";
    return false;
  }
  const email = (rawEmail || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    cloudSaveState.lastError = "⚠️ Укажите корректный адрес Email.";
    return false;
  }
  cloudSaveState.busy = true;
  cloudSaveState.lastError = "";
  try {
    const redirectTo = encodeURIComponent(getCloudRedirectUrl());
    const res = await fetchWithTimeout(`${SUPABASE_CONFIG.url}/auth/v1/otp?redirect_to=${redirectTo}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_CONFIG.anonKey },
      body: JSON.stringify({ email, create_user: true })
    });
    if (!res.ok) {
      const errObj = await res.json().catch(() => ({}));
      throw new Error(errObj.msg || errObj.error_description || "Не удалось отправить письмо");
    }
    cloudSaveState.pendingEmail = email;
    cloudSaveState.step = "code";
    return true;
  } catch (err) {
    cloudSaveState.lastError = `⚠️ ${err.name === "AbortError" ? "Превышено время ожидания сервера" : (err.message || "Ошибка отправки письма")}`;
    return false;
  } finally {
    cloudSaveState.busy = false;
  }
}

/* ================= 2. ПОДТВЕРЖДЕНИЕ КОДА, ССЫЛКИ ИЛИ КЛЮЧА ПЕРЕНОСА ИЗ SAFARI ================= */
function exportCloudTransferKey() {
  if (!cloudSaveState.accessToken || !cloudSaveState.userId) return "";
  const payload = JSON.stringify({
    accessToken: cloudSaveState.accessToken,
    refreshToken: cloudSaveState.refreshToken || null,
    userId: cloudSaveState.userId,
    email: cloudSaveState.email || ""
  });
  return `SVTZ_KEY:${btoa(unescape(encodeURIComponent(payload)))}`;
}

function parseTransferKeyPayload(trimmed) {
  if (trimmed.length > 4096) return null;
  if (trimmed.startsWith("SVTZ_KEY:")) return trimmed.slice("SVTZ_KEY:".length).trim();
  if (trimmed.startsWith("CHTMZ_KEY:")) return trimmed.slice("CHTMZ_KEY:".length).trim();
  return null;
}

async function verifyEmailOtpCode(rawInput) {
  if (!isCloudBackendReady()) {
    cloudSaveState.lastError = "⚠️ Облачный сервер не настроен.";
    return false;
  }
  const trimmed = (rawInput || "").trim();
  if (!trimmed || trimmed.length > 4096) {
    cloudSaveState.lastError = "⚠️ Введите корректный код, ссылку или ключ переноса.";
    return false;
  }

  const keyB64 = parseTransferKeyPayload(trimmed);
  if (keyB64 !== null || trimmed.includes("access_token=")) {
    cloudSaveState.busy = true;
    cloudSaveState.lastError = "";
    try {
      let accessToken = "";
      let refreshToken = null;
      if (keyB64 !== null) {
        const jsonStr = decodeURIComponent(escape(atob(keyB64)));
        const parsed = JSON.parse(jsonStr);
        accessToken = parsed.accessToken || "";
        refreshToken = parsed.refreshToken || null;
      } else {
        const hashPart = trimmed.includes("#") ? trimmed.split("#")[1] : trimmed;
        const params = new URLSearchParams(hashPart);
        accessToken = params.get("access_token") || "";
        refreshToken = params.get("refresh_token") || null;
      }

      if (!accessToken) throw new Error("Ключ переноса повреждён.");
      const res = await fetchWithTimeout(`${SUPABASE_CONFIG.url}/auth/v1/user`, {
        headers: { apikey: SUPABASE_CONFIG.anonKey, Authorization: `Bearer ${accessToken}` }
      });
      const user = await res.json().catch(() => ({}));
      if (!res.ok || !user.id) throw new Error("Ключ устарел. Скопируйте свежий ключ из Safari.");

      cloudSaveState.accessToken = accessToken;
      cloudSaveState.refreshToken = refreshToken;
      cloudSaveState.userId = user.id;
      cloudSaveState.email = user.email || cloudSaveState.pendingEmail || "";
      cloudSaveState.step = "loggedIn";
      persistCloudSession();
      await checkAndSyncCloudOnLogin();
      return true;
    } catch (err) {
      cloudSaveState.lastError = `⚠️ ${err.name === "AbortError" ? "Превышено время ожидания" : (err.message || "Ошибка переноса сессии")}`;
      return false;
    } finally {
      cloudSaveState.busy = false;
    }
  }
  let verifyPayload = { email: cloudSaveState.pendingEmail, token: trimmed.replace(/\s+/g, ""), type: "email" };
  if (/^https?:\/\//i.test(trimmed) || trimmed.includes("token") || trimmed.includes("%")) {
    let decoded = trimmed;
    try { decoded = decodeURIComponent(decoded); } catch { /* ignore */ }
    try { decoded = decodeURIComponent(decoded); } catch { /* ignore */ }
    const hashTokenMatch = decoded.match(/[?&#]token_hash=([^&#\s]+)/i);
    const tokenMatch = decoded.match(/[?&#]token=([^&#\s]+)/i);
    const typeMatch = decoded.match(/[?&#]type=([^&#\s]+)/i);
    const extractedType = typeMatch ? typeMatch[1] : "magiclink";
    if (hashTokenMatch?.[1]) verifyPayload = { token_hash: hashTokenMatch[1], type: extractedType };
    else if (tokenMatch?.[1]) verifyPayload = { email: cloudSaveState.pendingEmail, token: tokenMatch[1], type: extractedType };
    else {
      cloudSaveState.lastError = "⚠️ Почта скрыла токен в ссылке. Откройте ссылку в Safari, затем в настройках нажмите «📋 Ключ для ярлыка» и вставьте сюда.";
      return false;
    }
  } else if (verifyPayload.token.length < 6) {
    cloudSaveState.lastError = "⚠️ Введите 6-значный код или ключ переноса из Safari.";
    return false;
  }

  cloudSaveState.busy = true;
  cloudSaveState.lastError = "";
  try {
    const res = await fetchWithTimeout(`${SUPABASE_CONFIG.url}/auth/v1/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_CONFIG.anonKey },
      body: JSON.stringify(verifyPayload)
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.access_token || !body.user?.id) throw new Error(body.msg || body.error_description || "Неверный код или устаревшая ссылка.");
    cloudSaveState.accessToken = body.access_token;
    cloudSaveState.refreshToken = body.refresh_token || null;
    cloudSaveState.userId = body.user.id;
    cloudSaveState.email = body.user.email || cloudSaveState.pendingEmail;
    cloudSaveState.step = "loggedIn";
    persistCloudSession();
    await checkAndSyncCloudOnLogin();
    return true;
  } catch (err) {
    cloudSaveState.lastError = `⚠️ ${err.name === "AbortError" ? "Превышено время ожидания" : (err.message || "Ошибка подтверждения входа")}`;
    return false;
  } finally {
    cloudSaveState.busy = false;
  }
}

function logoutCloudAccount() {
  cloudSaveState.accessToken = null;
  cloudSaveState.refreshToken = null;
  cloudSaveState.userId = null;
  cloudSaveState.email = null;
  cloudSaveState.pendingEmail = "";
  cloudSaveState.step = "email";
  cloudSaveState.lastError = "";
  cloudSaveState.conflictData = null;
  persistCloudSession();
}

async function fetchCloudSaveRecord() {
  if (!isCloudBackendReady() || !cloudSaveState.accessToken || !cloudSaveState.userId) return null;
  const headers = {
    apikey: SUPABASE_CONFIG.anonKey,
    Authorization: `Bearer ${cloudSaveState.accessToken}`
  };
  const uid = encodeURIComponent(cloudSaveState.userId);
  const res = await fetchWithTimeout(`${SUPABASE_CONFIG.url}/rest/v1/${CLOUD_TABLE_NAME}?select=*&user_id=eq.${uid}&limit=1`, { headers });
  if (res.status === 401) {
    logoutCloudAccount();
    return null;
  }
  if (!res.ok) return null;
  const rows = await res.json().catch(() => []);
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

/* ================= 3. ОТПРАВКА В ОБЛАКО И РАЗРЕШЕНИЕ КОНФЛИКТОВ ================= */
async function pushSaveToCloud(forceManual = false) {
  if (!isCloudBackendReady() || !cloudSaveState.accessToken || !cloudSaveState.userId || !isGameStateReady) return false;
  const now = Date.now();
  if (!forceManual && now - cloudSaveState.lastSyncWallClock < 25000) return false;

  const snapshot = typeof buildSavePayload === "function" ? buildSavePayload() : null;
  if (!snapshot) return false;

  try {
    cloudSaveState.busy = true;
    const headers = {
      "Content-Type": "application/json",
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${cloudSaveState.accessToken}`,
      Prefer: "resolution=merge-duplicates"
    };
    const body = {
      user_id: cloudSaveState.userId,
      email: cloudSaveState.email || "",
      player_nick: playerProfile?.nickname || "Директор СВТЗ",
      player_level: playerProfile?.level || 1,
      save_data: snapshot,
      updated_at: new Date().toISOString()
    };
    const res = await fetchWithTimeout(`${SUPABASE_CONFIG.url}/rest/v1/${CLOUD_TABLE_NAME}?on_conflict=user_id`, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });
    if (res.status === 401) {
      logoutCloudAccount();
      return false;
    }
    if (!res.ok) throw new Error("Сервер отклонил сохранение");
    cloudSaveState.lastSyncWallClock = now;
    cloudSaveState.lastError = "";
    return true;
  } catch (err) {
    cloudSaveState.lastError = `⚠️ ${err.name === "AbortError" ? "Превышено время ожидания" : (err.message || "Ошибка облачной синхронизации")}`;
    return false;
  } finally {
    cloudSaveState.busy = false;
  }
}

async function checkAndSyncCloudOnLogin() {
  const remote = await fetchCloudSaveRecord();
  if (!remote || !remote.save_data) {
    await pushSaveToCloud(true);
    return;
  }
  const cleanRemote = sanitizeIncomingSavePayload(remote.save_data);
  if (!cleanRemote) return;

  const localLvl = playerProfile?.level || 1;
  const remoteLvl = cleanRemote.playerProfile?.level || 1;
  const localBuilt = stats?.totalBuilt || 0;
  const remoteBuilt = cleanRemote.stats?.totalBuilt || 0;
  const isDifferent = localLvl !== remoteLvl || localBuilt !== remoteBuilt;

  if (isDifferent && (localLvl > 1 || localBuilt > 0)) {
    cloudSaveState.conflictData = {
      remoteRecord: remote,
      cleanSave: cleanRemote
    };
    if (typeof renderCloudSettingsSection === "function") renderCloudSettingsSection();
    return;
  }
  if (remoteLvl > localLvl || remoteBuilt > localBuilt) {
    applyCloudSaveChoice("cloud", cleanRemote);
  } else {
    await pushSaveToCloud(true);
  }
}

function applyCloudSaveChoice(choice, explicitSave = null) {
  const targetSave = explicitSave || cloudSaveState.conflictData?.cleanSave;
  cloudSaveState.conflictData = null;

  if (choice === "cloud" && targetSave && typeof applySavePayload === "function") {
    applySavePayload(targetSave);
    saveGame();
    render();
    showMessage("☁️ Прогресс успешно загружен из облака!");
  } else {
    pushSaveToCloud(true).then(ok => {
      if (ok) showMessage("☁️ Текущий локальный прогресс сохранён в облако!");
      if (typeof renderCloudSettingsSection === "function") renderCloudSettingsSection();
    });
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("load", () => {
    setTimeout(() => { handleCloudMagicLinkCallback(); }, 350);
  });
}
