/* ================= 1. УПРАВЛЕНИЕ 10-ШАГОВЫМ ОБУЧЕНИЕМ И ПРАВАМИ ДОСТУПА ================= */
function isTutorialActive() {
  return Boolean(tutorialState && !tutorialState.completed && !tutorialState.skipped);
}

/* Проверка, разрешён ли клик по участку на сцене на текущем шаге обучения */
function isTutorialSceneTargetAllowed(postId) {
  if (!isTutorialActive()) return true;
  const s = tutorialState.step;
  if (s <= 2) return false;
  if (s === 3) return postId === 0 || postId === "worker-0";
  if (s === 4 || s === 5) return postId === 1 || postId === "worker-1";
  if (s === 6) return postId === 2 || postId === 3 || postId === 4 || postId === "worker-2" || postId === "worker-3" || postId === "worker-4";
  if (s === 7) return postId === "test";
  return true;
}

/* Проверка, разрешена ли кнопка на верхней панели HUD на текущем шаге обучения */
function isTutorialHudAllowed(btnId) {
  if (!isTutorialActive()) return true;
  const s = tutorialState.step;
  if (btnId === "fullscreenButton" || btnId === "openSettingsBtn" || btnId === "openProfileBtn") return true;
  if (s === 0) return btnId === "openShopBtn";
  if (s === 1 || s === 2) return btnId === "openShopBtn";
  if (s === 7) return btnId === "hudOtkAlertBtn";
  if (s >= 8) return btnId === "openWarehouseBtn" || btnId === "openContractsBtn";
  return false;
}

function updateTutorialProgress() {
  if (!isTutorialActive()) return false;
  const line = lines["line-1"];
  if (!line) return false;

  let nextStep = tutorialState.step;
  const hasService = (incomeState?.serviceLevel || 0) >= 1;
  const hasOrder = Boolean(activeDelivery) || truckState.phase !== "absent" || (warehouseParts.cabFrame || 0) > 0 || (line.inventory.cabFrame || 0) > 0;
  const hasCabinBuilt = line.post0.state === "working" || line.cabinsReady > 0 || line.activeTractors.length > 0 || (stats.totalBuilt || 0) > 0;
  const hasTrolley = line.trolleys.some(t => t.state === "delivering" || t.state === "ready" || t.state === "inUse");
  const trOnPost2 = getTractorAtPost(1, "line-1");
  const hasEngineStarted = Boolean(trOnPost2) || line.activeTractors.some(t => t.stage === 2 || t.stage === 3 || t.stage === 4 || t.stage === "departing") || (stats.totalBuilt || 0) > 0;
  const inspectingTr = getInspectingTractor("line-1");
  const trInPaintOrDone = line.activeTractors.some(t => t.stage === "departing" && t.inspection?.phase === "complete") || warehouseTractors.length > 0 || (stats.totalBuilt || 0) > 0;
  const hasBuiltTractor = warehouseTractors.length > 0 || (stats.totalBuilt || 0) > 0;
  const hasSoldTractor = (stats.totalSold || 0) > 0 || (stats.contractsDone || 0) > 0;

  if (nextStep === 1 && hasService) nextStep = 2;
  if (nextStep === 2 && hasOrder) nextStep = 3;
  if (nextStep === 3 && hasCabinBuilt) nextStep = 4;
  if (nextStep === 4 && hasTrolley) nextStep = 5;
  if (nextStep === 5 && hasEngineStarted) nextStep = 6;
  if (nextStep === 6 && inspectingTr && inspectingTr.inspection?.phase === "waiting") nextStep = 7;
  if (nextStep === 7 && trInPaintOrDone) nextStep = 8;
  if (nextStep === 8 && hasBuiltTractor) nextStep = 9;

  if (hasSoldTractor) {
    tutorialState.completed = true;
    money += 400;
    if (typeof playFactorySound === "function") playFactorySound("levelup");
    addPlayerXp(150, "🎓 Обучение завершено! Бонус директора: +400 💰 и +150 XP! На складе ждут детали ещё на 2 трактора.");
    return true;
  }

  if (tutorialState.step !== nextStep) {
    tutorialState.step = nextStep;
    return true;
  }
  return false;
}

function skipTutorial() {
  if (!tutorialState) return;
  tutorialState.skipped = true;
  saveGame();
  if (typeof render === "function") render();
}

/* ================= 2. СЛУЧАЙНЫЕ ЗАВОДСКИЕ СОБЫТИЯ И ПРЕМИИ ================= */
function isMetalDiscountActive(now = performance.now()) {
  return Boolean(factoryEventState && factoryEventState.discountEndsAt > now);
}

function getEffectivePartPrice(basePrice) {
  return isMetalDiscountActive()
    ? Math.max(1, Math.round(basePrice * (1 - FACTORY_EVENTS_CONFIG.metalDiscountPercent)))
    : basePrice;
}

function updateFactoryEvents(now) {
  let changed = updateTutorialProgress();
  if (!factoryEventState) return changed;

  if (factoryEventState.discountEndsAt > 0 && now >= factoryEventState.discountEndsAt) {
    factoryEventState.discountEndsAt = 0;
    factoryEventState.activeLabel = "";
    showMessage("📉 Акция «Щедрость Чугунского Домкомбината» на прокат и узлы завершилась.");
    changed = true;
  }

  if (now >= factoryEventState.nextEventAt) {
    const delay = FACTORY_EVENTS_CONFIG.minIntervalMs +
      Math.random() * (FACTORY_EVENTS_CONFIG.maxIntervalMs - FACTORY_EVENTS_CONFIG.minIntervalMs);
    factoryEventState.nextEventAt = now + delay;

    const roll = Math.random();
    if (roll < 0.4) {
      factoryEventState.discountEndsAt = now + FACTORY_EVENTS_CONFIG.metalDiscountDurationMs;
      factoryEventState.activeLabel = "Скидка -25% на детали";
      if (typeof playFactorySound === "function") playFactorySound("coin");
      showMessage("🏭 Событие: Акция «Щедрость Чугунского Домкомбината» — скидка 25% на все детали и модули (60 сек.)!");
    } else if (roll < 0.75) {
      const unlockedLines = Object.values(lines).filter(l => l.unlocked);
      const lowWear = unlockedLines.every(l => (l.equipment.wear || 0) < 35);
      const noOtkDefects = unlockedLines.every(l => !hasPendingOtkDefect(l.id));
      if (lowWear && noOtkDefects) {
        money += 450;
        if (typeof playFactorySound === "function") playFactorySound("coin");
        addPlayerXp(80, "🏅 Премия за культуру производства и отсутствие брака: +450 💰 и +80 XP!");
      } else {
        money += 200;
        showMessage("📋 Плановая инспекция: завод получил базовую дотацию +200 💰.");
      }
    } else {
      if (typeof refreshAvailableContracts === "function") {
        refreshAvailableContracts(true);
        showMessage("📑 На Бирже Контрактов обновлены срочные заказы от предприятий!");
      }
    }
    changed = true;
  }

  return changed;
}
