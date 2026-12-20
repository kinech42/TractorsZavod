/* ================= 1. МУЛЬТИПЛАТФОРМЕННЫЙ АДАПТЕР СВТЗ ================= */
const platformAdapter = {
  id: "web",
  sdkReady: false,
  platformUserId: null,
  ysdk: null,
  player: null,
  payments: null,
  isEmbeddedPlatform: false,
  gameplayActive: false
};

function detectGamePlatform() {
  if (typeof window.YaGames !== "undefined" || window.location.hostname.includes("yandex")) return "yandex";
  if (typeof window.vkBridge !== "undefined" || window.location.search.includes("vk_app_id")) return "vk";
  if (typeof window.Capacitor !== "undefined" || typeof window.cordova !== "undefined" || typeof window.AndroidBridge !== "undefined") return "android";
  if (typeof window.greenworks !== "undefined" || navigator.userAgent.includes("Electron")) return "steam";
  return "web";
}

function getPlatformDisplayName(id = platformAdapter.id) {
  const names = {
    web: "Браузер (Web)",
    yandex: "Яндекс Игры",
    vk: "VK Игры / VK Play",
    android: "Android (RuStore / Google Play)",
    steam: "Steam / ПК-клиент"
  };
  return names[id] || "Браузер (Web)";
}

function setPlatformAudioSuspended(suspended) {
  if (typeof audioCtx !== "undefined" && audioCtx) {
    if (suspended && audioCtx.state === "running") audioCtx.suspend().catch(() => {});
    else if (!suspended && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
  }
}

function setPlatformGameplayActive(active) {
  const next = Boolean(active);
  if (platformAdapter.gameplayActive === next) return;
  platformAdapter.gameplayActive = next;
  try {
    const api = platformAdapter.ysdk?.features?.GameplayAPI;
    if (api) {
      if (next && typeof api.start === "function") api.start();
      else if (!next && typeof api.stop === "function") api.stop();
    }
  } catch {}
}

function applyYandexEnvironmentLang(ysdk) {
  try {
    const envLang = ysdk?.environment?.i18n?.lang;
    const hasSavedLang = localStorage.getItem("svtz_game_lang_v1") || localStorage.getItem("chtmz_game_lang_v1");
    if (envLang && !hasSavedLang && typeof setGameLanguage === "function") {
      setGameLanguage(envLang);
    }
  } catch {}
}

function bindPlatformLifecycleHooks() {
  if (typeof document !== "undefined" && !document._svtzVisibilityBound) {
    document._svtzVisibilityBound = true;
    document.addEventListener("visibilitychange", () => {
      setPlatformAudioSuspended(document.hidden);
      if (document.hidden) {
        setPlatformGameplayActive(false);
        flushPlatformNativeCloud();
      }
    });
  }
  if (platformAdapter.id === "yandex" && platformAdapter.ysdk?.on) {
    platformAdapter.ysdk.on("game_api_pause", () => { setPlatformAudioSuspended(true); setPlatformGameplayActive(false); });
    platformAdapter.ysdk.on("game_api_resume", () => { setPlatformAudioSuspended(false); });
  }
  if (platformAdapter.id === "vk" && typeof window.vkBridge?.subscribe === "function") {
    window.vkBridge.subscribe((e) => {
      const type = e?.detail?.type;
      if (type === "VKWebAppViewHide") { setPlatformAudioSuspended(true); setPlatformGameplayActive(false); flushPlatformNativeCloud(); }
      if (type === "VKWebAppViewRestore") { setPlatformAudioSuspended(false); }
    });
  }
}

async function initYandexPayments(ysdk) {
  if (!ysdk || typeof ysdk.getPayments !== "function") return;
  try {
    platformAdapter.payments = await ysdk.getPayments({ signed: true });
    const unconsumed = await platformAdapter.payments.getPurchases().catch(() => []);
    for (const p of unconsumed || []) {
      if (p?.productID && typeof window.grantPlatformIapReward === "function") {
        window.grantPlatformIapReward(p.productID);
        await platformAdapter.payments.consumePurchase(p.purchaseToken).catch(() => {});
      }
    }
  } catch {}
}

async function initPlatformAdapter() {
  platformAdapter.id = detectGamePlatform();
  platformAdapter.isEmbeddedPlatform = platformAdapter.id === "yandex" || platformAdapter.id === "vk";
  bindPlatformLifecycleHooks();
  try {
    if (platformAdapter.id === "yandex" && typeof window.YaGames?.init === "function") {
      platformAdapter.ysdk = await window.YaGames.init();
      platformAdapter.sdkReady = true;
      bindPlatformLifecycleHooks();
      applyYandexEnvironmentLang(platformAdapter.ysdk);
      platformAdapter.ysdk.features?.LoadingAPI?.ready?.();
      platformAdapter.player = await platformAdapter.ysdk.getPlayer({ scopes: false }).catch(() => null);
      if (platformAdapter.player && typeof platformAdapter.player.getUniqueID === "function") {
        platformAdapter.platformUserId = `ya_${platformAdapter.player.getUniqueID()}`;
      }
      await initYandexPayments(platformAdapter.ysdk);
    } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
      await window.vkBridge.send("VKWebAppInit");
      platformAdapter.sdkReady = true;
      const user = await window.vkBridge.send("VKWebAppGetUserInfo").catch(() => null);
      if (user?.id) platformAdapter.platformUserId = `vk_${user.id}`;
    } else if (platformAdapter.id === "android" || platformAdapter.id === "steam") {
      platformAdapter.sdkReady = true;
    }
  } catch (err) {
    console.warn("Платформенный SDK переведён в автономный режим:", err);
  }
  return platformAdapter;
}
/* ================= 2. ХУКИ РЕКЛАМЫ, ПЛАТЕЖЕЙ И ПЛАТФОРМЕННОГО ОБЛАКА ================= */
function resumeGameplayAfterOverlay() {
  setPlatformAudioSuspended(false);
  if (!document.hidden && !document.querySelector(".modal-backdrop:not([hidden])")) setPlatformGameplayActive(true);
}

function setupPlatformBridges() {
  if (platformAdapter.id === "yandex" && platformAdapter.ysdk?.adv?.showRewardedVideo) {
    window.showPlatformRewardedAd = (_tag, onSuccess, onFinally) => {
      let rewarded = false;
      setPlatformAudioSuspended(true);
      setPlatformGameplayActive(false);
      platformAdapter.ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => setPlatformAudioSuspended(true),
          onRewarded: () => { rewarded = true; },
          onClose: () => { resumeGameplayAfterOverlay(); if (rewarded) onSuccess?.(); onFinally?.(); },
          onError: () => { resumeGameplayAfterOverlay(); showMessage("⚠️ Не удалось загрузить рекламный ролик."); onFinally?.(); }
        }
      });
    };
  } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
    window.showPlatformRewardedAd = (_tag, onSuccess, onFinally) => {
      setPlatformAudioSuspended(true);
      setPlatformGameplayActive(false);
      window.vkBridge.send("VKWebAppShowNativeAds", { ad_format: "reward" })
        .then(res => { resumeGameplayAfterOverlay(); if (res?.result) onSuccess?.(); onFinally?.(); })
        .catch(() => { resumeGameplayAfterOverlay(); showMessage("⚠️ Реклама временно недоступна."); onFinally?.(); });
    };
  } else if (platformAdapter.id === "android" && typeof window.AndroidBridge?.showRewardedAd === "function") {
    window.showPlatformRewardedAd = (tag, onSuccess, onFinally) => {
      window._onAndroidAdRewarded = () => { onSuccess?.(); onFinally?.(); };
      window.AndroidBridge.showRewardedAd(tag || "reward");
    };
  }

  if (platformAdapter.id === "yandex" && platformAdapter.payments) {
    window.purchasePlatformIap = (packId, onSuccess) => {
      platformAdapter.payments.purchase({ id: packId }).then(purchase => {
        onSuccess?.();
        if (purchase?.purchaseToken) platformAdapter.payments.consumePurchase(purchase.purchaseToken).catch(() => {});
      }).catch(() => showMessage("⚠️ Оплата отменена или недоступна."));
    };
  } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
    window.purchasePlatformIap = (packId, onSuccess) => {
      window.vkBridge.send("VKWebAppShowOrderBox", { type: "item", item: packId })
        .then(res => { if (res?.success) onSuccess?.(); })
        .catch(() => showMessage("⚠️ Оплата отменена или недоступна."));
    };
  } else if (platformAdapter.id === "android" && typeof window.AndroidBridge?.purchaseIap === "function") {
    window.purchasePlatformIap = (packId, onSuccess) => {
      window._onAndroidIapSuccess = (purchasedId) => { if (purchasedId === packId) onSuccess?.(); };
      window.AndroidBridge.purchaseIap(packId);
    };
  }
}

let _nativeCloudTimer = null;
let _nativeCloudLastSentAt = 0;
let _nativeCloudPendingPayload = null;
const NATIVE_CLOUD_MIN_INTERVAL_MS = 15000;

async function flushPlatformNativeCloud() {
  if (_nativeCloudTimer) {
    clearTimeout(_nativeCloudTimer);
    _nativeCloudTimer = null;
  }
  const serializedPayload = _nativeCloudPendingPayload;
  if (!serializedPayload) return;
  _nativeCloudPendingPayload = null;
  _nativeCloudLastSentAt = Date.now();
  try {
    if (platformAdapter.id === "yandex" && platformAdapter.ysdk) {
      if (!platformAdapter.player) {
        platformAdapter.player = await platformAdapter.ysdk.getPlayer({ scopes: false });
      }
      await platformAdapter.player.setData({ svtz_save: serializedPayload }, false);
    } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
      const chunkSize = 3800;
      const totalChunks = Math.ceil(serializedPayload.length / chunkSize);
      await window.vkBridge.send("VKWebAppStorageSet", { key: "svtz_save_chunks", value: String(totalChunks) });
      for (let i = 0; i < totalChunks; i++) {
        await window.vkBridge.send("VKWebAppStorageSet", { key: `svtz_save_${i}`, value: serializedPayload.slice(i * chunkSize, (i + 1) * chunkSize) });
      }
    }
  } catch {}
}

function saveToPlatformNativeCloud(serializedPayload, force = false) {
  if (!serializedPayload) return;
  _nativeCloudPendingPayload = serializedPayload;
  const elapsed = Date.now() - _nativeCloudLastSentAt;
  if (force || elapsed >= NATIVE_CLOUD_MIN_INTERVAL_MS) {
    flushPlatformNativeCloud();
  } else if (!_nativeCloudTimer) {
    _nativeCloudTimer = setTimeout(flushPlatformNativeCloud, NATIVE_CLOUD_MIN_INTERVAL_MS - elapsed);
  }
}

async function loadFromPlatformNativeCloud() {
  try {
    if (platformAdapter.id === "yandex" && platformAdapter.ysdk) {
      if (!platformAdapter.player) {
        platformAdapter.player = await platformAdapter.ysdk.getPlayer({ scopes: false });
      }
      const data = await platformAdapter.player.getData(["svtz_save", "chtmz_save"]);
      return data?.svtz_save || data?.chtmz_save || null;
    } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
      const meta = await window.vkBridge.send("VKWebAppStorageGet", { keys: ["svtz_save_chunks", "svtz_save"] });
      const map = Object.fromEntries((meta?.keys || []).map(k => [k.key, k.value]));
      const count = Number(map.svtz_save_chunks || 0);
      if (count > 0 && count <= 20) {
        const keys = Array.from({ length: count }, (_, i) => `svtz_save_${i}`);
        const res = await window.vkBridge.send("VKWebAppStorageGet", { keys });
        const partMap = Object.fromEntries((res?.keys || []).map(k => [k.key, k.value || ""]));
        return keys.map(k => partMap[k]).join("") || null;
      }
      return map.svtz_save || null;
    }
  } catch {}
  return null;
}
