/* ================= 1. МУЛЬТИПЛАТФОРМЕННЫЙ АДАПТЕР СВТЗ ================= */
const platformAdapter = {
  id: "web",
  sdkReady: false,
  platformUserId: null,
  ysdk: null,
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

function bindPlatformLifecycleHooks() {
  if (typeof document !== "undefined" && !document._svtzVisibilityBound) {
    document._svtzVisibilityBound = true;
    document.addEventListener("visibilitychange", () => {
      setPlatformAudioSuspended(document.hidden);
    });
  }
  if (platformAdapter.id === "yandex" && platformAdapter.ysdk?.on) {
    platformAdapter.ysdk.on("game_api_pause", () => { setPlatformAudioSuspended(true); setPlatformGameplayActive(false); });
    platformAdapter.ysdk.on("game_api_resume", () => { setPlatformAudioSuspended(false); });
  }
  if (platformAdapter.id === "vk" && typeof window.vkBridge?.subscribe === "function") {
    window.vkBridge.subscribe((e) => {
      const type = e?.detail?.type;
      if (type === "VKWebAppViewHide") { setPlatformAudioSuspended(true); setPlatformGameplayActive(false); }
      if (type === "VKWebAppViewRestore") { setPlatformAudioSuspended(false); }
    });
  }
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
      platformAdapter.ysdk.features?.LoadingAPI?.ready?.();
      const player = await platformAdapter.ysdk.getPlayer({ scopes: false }).catch(() => null);
      if (player && typeof player.getUniqueID === "function") {
        platformAdapter.platformUserId = `ya_${player.getUniqueID()}`;
      }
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
          onClose: () => {
            setPlatformAudioSuspended(false);
            if (!document.querySelector(".modal-backdrop:not([hidden])")) setPlatformGameplayActive(true);
            if (rewarded && typeof onSuccess === "function") onSuccess();
            if (typeof onFinally === "function") onFinally();
          },
          onError: () => {
            setPlatformAudioSuspended(false);
            if (!document.querySelector(".modal-backdrop:not([hidden])")) setPlatformGameplayActive(true);
            showMessage("⚠️ Не удалось загрузить рекламный ролик.");
            if (typeof onFinally === "function") onFinally();
          }
        }
      });
    };
  } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
    window.showPlatformRewardedAd = (_tag, onSuccess, onFinally) => {
      setPlatformAudioSuspended(true);
      setPlatformGameplayActive(false);
      window.vkBridge.send("VKWebAppShowNativeAds", { ad_format: "reward" })
        .then(res => {
          setPlatformAudioSuspended(false);
          if (!document.querySelector(".modal-backdrop:not([hidden])")) setPlatformGameplayActive(true);
          if (res?.result && typeof onSuccess === "function") onSuccess();
          if (typeof onFinally === "function") onFinally();
        })
        .catch(() => {
          setPlatformAudioSuspended(false);
          if (!document.querySelector(".modal-backdrop:not([hidden])")) setPlatformGameplayActive(true);
          showMessage("⚠️ Реклама временно недоступна.");
          if (typeof onFinally === "function") onFinally();
        });
    };
  } else if (platformAdapter.id === "android" && typeof window.AndroidBridge?.showRewardedAd === "function") {
    window.showPlatformRewardedAd = (tag, onSuccess, onFinally) => {
      window._onAndroidAdRewarded = () => {
        if (typeof onSuccess === "function") onSuccess();
        if (typeof onFinally === "function") onFinally();
      };
      window.AndroidBridge.showRewardedAd(tag || "reward");
    };
  }
  if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
    window.purchasePlatformIap = (packId, onSuccess) => {
      window.vkBridge.send("VKWebAppShowOrderBox", { type: "item", item: packId })
        .then(res => { if (res?.success && typeof onSuccess === "function") onSuccess(); })
        .catch(() => showMessage("⚠️ Оплата отменена или недоступна."));
    };
  } else if (platformAdapter.id === "android" && typeof window.AndroidBridge?.purchaseIap === "function") {
    window.purchasePlatformIap = (packId, onSuccess) => {
      window._onAndroidIapSuccess = (purchasedId) => {
        if (purchasedId === packId && typeof onSuccess === "function") onSuccess();
      };
      window.AndroidBridge.purchaseIap(packId);
    };
  }
}

async function saveToPlatformNativeCloud(serializedPayload) {
  try {
    if (platformAdapter.id === "yandex" && platformAdapter.ysdk) {
      const player = await platformAdapter.ysdk.getPlayer({ scopes: false });
      await player.setData({ svtz_save: serializedPayload, chtmz_save: serializedPayload }, true);
    } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
      const chunkSize = 3800;
      const totalChunks = Math.ceil(serializedPayload.length / chunkSize);
      await window.vkBridge.send("VKWebAppStorageSet", { key: "svtz_save_chunks", value: String(totalChunks) });
      for (let i = 0; i < totalChunks; i++) {
        await window.vkBridge.send("VKWebAppStorageSet", {
          key: `svtz_save_${i}`,
          value: serializedPayload.slice(i * chunkSize, (i + 1) * chunkSize)
        });
      }
    }
  } catch { /* Игнорируем ограничения нативного хранилища */ }
}

async function loadFromPlatformNativeCloud() {
  try {
    if (platformAdapter.id === "yandex" && platformAdapter.ysdk) {
      const player = await platformAdapter.ysdk.getPlayer({ scopes: false });
      const data = await player.getData(["svtz_save", "chtmz_save"]);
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
  } catch { /* Игнорируем ошибку чтения нативного облака */ }
  return null;
}

