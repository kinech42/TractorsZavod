/* ================= 1. МУЛЬТИПЛАТФОРМЕННЫЙ АДАПТЕР СВТЗ ================= */
const platformAdapter = {
  id: "web",
  sdkReady: false,
  platformUserId: null,
  ysdk: null,
  isEmbeddedPlatform: false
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

function bindPlatformLifecycleHooks() {
  if (typeof document !== "undefined" && !document._svtzVisibilityBound) {
    document._svtzVisibilityBound = true;
    document.addEventListener("visibilitychange", () => {
      setPlatformAudioSuspended(document.hidden);
    });
  }
  if (platformAdapter.id === "yandex" && platformAdapter.ysdk?.on) {
    platformAdapter.ysdk.on("game_api_pause", () => setPlatformAudioSuspended(true));
    platformAdapter.ysdk.on("game_api_resume", () => setPlatformAudioSuspended(false));
  }
  if (platformAdapter.id === "vk" && typeof window.vkBridge?.subscribe === "function") {
    window.vkBridge.subscribe((e) => {
      const type = e?.detail?.type;
      if (type === "VKWebAppViewHide") setPlatformAudioSuspended(true);
      if (type === "VKWebAppViewRestore") setPlatformAudioSuspended(false);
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
    window.showPlatformRewardedAd = (_tag, onSuccess) => {
      let rewarded = false;
      setPlatformAudioSuspended(true);
      platformAdapter.ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => setPlatformAudioSuspended(true),
          onRewarded: () => { rewarded = true; },
          onClose: () => {
            setPlatformAudioSuspended(false);
            if (rewarded && typeof onSuccess === "function") onSuccess();
          },
          onError: () => {
            setPlatformAudioSuspended(false);
            showMessage("⚠️ Не удалось загрузить рекламный ролик.");
          }
        }
      });
    };
  } else if (platformAdapter.id === "vk" && typeof window.vkBridge?.send === "function") {
    window.showPlatformRewardedAd = (_tag, onSuccess) => {
      setPlatformAudioSuspended(true);
      window.vkBridge.send("VKWebAppShowNativeAds", { ad_format: "reward" })
        .then(res => {
          setPlatformAudioSuspended(false);
          if (res?.result && typeof onSuccess === "function") onSuccess();
        })
        .catch(() => {
          setPlatformAudioSuspended(false);
          showMessage("⚠️ Реклама временно недоступна.");
        });
    };
  } else if (platformAdapter.id === "android" && typeof window.AndroidBridge?.showRewardedAd === "function") {
    window.showPlatformRewardedAd = (tag, onSuccess) => {
      window._onAndroidAdRewarded = () => { if (typeof onSuccess === "function") onSuccess(); };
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
      await window.vkBridge.send("VKWebAppStorageSet", { key: "svtz_save", value: serializedPayload.slice(0, 4000) });
    }
  } catch { /* Игнорируем ограничения нативного хранилища */ }
}

