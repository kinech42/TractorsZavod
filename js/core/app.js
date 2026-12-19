/* ================= 1. ГЛАВНЫЙ ИГРОВОЙ ЦИКЛ (TICK) ================= */
let lastSaveAt = 0;
let lastFrameAt = performance.now();

function tick(now) {
  requestAnimationFrame(tick);

  try {
    const dtSec = Math.min(0.1, Math.max(0, (now - lastFrameAt) / 1000));
    lastFrameAt = now;
    let needsRender = false;

    if (typeof updateCamera === "function") updateCamera(dtSec);
    if (typeof updateLogistics === "function" && updateLogistics(dtSec, now)) needsRender = true;
    if (typeof updateAutomation === "function" && updateAutomation(dtSec, now)) needsRender = true;
    if (typeof updateContracts === "function" && updateContracts(now)) needsRender = true;
    if (typeof updateRetrofitShop === "function" && updateRetrofitShop(now)) needsRender = true;
    if (typeof updateIncome === "function" && updateIncome(dtSec, now)) needsRender = true;
    if (typeof updateFactoryEvents === "function" && updateFactoryEvents(now)) needsRender = true;
    if (typeof updateDailyQuestsProgress === "function" && updateDailyQuestsProgress()) needsRender = true;

    // Обработка всех открытых сборочных линий завода
    for (const line of Object.values(lines)) {
      if (!line.unlocked) continue;
      const lineId = line.id;
      const isActive = lineId === activeWorkshopId;

      for (const trolley of line.trolleys) {
        if (trolley.state === "delivering" && now >= trolley.endsAt) {
          trolley.state = "ready"; trolley.startedAt = 0; trolley.endsAt = 0;
          if (isActive) { showMessage(`Тележка #${trolley.id + 1} доставлена на второй пост.`); needsRender = true; }
        }
        if (trolley.state === "returning" && now >= trolley.endsAt) {
          trolley.state = "depot"; trolley.startedAt = 0; trolley.endsAt = 0;
          if ((line.equipment.trolleyLevel || 1) < 4) {
            const w5 = line.workers[4];
            const shoesFactor = w5 ? (SHOES_CONFIG[w5.shoes]?.walkFactor || 1) : 1;
            const walkBackDur = Math.round((TROLLEY_WORKER_RETURN_DURATION || 6500) * shoesFactor);
            line.returningWorker = { startedAt: now, endsAt: now + walkBackDur };
          }
          if (isActive) { showMessage(`Тележка #${trolley.id + 1} вернулась в отстойник.`); needsRender = true; }
        }
      }

      if (line.post0.state === "working" && now >= line.post0.endsAt) {
        line.post0 = makePost0();
        line.cabinsReady += 1;
        addWorkerExperience(0, lineId);
        if (isActive) { showMessage(`Кабина готова (${line.cabinsReady}/${MAX_READY_CABINS}).`); needsRender = true; }
      }

      for (let idx = line.activeTractors.length - 1; idx >= 0; idx--) {
        const tr = line.activeTractors[idx];
        const model = TRACTOR_MODELS[tr.modelId] || TRACTOR_MODELS["chlmz-310"];

        if (tr.stage === "departing") {
          if (typeof updateFinalInspection === "function") {
            const inspectionUpdate = updateFinalInspection(tr, now, lineId);
            if (inspectionUpdate.changed && isActive) needsRender = true;
            if (inspectionUpdate.holding) continue;
          }

          const elapsed = Math.max(0, now - tr.startedAt);
          if (elapsed >= FINAL_DRIVE_DOWN && !tr.trolleyReturnStarted) {
            tr.trolleyReturnStarted = true;
            const trolley = line.trolleys[tr.trolleyId];
            if (trolley && trolley.state === "inUse") { trolley.state = "freeAtEnd"; if (isActive) needsRender = true; }
          }

                    const actualPaintDur = typeof getModelPaintDuration === "function"
            ? getModelPaintDuration(tr.modelId)
            : (model.paintDuration || FINAL_PAINT);
          const paintDoneAt = FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP +
            FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE + actualPaintDur;


          if (!tr.isPainted && elapsed >= paintDoneAt) {
            tr.isPainted = true;
            if (isActive) { showMessage(`🎨 ${model.name} #${tr.id} окрашен в фирменную эмаль!`); needsRender = true; }
          }
          if (now >= tr.endsAt) {
            const whCap = getWarehouseCapacity();
            if (warehouseTractors.length >= whCap) {
              if (!tr.warehouseFullNotified && isActive) {
                tr.warehouseFullNotified = true;
                showMessage("⚠️ Склад техники переполнен! Продайте машины, сдайте по контракту или отправьте на дооснащение.");
              }
              continue;
            }

            const perfectOtk = !tr.hadDefects;
            const totalXp = Math.round(model.xpReward * (perfectOtk ? PLAYER_LEVEL_CONFIG.noDefectBonus : 1));
            const buildXp = Math.round(totalXp * PLAYER_LEVEL_CONFIG.buildXpShare);

            warehouseTractors.push({
              id: tr.id, modelId: tr.modelId, sellPrice: model.sellPrice,
              xpReward: totalXp, perfectOtk, frontAttachment: null, rearAttachment: null
            });

             stats.totalBuilt = (stats.totalBuilt || 0) + 1;
             if (typeof registerDailyTractorBuilt === "function") registerDailyTractorBuilt();

            addEquipmentWear(WEAR_PER_TRACTOR, lineId);
            line.activeTractors.splice(idx, 1);

            addPlayerXp(buildXp, `🚜 Выпущен ${model.name} #${tr.id}${perfectOtk ? " (идеальный ОТК!)" : ""}`);
            if (typeof checkAchievements === "function") checkAchievements();
            needsRender = true;
          }
          continue;
        }

        if (tr.status === "working") {
          if (tr.transportDuration > 0 && !tr.transportShown && now - tr.startedAt >= tr.transportDuration) {
            tr.transportShown = true; if (isActive) needsRender = true;
          }
          if (now >= tr.endsAt) {
            tr.status = "done"; addWorkerExperience(tr.stage, lineId);
            if (isActive) { showMessage(`Трактор #${tr.id}: работа на посту ${tr.stage + 1} завершена.`); needsRender = true; }
          }
        }

                const otkBusy = getDepartingTractors(lineId).some(d => {
          const el = Math.max(0, now - d.startedAt);
          return (d.inspection && d.inspection.phase !== "complete") || el < FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP;
        });
        if (tr.stage === 4 && tr.status === "done" && !otkBusy) {
          tr.stage = "departing"; tr.status = "departing"; tr.startedAt = now; tr.endsAt = now + getModelFinalTotal(tr.modelId);
          if (isActive) {
            if (typeof playFactorySound === "function") playFactorySound("tractor_engine");
            showMessage(`Трактор #${tr.id} заведён и съезжает на платформу ОТК.`);
            needsRender = true;
          }
        }

      }

      if (line.returningWorker && now >= line.returningWorker.endsAt) {
        line.returningWorker = null;
        if (isActive) needsRender = true;
      }

      const selfPropelled = (line.equipment.trolleyLevel || 1) >= 4;
      const isPost5Repair = typeof isWorkerAtRepair === "function" && isWorkerAtRepair(4, lineId);
      const canReturn = selfPropelled
        ? !line.trolleys.some(t => t.state === "returning")
        : !isPostWorking(4, lineId) && !isPost5Repair && !line.returningWorker && !line.trolleys.some(t => t.state === "returning");

      if (canReturn) {
        const freeTrolley = line.trolleys.find(t => t.state === "freeAtEnd");
        if (freeTrolley) {
          freeTrolley.state = "returning"; freeTrolley.startedAt = now;
          freeTrolley.endsAt = now + trolleyMoveDuration(TROLLEY_RETURN_DURATION, lineId);
          if (isActive) needsRender = true;
        }
      }
    }

    if (needsRender) render();
    updateTimers(now);

    if (now - lastSaveAt >= 1000) { saveGame(); lastSaveAt = now; }
  } catch (err) {
    console.error("Ошибка в игровом цикле:", err);
  }
}

/* ================= 2. КЛИКИ ПО СЦЕНЕ ================= */
const scene = document.getElementById("scene");
const postModal = document.getElementById("postModal");
const closePostModal = document.getElementById("closePostModal");
function openPost(postId) {
  if (typeof isTutorialSceneTargetAllowed === "function" && !isTutorialSceneTargetAllowed(postId)) {
    return;
  }

  const isSpecial = postId === "test" || postId === "paint" || postId === "master" || postId === "foreman";
  const isWorker = typeof postId === "string" && (postId.startsWith("worker-") || postId.startsWith("rworker-"));
  const isBay = typeof postId === "string" && postId.startsWith("bay-");
  const isValidIndex = Number.isInteger(postId) && postId >= 0 && postId < definitions.length;
  if (!isSpecial && !isWorker && !isBay && !isValidIndex) return;

  selectedPost = postId;
  renderPosts();
  updateTimers(performance.now());
  closePostModal.focus();
}

function closePost() {
  const previouslySelected = selectedPost;
  selectedPost = null;
  renderPosts();
  if (previouslySelected !== null) {
    const hitbox = scene.querySelector(`.post-hitbox[data-post="${previouslySelected}"]`);
    if (hitbox) hitbox.focus();
  }
}

function parsePostId(rawPost) {
  if (rawPost === "test" || rawPost === "paint" || rawPost === "master" || rawPost === "foreman") return rawPost;
  if (typeof rawPost === "string" && (rawPost.startsWith("worker-") || rawPost.startsWith("rworker-") || rawPost.startsWith("bay-"))) return rawPost;
  return Number(rawPost);
}

scene.addEventListener("click", (event) => {
  if (typeof cameraHasDragged !== "undefined" && cameraHasDragged) { cameraHasDragged = false; return; }
  const hitbox = event.target.closest(".post-hitbox");
  if (hitbox) openPost(parsePostId(hitbox.dataset.post));
});

closePostModal.addEventListener("click", closePost);
postModal.addEventListener("click", (e) => { if (e.target === postModal) closePost(); });

/* ================= 3. УПРАВЛЕНИЕ ОКНАМИ, ТАБЕЛЕМ, ЛИДЕРАМИ, ПЛАНОМ ДНЯ И НАСТРОЙКАМИ ================= */
const warehouseModal = document.getElementById("warehouseModal");
const contractsModal = document.getElementById("contractsModal");
const shopModal = document.getElementById("shopModal");
const settingsModal = document.getElementById("settingsModal");
const profileModal = document.getElementById("profileModal");
const offlineReportModal = document.getElementById("offlineReportModal");
const changelogModal = document.getElementById("changelogModal");
const workshopDropdown = document.getElementById("workshopDropdown");
const workshopMenuBtn = document.getElementById("workshopMenuBtn");

function closeAllModals() {
  selectedPost = null;
  if (postModal) postModal.hidden = true;
  if (warehouseModal) warehouseModal.hidden = true;
  if (contractsModal) contractsModal.hidden = true;
  if (shopModal) shopModal.hidden = true;
  if (settingsModal) settingsModal.hidden = true;
  if (profileModal) profileModal.hidden = true;
  if (offlineReportModal) offlineReportModal.hidden = true;
  if (changelogModal) changelogModal.hidden = true;
  const langModal = document.getElementById("languageModal");
  if (langModal) langModal.hidden = true;
  const lvlModal = document.getElementById("levelUpModal");
  if (lvlModal) lvlModal.hidden = true;
  if (workshopDropdown) workshopDropdown.hidden = true;
}


if (workshopMenuBtn && workshopDropdown) {
  workshopMenuBtn.addEventListener("click", (e) => { e.stopPropagation(); workshopDropdown.hidden = !workshopDropdown.hidden; });
  document.addEventListener("click", (e) => { if (!e.target.closest(".workshop-dropdown-wrap")) workshopDropdown.hidden = true; });
}

// Личное дело директора (5 вкладок: Профиль, Табель 30 дн., Лидеры, Статистика, Достижения)
const profTabs = [
  { btn: document.getElementById("profMainTab"), sec: document.getElementById("profMainSection") },
  { btn: document.getElementById("profAttendanceTab"), sec: document.getElementById("profAttendanceSection") },
  { btn: document.getElementById("profLeaderboardTab"), sec: document.getElementById("profLeaderboardSection") },
  { btn: document.getElementById("profStatsTab"), sec: document.getElementById("profStatsSection") },
  { btn: document.getElementById("profAchTab"), sec: document.getElementById("profAchSection") }
];

function selectProfileTab(activeIdx) {
  profTabs.forEach((o, i) => {
    o.btn?.classList.toggle("active", i === activeIdx);
    if (o.sec) o.sec.hidden = i !== activeIdx;
  });
}

profTabs.forEach((item, idx) => {
  item.btn?.addEventListener("click", () => {
    selectProfileTab(idx);
    if (idx === 2 && typeof syncLeaderboardScore === "function") syncLeaderboardScore(true);
    if (typeof renderProfileModal === "function") renderProfileModal();
  });
});
document.getElementById("openProfileBtn")?.addEventListener("click", () => {
  closeAllModals();
  if (typeof renderProfileModal === "function") renderProfileModal();
  if (typeof canClaimTodayAttendance === "function" && canClaimTodayAttendance()) {
    selectProfileTab(1);
  } else {
    selectProfileTab(0);
  }
  if (profileModal) profileModal.hidden = false;
});
document.getElementById("closeProfileModal")?.addEventListener("click", () => { if (profileModal) profileModal.hidden = true; });
profileModal?.addEventListener("click", (e) => { if (e.target === profileModal) profileModal.hidden = true; });

// Окно контрактов (2 вкладки: Госконтракты и План дня)
const contractTabs = [
  { btn: document.getElementById("contractsListTab"), sec: document.getElementById("contractsListSection") },
  { btn: document.getElementById("dailyQuestsTab"), sec: document.getElementById("dailyQuestsSection") }
];

function selectContractsTab(activeIdx) {
  contractTabs.forEach((o, i) => {
    o.btn?.classList.toggle("active", i === activeIdx);
    if (o.sec) o.sec.hidden = i !== activeIdx;
  });
}

contractTabs.forEach((item, idx) => {
  item.btn?.addEventListener("click", () => {
    selectContractsTab(idx);
    if (typeof renderContractsModal === "function") renderContractsModal();
  });
});

document.getElementById("openContractsBtn").addEventListener("click", () => {
  closeAllModals();
  renderContractsModal();
  if (typeof hasClaimableDailyReward === "function" && hasClaimableDailyReward()) {
    selectContractsTab(1);
  } else {
    selectContractsTab(0);
  }
  contractsModal.hidden = false;
});
document.getElementById("closeContractsModal").addEventListener("click", () => { contractsModal.hidden = true; });
contractsModal.addEventListener("click", (e) => { if (e.target === contractsModal) contractsModal.hidden = true; });

// Окно отчёта ночного дежурного (офлайн-доход)
document.getElementById("claimOfflineBtn")?.addEventListener("click", () => {
  if (typeof claimOfflineEarnings === "function") claimOfflineEarnings();
  if (offlineReportModal) offlineReportModal.hidden = true;
});
document.getElementById("closeOfflineModal")?.addEventListener("click", () => {
  if (typeof claimOfflineEarnings === "function") claimOfflineEarnings();
  if (offlineReportModal) offlineReportModal.hidden = true;
});

// Окно журнала обновлений (Что нового)
document.getElementById("openChangelogSettingsBtn")?.addEventListener("click", () => {
  closeAllModals();
  if (typeof openChangelogModal === "function") openChangelogModal(true, true);
});

document.getElementById("closeChangelogModal")?.addEventListener("click", () => { if (changelogModal) changelogModal.hidden = true; });
document.getElementById("confirmChangelogBtn")?.addEventListener("click", () => { if (changelogModal) changelogModal.hidden = true; });
changelogModal?.addEventListener("click", (e) => { if (e.target === changelogModal) changelogModal.hidden = true; });

document.getElementById("openWarehouseBtn").addEventListener("click", () => { closeAllModals(); renderWarehouseModal(); warehouseModal.hidden = false; });
document.getElementById("closeWarehouseModal").addEventListener("click", () => { warehouseModal.hidden = true; });
warehouseModal.addEventListener("click", (e) => { if (e.target === warehouseModal) warehouseModal.hidden = true; });

const whTractorsTab = document.getElementById("whTractorsTab");
const whPartsTab = document.getElementById("whPartsTab");
whTractorsTab.addEventListener("click", () => { whTractorsTab.classList.add("active"); whPartsTab.classList.remove("active"); document.getElementById("whTractorsSection").hidden = false; document.getElementById("whPartsSection").hidden = true; });
whPartsTab.addEventListener("click", () => { whPartsTab.classList.add("active"); whTractorsTab.classList.remove("active"); document.getElementById("whPartsSection").hidden = false; document.getElementById("whTractorsSection").hidden = true; });

const shopTabs = [
  { btn: document.getElementById("shopPartsTab"), sec: document.getElementById("shopPartsSection") },
  { btn: document.getElementById("shopStaffTab"), sec: document.getElementById("shopStaffSection") },
  { btn: document.getElementById("shopModelsTab"), sec: document.getElementById("shopModelsSection") },
  { btn: document.getElementById("shopEquipTab"), sec: document.getElementById("shopEquipSection") },
  { btn: document.getElementById("shopBoostersTab"), sec: document.getElementById("shopBoostersSection") },
  { btn: document.getElementById("shopBankTab"), sec: document.getElementById("shopBankSection") }
];

document.getElementById("openBankHudBtn")?.addEventListener("click", () => {
  closeAllModals();
  shopModal.hidden = false;
  render();
  selectShopTab(5);
});

document.getElementById("doubleOfflineAdBtn")?.addEventListener("click", () => {
  if (typeof triggerHybridContextAction === "function") triggerHybridContextAction("doubleOffline", "ad");
});
document.getElementById("doubleOfflineChervBtn")?.addEventListener("click", () => {
  if (typeof triggerHybridContextAction === "function") triggerHybridContextAction("doubleOffline", "chervontsy");
});

function selectShopTab(activeIdx) {
  shopTabs.forEach((other, idx) => {
    if (other.btn) other.btn.classList.toggle("active", idx === activeIdx);
    if (other.sec) other.sec.hidden = idx !== activeIdx;
  });
}

shopTabs.forEach((item, idx) => item.btn?.addEventListener("click", () => selectShopTab(idx)));
document.getElementById("openShopBtn")?.addEventListener("click", () => {
  closeAllModals();
  if (tutorialState && !tutorialState.completed && !tutorialState.skipped && tutorialState.step === 0) {
    tutorialState.step = 1;
  }
  shopModal.hidden = false;
  render();
  if (tutorialState && !tutorialState.completed && !tutorialState.skipped && tutorialState.step === 1) {
    selectShopTab(3);
  }
});

document.getElementById("closeShopModal").addEventListener("click", () => { shopModal.hidden = true; });
shopModal.addEventListener("click", (e) => { if (e.target === shopModal) shopModal.hidden = true; });

const hudOtkAlertBtn = document.getElementById("hudOtkAlertBtn");
if (hudOtkAlertBtn) hudOtkAlertBtn.addEventListener("click", () => { closeAllModals(); if (typeof focusCameraZone === "function") focusCameraZone("test"); openPost("test"); });

const navMaintBtn = document.getElementById("navMaintBtn");
if (navMaintBtn) navMaintBtn.addEventListener("click", () => { closeAllModals(); renderShopModal(); selectShopTab(3); shopModal.hidden = false; });

const openSettingsBtn = document.getElementById("openSettingsBtn");
let lastSettingsOpenAt = 0;

function handleOpenSettings(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  const now = performance.now();
  if (now - lastSettingsOpenAt < 300) return;
  lastSettingsOpenAt = now;

  closeAllModals();
  if (typeof renderCloudSettingsSection === "function") renderCloudSettingsSection();
  if (settingsModal) settingsModal.hidden = false;
}

if (openSettingsBtn) {
  openSettingsBtn.addEventListener("click", handleOpenSettings);
}

// 3. В js/core/app.js: заменить блок closeRotateHintBtn / rotateHintBanner на:
async function tryLockLandscapeOrientation() {
  try {
    if (screen.orientation && typeof screen.orientation.lock === "function") {
      await screen.orientation.lock("landscape");
    }
  } catch {
    // В Safari на iOS программный lock недоступен без полноэкранного режима — срабатывает CSS-оверлей
  }
}

window.addEventListener("orientationchange", () => {
  tryLockLandscapeOrientation();
  if (typeof render === "function") render();
});

document.addEventListener("pointerdown", tryLockLandscapeOrientation, { once: true });



document.getElementById("closeSettingsModal").addEventListener("click", () => { settingsModal.hidden = true; });
document.getElementById("cycleLanguageBtn")?.addEventListener("click", () => {
  if (typeof openLanguageModal === "function") openLanguageModal();
});
document.getElementById("closeLanguageModal")?.addEventListener("click", () => {
  const m = document.getElementById("languageModal");
  if (m) m.hidden = true;
});
document.getElementById("languageModal")?.addEventListener("click", (e) => {
  if (e.target.id === "languageModal") e.target.hidden = true;
});

settingsModal.addEventListener("click", (e) => { if (e.target === settingsModal) settingsModal.hidden = true; });

document.getElementById("toggleSoundSettingsBtn")?.addEventListener("click", () => {
  if (typeof toggleFactorySound === "function") toggleFactorySound();
});

document.getElementById("toggleMusicSettingsBtn")?.addEventListener("click", () => {
  if (typeof toggleFactoryMusic === "function") toggleFactoryMusic();
});

document.getElementById("skipTutorialBtn")?.addEventListener("click", () => {
  if (typeof skipTutorial === "function") skipTutorial();
});
document.getElementById("forceUpdateAppBtn")?.addEventListener("click", async () => {
  showMessage("⏳ Загрузка свежей версии игры...");
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    // Игнорируем ограничения доступа к Cache API в отдельных режимах
  }
  const url = new URL(window.location.href);
  url.searchParams.set("v", String(Date.now()));
  window.location.replace(url.toString());
});

document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAllModals(); });

/* ================= 4. ПОЛНОЭКРАННЫЙ РЕЖИМ (ПК И ANDROID; НА IPHONE КНОПКА СКРЫВАЕТСЯ) ================= */
const fullscreenButton = document.getElementById("fullscreenButton");
if (fullscreenButton) {
  const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (isIosDevice) {
    fullscreenButton.hidden = true;
  } else {
    fullscreenButton.addEventListener("click", async () => {
      const docEl = document.documentElement;
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } else if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        } else {
          showMessage("Ваш браузер не поддерживает программный полный экран (нажмите F11).");
        }
      } catch {
        showMessage("Не удалось переключить полный экран в этом браузере.");
      }
    });
  }
}


document.getElementById("restart").addEventListener("click", () => {
  if (!confirm("Начать игру заново? Текущий прогресс будет сброшен.")) return;
  newGame();
  closeAllModals();
  showMessage("Игра начата заново.");
  render();
  if (typeof openWelcomeScreen === "function") openWelcomeScreen();
});

document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveGame(); });

newGame();
const hasSave = loadGame();
if (hasSave) showMessage("Сохранённая игра загружена.");
if (typeof initCameraControls === "function") initCameraControls();
render();
if (!playerProfile.profileCreated && typeof openWelcomeScreen === "function") {
  openWelcomeScreen();
} else {
  if (typeof openOfflineReportModal === "function") openOfflineReportModal();
  if (typeof shouldShowVersionUpdateModal === "function" && shouldShowVersionUpdateModal() && typeof openChangelogModal === "function") {
    openChangelogModal(true);
  }
  if (typeof shouldShowNicknamePromptModal === "function" && shouldShowNicknamePromptModal() && typeof openNickPromptModal === "function") {
    openNickPromptModal();
  }
}
if (typeof loadCloudSessionFromStorage === "function") loadCloudSessionFromStorage();
if (typeof initPlatformAdapter === "function") {
  initPlatformAdapter().then(() => {
    if (typeof setupPlatformBridges === "function") setupPlatformBridges();
    if (typeof cloudSaveState !== "undefined" && cloudSaveState.step === "loggedIn" && typeof checkAndSyncCloudOnLogin === "function") {
      checkAndSyncCloudOnLogin();
    }
  });
}

requestAnimationFrame(tick);
