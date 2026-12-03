/* ================= 1. ЖИВОЙ ТАЙМЕР ФУРЫ СНАБЖЕНИЯ В КОРЗИНЕ ================= */
let shopTimerInterval = null;

function formatDeliveryCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

function getTruckEtaInfo(now) {
  const truckSpeed = 190;
  const enterDurationMs = ((88 - (-240)) / truckSpeed) * 1000;
  const leaveDurationMs = ((88 - (-240)) / truckSpeed) * 1000;
  const avgForkliftTripMs = 3600;

  if (activeDelivery) {
    const roadLeftMs = Math.max(0, activeDelivery.endsAt - now);
    const batches = activeDelivery.cargo ? activeDelivery.cargo.length : 1;
    const unloadMs = enterDurationMs + batches * avgForkliftTripMs + leaveDurationMs;
    return {
      active: true,
      label: `• 🚚 В пути: ${formatDeliveryCountdown(roadLeftMs)} (разгрузка ~${formatDeliveryCountdown(unloadMs)})`
    };
  }

  if (truckState.phase === "entering") {
    const enterLeftMs = Math.max(0, (88 - truckState.x) / truckSpeed) * 1000;
    const batches = truckState.cargo ? truckState.cargo.length : 0;
    const totalLeftMs = enterLeftMs + batches * avgForkliftTripMs + leaveDurationMs;
    return {
      active: true,
      label: `• 🚚 Заезжает в шлюз: ~${formatDeliveryCountdown(totalLeftMs)}`
    };
  }

  if (truckState.phase === "parked") {
    const batches = truckState.cargo ? truckState.cargo.length : 0;
    const activeForkliftMs = forkliftState.action !== "idle" ? 2000 : 0;
    const totalLeftMs = batches * avgForkliftTripMs + activeForkliftMs + leaveDurationMs;
    return {
      active: true,
      label: `• 🚚 Разгрузка в шлюзе: ~${formatDeliveryCountdown(totalLeftMs)}`
    };
  }

  if (truckState.phase === "leaving") {
    const leaveLeftMs = Math.max(0, (truckState.x - (-240)) / truckSpeed) * 1000;
    return {
      active: true,
      label: `• 🚚 Выезжает из шлюза: ${formatDeliveryCountdown(leaveLeftMs)}`
    };
  }

  return { active: false, label: "" };
}

function updateShopDeliveryTimer() {
  const el = document.getElementById("shop-delivery-timer");
  const btn = document.getElementById("submit-order-btn");
  if (!el) return;

  const eta = getTruckEtaInfo(performance.now());
  const { totalItems, totalCost, deliveryTime } = getCartSummary();

  if (eta.active) {
    el.textContent = eta.label;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "🚚 Рейс активен";
    }
    return;
  }

  el.textContent = totalItems > 0 ? `• ⏱️ Доставка: ~${formatDeliveryCountdown(deliveryTime)}` : "";
  if (btn) {
    const tutStep2Blocked = typeof isTutorialActive === "function" && isTutorialActive() && tutorialState.step === 2 && totalItems < 34;
    btn.disabled = !(totalItems > 0 && money >= totalCost) || tutStep2Blocked;
    btn.textContent = "🚚 Заказать";
  }
}
/* ================= 2. ГЛАВНЫЙ РЕНДЕР МАГАЗИНА (С УЧЁТОМ УРОВНЕЙ И ОБУЧЕНИЯ) ================= */
function renderShopModal() {
  const line = getLine();
  const targetLineId = activeWorkshopId === "retrofit" ? "line-1" : line.id;
  const model = getLineModel(targetLineId);
  const tutActive = typeof isTutorialActive === "function" && isTutorialActive();
  const tutStep = tutActive ? tutorialState.step : -1;

  // Блокировка вкладок Магазина во время шагов 1 и 2 обучения
  const tabParts = document.getElementById("shopPartsTab");
  const tabStaff = document.getElementById("shopStaffTab");
  const tabModels = document.getElementById("shopModelsTab");
  const tabEquip = document.getElementById("shopEquipTab");
  if (tabParts && tabStaff && tabModels && tabEquip) {
    tabParts.classList.toggle("tut-locked", tutActive && tutStep === 1);
    tabParts.classList.toggle("tut-pulse-target", tutActive && tutStep === 2);
    tabStaff.classList.toggle("tut-locked", tutActive && tutStep <= 2);
    tabModels.classList.toggle("tut-locked", tutActive && tutStep <= 2);
    tabEquip.classList.toggle("tut-locked", tutActive && tutStep <= 2);
    tabEquip.classList.toggle("tut-pulse-target", tutActive && tutStep === 1);
  }

  // 1. Вкладка «Запчасти и модули навески»
  const partsContainer = document.getElementById("shopPartsSection");
  if (partsContainer) {
    const discountActive = typeof isMetalDiscountActive === "function" && isMetalDiscountActive();
    const { totalItems, totalCost } = getCartSummary();
    const canOrder = canSubmitOrder();

    // Подсветка нужных кнопок на шаге 3 обучения (3 комплекта = 33 дет. + 1 радиатор = 34 дет.)
    const needMoreKits = tutStep === 2 && totalItems < 33;
    const needRadiator = tutStep === 2 && totalItems >= 33 && totalItems < 34;
    const readyToSubmitTut = tutStep === 2 && totalItems >= 34;

    let html = discountActive
      ? `<div class="shop-item" style="border-color:#52d681;"><div><b>🔥 Акция металлургов Череповца!</b><p>Скидка -25% на все запчасти и навесное оборудование</p></div></div>`
      : "";

    html += `
      <div class="kit-banner">
        <div>
          <b>🚜 Тракторокомплект: ${model.name}</b>
          <p>${tutStep === 2 ? "Обучение: добавьте 3 комплекта (33 дет.) и +1 Радиатор" : "Добавить в корзину все детали на 1 машину"}</p>
        </div>
        <div style="display:flex;gap:6px;">
          ${totalItems > 0 && tutStep !== 2 ? `<button type="button" class="secondary-btn" id="clear-cart-btn">Очистить</button>` : ""}
          <button type="button" id="add-kit-btn" class="${needMoreKits ? "tut-pulse-target" : ""}" ${tutStep === 2 && !needMoreKits ? "disabled" : ""}>+1 комплект</button>
        </div>
      </div>
    `;

    html += Object.entries(partsCatalog).map(([id, part]) => {
      const price = getItemUnitPrice(part.price);
      const inWh = warehouseParts[id] || 0;
      const onLine = line.inventory[id] || 0;
      const inCart = orderCart[makeCartKey(id, targetLineId)] || 0;
      const lockInTut = tutStep === 2 && !(id === "radiator" && needRadiator);
      const pulsePlus = id === "radiator" && needRadiator;
      return `
        <div class="shop-item">
          <div>
            <b>${part.icon} ${part.name} (${price} 💰)</b>
            <p>Склад: ${inWh} • Линия: ${onLine}</p>
          </div>
          <div class="cart-controls">
            <button type="button" class="secondary-btn" data-part-minus="${id}" ${inCart <= 0 || tutStep === 2 ? "disabled" : ""}>−</button>
            <span class="cart-qty">${inCart}</span>
            <button type="button" class="${pulsePlus ? "tut-pulse-target" : ""}" data-part-plus="${id}" ${lockInTut ? "disabled" : ""}>+</button>
          </div>
        </div>
      `;
    }).join("");

    if (retrofitShop?.unlocked && typeof ATTACHMENTS_CONFIG !== "undefined") {
      html += `<div class="section-subtitle">🔧 Модули навесного оборудования (Цех дооснащения)</div>`;
      html += Object.values(ATTACHMENTS_CONFIG).map(att => {
        const price = getItemUnitPrice(att.price);
        const inWh = warehouseAttachments[att.id] || 0;
        const onRack = retrofitShop.inventory[att.id] || 0;
        const inCart = orderCart[makeCartKey(att.id, "retrofit")] || 0;
        return `
          <div class="shop-item">
            <div>
              <b>${att.icon} ${att.name} (${price} 💰)</b>
              <p>Склад: ${inWh} • Цех: ${onRack}</p>
            </div>
            <div class="cart-controls">
              <button type="button" class="secondary-btn" data-att-minus="${att.id}" ${inCart <= 0 ? "disabled" : ""}>−</button>
              <span class="cart-qty">${inCart}</span>
              <button type="button" data-att-plus="${att.id}">+</button>
            </div>
          </div>
        `;
      }).join("");
    }

    html += `
      <div class="order-summary-bar">
        <div>
          <b>В корзине: ${totalItems} шт.</b>
          <p>Итого к оплате: <b>${totalCost} 💰</b> <span id="shop-delivery-timer" style="color:#ffd97d;"></span></p>
        </div>
        <button type="button" id="submit-order-btn" class="${readyToSubmitTut ? "tut-pulse-target" : ""}" ${canOrder && !needMoreKits && !needRadiator ? "" : "disabled"}>🚚 Заказать</button>
      </div>
    `;

    partsContainer.innerHTML = html;
    updateShopDeliveryTimer();
    if (!shopTimerInterval) shopTimerInterval = setInterval(updateShopDeliveryTimer, 250);

    partsContainer.querySelector("#add-kit-btn")?.addEventListener("click", () => addTractorKitToCart(targetLineId, 1));
    partsContainer.querySelector("#clear-cart-btn")?.addEventListener("click", clearCart);
    partsContainer.querySelector("#submit-order-btn")?.addEventListener("click", submitPartsOrder);
    partsContainer.querySelectorAll("button[data-part-minus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.partMinus, -1, targetLineId)));
    partsContainer.querySelectorAll("button[data-part-plus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.partPlus, 1, targetLineId)));
    partsContainer.querySelectorAll("button[data-att-minus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.attMinus, -1, "retrofit")));
    partsContainer.querySelectorAll("button[data-att-plus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.attPlus, 1, "retrofit")));
  }

  // 2. Вкладка «Персонал»
  const staffContainer = document.getElementById("shopStaffSection");
  if (staffContainer) {
    let staffHtml = definitions.map((post, i) => {
      const w = line.workers[i];
      if (!w || !w.hired) {
        const cost = typeof getWorkerHireCost === "function" ? getWorkerHireCost(i) : (WORKER_HIRE_COSTS[i] || 150);
        return `<div class="shop-item"><div><b>👷 ${post.name}</b><p>Вакансия слесаря-сборщика</p></div>
          <button type="button" data-hire-w="${i}" ${money < cost ? "disabled" : ""}>Нанять (${cost} 💰)</button></div>`;
      }
      return `<div class="shop-item"><div><b>👷 ${post.name} (${w.rank} разряд)</b><p>Инструмент: ${w.tool} lvl • Обувь: ${w.shoes} lvl</p></div>
        <button type="button" disabled>В штате</button></div>`;
    }).join("");

    const mState = line.masterState;
    const mCfg = MASTER_CONFIG[mState.level];
    const nextMCfg = MASTER_CONFIG[mState.level + 1];
    const mHireUnlocked = playerProfile.level >= (MASTER_UNLOCK_LEVEL || 10);
    const mUpUnlocked = nextMCfg && playerProfile.level >= (nextMCfg.unlockLevel || 1);
    staffHtml += `<div class="shop-item"><div><b>📋 Мастер цеха (${mState.hired ? `${mState.level} lvl` : "Нет"})</b><p>Автозапуск свободных постов линии</p></div>
      ${!mState.hired
        ? `<button type="button" id="shop-hire-master" ${!mHireUnlocked || money < MASTER_HIRE_COST ? "disabled" : ""}>${!mHireUnlocked ? `🔒 С ${MASTER_UNLOCK_LEVEL} ур.` : `Нанять (${MASTER_HIRE_COST} 💰)`}</button>`
        : mState.level < 4
          ? `<button type="button" id="shop-up-master" ${!mUpUnlocked || money < mCfg.upgradeCost ? "disabled" : ""}>${!mUpUnlocked ? `🔒 С ${nextMCfg.unlockLevel} ур.` : `Улучшить (${mCfg.upgradeCost} 💰)`}</button>`
          : `<button type="button" disabled>Макс. уровень</button>`}
    </div>`;

    const fState = line.foremanState;
    const fCfg = FOREMAN_CONFIG[fState.rank];
    const nextFCfg = FOREMAN_CONFIG[fState.rank + 1];
    const fHireUnlocked = playerProfile.level >= (FOREMAN_UNLOCK_LEVEL || 6);
    const fUpUnlocked = nextFCfg && playerProfile.level >= (nextFCfg.unlockLevel || 1);
    staffHtml += `<div class="shop-item"><div><b>🦺 Бригадир (${fState.hired ? fCfg.title : "Нет"})</b><p>Ускорение постов и авто-подмена</p></div>
      ${!fState.hired
        ? `<button type="button" id="shop-hire-foreman" ${!fHireUnlocked || money < FOREMAN_HIRE_COST ? "disabled" : ""}>${!fHireUnlocked ? `🔒 С ${FOREMAN_UNLOCK_LEVEL} ур.` : `Нанять (${FOREMAN_HIRE_COST} 💰)`}</button>`
        : fState.rank < 4
          ? `<button type="button" id="shop-up-foreman" ${!fUpUnlocked || money < fCfg.upgradeCost ? "disabled" : ""}>${!fUpUnlocked ? `🔒 С ${nextFCfg.unlockLevel} ур.` : `Улучшить (${fCfg.upgradeCost} 💰)`}</button>`
          : `<button type="button" disabled>Макс. уровень</button>`}
    </div>`;

    staffContainer.innerHTML = staffHtml;
    staffContainer.querySelectorAll("button[data-hire-w]").forEach(btn => btn.addEventListener("click", () => hireWorker(Number(btn.dataset.hireW), line.id)));
    staffContainer.querySelector("#shop-hire-master")?.addEventListener("click", () => hireMaster(line.id));
    staffContainer.querySelector("#shop-up-master")?.addEventListener("click", () => upgradeMaster(line.id));
    staffContainer.querySelector("#shop-hire-foreman")?.addEventListener("click", () => hireForeman(line.id));
staffContainer.querySelector("#shop-up-foreman")?.addEventListener("click", () => upgradeForeman(line.id));
}
// 3. Вкладка «Цеха и модели»
  const modelsContainer = document.getElementById("shopModelsSection");
  if (modelsContainer) {
    let modelsHtml = WORKSHOPS_CONFIG.map(ws => {
      const m = TRACTOR_MODELS[ws.modelId];
      const isOpen = Boolean(lines[ws.id]?.unlocked);
      const lvlOk = playerProfile.level >= m.unlockLevel;
      const canUnlock = lvlOk && money >= m.lineUnlockCost;
      return `
        <div class="shop-item">
          <div>
            <b>🚜 ${m.name} — ${m.subtitle}</b>
            <p>Цена: ${m.sellPrice} 💰 • Требуется: ${m.unlockLevel} ур.</p>
          </div>
          ${isOpen
            ? `<button type="button" data-switch-ws="${ws.id}">${activeWorkshopId === ws.id ? "Активна" : "Перейти"}</button>`
            : `<button type="button" data-unlock-ws="${ws.id}" ${canUnlock ? "" : "disabled"}>${!lvlOk ? `🔒 С ${m.unlockLevel} ур.` : `Открыть (${m.lineUnlockCost} 💰)`}</button>`}
        </div>
      `;
    }).join("");

    const retOpen = Boolean(retrofitShop?.unlocked);
    const retLvlOk = playerProfile.level >= RETROFIT_CONFIG.unlockLevel;
    const canUnlockRet = retLvlOk && money >= RETROFIT_CONFIG.unlockCost;
    modelsHtml += `
      <div class="shop-item">
        <div>
          <b>🔧 ${RETROFIT_CONFIG.name}</b>
          <p>Установка ковшей, отвалов и лебёдок • Требуется: ${RETROFIT_CONFIG.unlockLevel} ур.</p>
        </div>
        ${retOpen
          ? `<button type="button" data-switch-ws="retrofit">${activeWorkshopId === "retrofit" ? "Активен" : "Перейти"}</button>`
          : `<button type="button" id="unlock-retrofit-btn" ${canUnlockRet ? "" : "disabled"}>${!retLvlOk ? `🔒 С ${RETROFIT_CONFIG.unlockLevel} ур.` : `Открыть (${RETROFIT_CONFIG.unlockCost} 💰)`}</button>`}
      </div>
    `;

    modelsContainer.innerHTML = modelsHtml;
    modelsContainer.querySelectorAll("button[data-switch-ws]").forEach(btn => btn.addEventListener("click", () => { switchWorkshop(btn.dataset.switchWs); closeAllModals(); }));
    modelsContainer.querySelectorAll("button[data-unlock-ws]").forEach(btn => btn.addEventListener("click", () => unlockWorkshopLine(btn.dataset.unlockWs)));
    modelsContainer.querySelector("#unlock-retrofit-btn")?.addEventListener("click", unlockRetrofitShop);
  }

  // 4. Вкладка «Развитие (Экскурсии, Сервисный центр и Оборудование)»
  const equipContainer = document.getElementById("shopEquipSection");
  if (equipContainer) {
    const excLvl = incomeState?.excursionLevel || 0;
    const nextExc = EXCURSION_CONFIG[excLvl + 1];
    const curExc = EXCURSION_CONFIG[excLvl];
    const excUnlocked = nextExc && playerProfile.level >= (nextExc.unlockLevel || 1);

    const srvLvl = incomeState?.serviceLevel || 0;
    const nextSrv = SERVICE_CENTER_CONFIG.levels[srvLvl + 1];
    const curSrv = SERVICE_CENTER_CONFIG.levels[srvLvl];
    const srvUnlocked = nextSrv && playerProfile.level >= (nextSrv.unlockLevel || 1);

    const eq = line.equipment;
    const craneCfg = CRANE_CONFIG[eq.craneLevel], nextCrane = CRANE_CONFIG[eq.craneLevel + 1];
    const trolleyCfg = TROLLEY_CONFIG[eq.trolleyLevel], nextTrolley = TROLLEY_CONFIG[eq.trolleyLevel + 1];
    const rackCfg = RACK_CONFIG[eq.rackLevel], nextRack = RACK_CONFIG[eq.rackLevel + 1];
    const whLvl = Math.max(1, ...Object.values(lines).map(l => l.equipment?.warehouseLevel || 1));
    const whCfg = WAREHOUSE_CONFIG[whLvl], nextWh = WAREHOUSE_CONFIG[whLvl + 1];
    const wear = Math.round(eq.wear || 0);
    const maintCost = wear >= 100 ? PLANNED_MAINT_COST : getUnplannedMaintCost(line.id);

    const lockOtherEquip = tutStep === 1;
    const pulseServiceBtn = tutStep === 1 && srvLvl === 0;

    equipContainer.innerHTML = `
      <div class="shop-item">
        <div>
          <b>🏢 Сервисный центр ЧЛМЗ (${srvLvl}/4 lvl)</b>
          <p>${srvLvl > 0 ? `${curSrv.name}: пассивный доход +${getServiceCenterPayout()} 💰 / 30с` : "Гарантированный пассивный доход каждые 30 сек. (с 1 ур.)"}</p>
        </div>
        ${nextSrv
          ? `<button type="button" id="up-service-btn" class="${pulseServiceBtn ? "tut-pulse-target" : ""}" ${!srvUnlocked || money < nextSrv.cost ? "disabled" : ""}>${!srvUnlocked ? `🔒 С ${nextSrv.unlockLevel} ур.` : `${srvLvl === 0 ? "Открыть" : "Улучшить"} (${nextSrv.cost} 💰)`}</button>`
          : `<button type="button" disabled>Макс. уровень</button>`}
      </div>

      <div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}">
        <div>
          <b>🎟️ Промышленные экскурсии (${excLvl}/4 lvl)</b>
          <p>${excLvl > 0 ? `${curExc.name}: раз в ${Math.round(curExc.intervalMs / 1000)}с • +${getExcursionPayout()} 💰` : "Дополнительный доход от экскурсий по заводу (с 1 ур.)"}</p>
        </div>
        ${nextExc
          ? `<button type="button" id="up-excursion-btn" ${!excUnlocked || money < nextExc.cost ? "disabled" : ""}>${!excUnlocked ? `🔒 С ${nextExc.unlockLevel} ур.` : `${excLvl === 0 ? "Открыть" : "Улучшить"} (${nextExc.cost} 💰)`}</button>`
          : `<button type="button" disabled>Макс. уровень</button>`}
      </div>

      <div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}">
        <div><b>🚃 ${trolleyCfg.name}</b><p>Скорость тележек конвейера</p></div>
        ${nextTrolley ? `<button type="button" id="up-trolley-btn" ${playerProfile.level < nextTrolley.unlockLevel || money < trolleyCfg.upgradeCost ? "disabled" : ""}>${playerProfile.level < nextTrolley.unlockLevel ? `🔒 С ${nextTrolley.unlockLevel} ур.` : `Улучшить (${trolleyCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}
      </div>

      <div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}">
        <div><b>🏗️ ${craneCfg.name}</b><p>Скорость подачи кабин и узлов (${model.name})</p></div>
        ${nextCrane ? `<button type="button" id="up-crane-btn" ${playerProfile.level < nextCrane.unlockLevel || money < craneCfg.upgradeCost ? "disabled" : ""}>${playerProfile.level < nextCrane.unlockLevel ? `🔒 С ${nextCrane.unlockLevel} ур.` : `Улучшить (${craneCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}
      </div>

      <div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}">
        <div><b>🗄️ ${rackCfg.name}</b><p>Вместимость стеллажей постов: ${rackCfg.capacity} дет.</p></div>
        ${nextRack ? `<button type="button" id="up-rack-btn" ${playerProfile.level < nextRack.unlockLevel || money < rackCfg.upgradeCost ? "disabled" : ""}>${playerProfile.level < nextRack.unlockLevel ? `🔒 С ${nextRack.unlockLevel} ур.` : `Улучшить (${rackCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}
      </div>

      <div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}">
        <div><b>🏭 ${whCfg.name}</b><p>Общий склад техники: ${whCfg.capacity} машин</p></div>
        ${nextWh ? `<button type="button" id="up-wh-btn" ${playerProfile.level < nextWh.unlockLevel || money < whCfg.upgradeCost ? "disabled" : ""}>${playerProfile.level < nextWh.unlockLevel ? `🔒 С ${nextWh.unlockLevel} ур.` : `Улучшить (${whCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}
      </div>

      <div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}">
        <div><b>🛠️ Техническое обслуживание (${model.name})</b><p>Текущий износ линии: ${wear}%</p></div>
        <button type="button" id="maint-line-btn" ${wear === 0 || money < maintCost ? "disabled" : ""}>Провести ТО (${maintCost} 💰)</button>
      </div>
    `;

    equipContainer.querySelector("#up-excursion-btn")?.addEventListener("click", upgradeExcursion);
    equipContainer.querySelector("#up-service-btn")?.addEventListener("click", upgradeServiceCenter);
    equipContainer.querySelector("#up-crane-btn")?.addEventListener("click", () => upgradeCrane(line.id));
    equipContainer.querySelector("#up-trolley-btn")?.addEventListener("click", () => upgradeTrolley(line.id));
    equipContainer.querySelector("#up-rack-btn")?.addEventListener("click", () => upgradeRack(line.id));
    equipContainer.querySelector("#up-wh-btn")?.addEventListener("click", upgradeWarehouse);
    equipContainer.querySelector("#maint-line-btn")?.addEventListener("click", () => serviceLineEquipment(line.id));
  }
}