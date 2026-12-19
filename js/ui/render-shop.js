/* ================= 1. ЖИВОЙ ТАЙМЕР ФУРЫ СНАБЖЕНИЯ В КОРЗИНЕ ================= */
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

/* ================= 2. ВКЛАДКА «ЗАПЧАСТИ» ================= */
function renderShopPartsTab(line, targetLineId, model, tutStep) {
  const partsContainer = document.getElementById("shopPartsSection");
  if (!partsContainer) return;

  const discountActive = typeof isMetalDiscountActive === "function" && isMetalDiscountActive();
  const { totalItems, totalCost } = getCartSummary();
  const canOrder = canSubmitOrder();

  const needMoreKits = tutStep === 2 && totalItems < 33;
  const needRadiator = tutStep === 2 && totalItems >= 33 && totalItems < 34;
  const readyToSubmitTut = tutStep === 2 && totalItems >= 34;

  let html = discountActive
    ? `<div class="shop-item" style="border-color:var(--accent-success-light);"><div><b>🔥 Акция «Щедрость Чугунского Домкомбината»!</b><p>Скидка -25% на все запчасти и навесное оборудование</p></div></div>`
    : "";

  const missingMap = (tutStep === -1 && typeof getMissingPartsForActiveContracts === "function")
    ? getMissingPartsForActiveContracts()
    : {};
  const missingEntries = Object.entries(missingMap).filter(([, q]) => q > 0);
  const totalMissingCount = missingEntries.reduce((sum, [, q]) => sum + q, 0);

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

  if (totalMissingCount > 0) {
    html += `
      <div class="kit-banner" style="border-color: var(--accent-info); background: rgba(14, 116, 144, 0.22);">
        <div>
          <b>📑 Дефицит под активные контракты (${totalMissingCount} шт.)</b>
          <p>Автоматически добрать недостающие детали для текущих заказов</p>
        </div>
        <button type="button" id="add-contract-missing-btn">📦 Добрать (${totalMissingCount})</button>
      </div>
    `;
  }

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
        <p>Итого к оплате: <b>${totalCost} 💰</b> <span id="shop-delivery-timer" style="color:var(--gold-money);"></span></p>
      </div>
      <button type="button" id="submit-order-btn" class="${readyToSubmitTut ? "tut-pulse-target" : ""}" ${canOrder && !needMoreKits && !needRadiator ? "" : "disabled"}>🚚 Заказать</button>
    </div>
  `;

  partsContainer.innerHTML = html;
  updateShopDeliveryTimer();

  partsContainer.querySelector("#add-kit-btn")?.addEventListener("click", () => addTractorKitToCart(targetLineId, 1));
  partsContainer.querySelector("#add-contract-missing-btn")?.addEventListener("click", () => {
    for (const [partId, qty] of missingEntries) {
      if (partsCatalog[partId]) {
        const pModel = Object.values(TRACTOR_MODELS).find(m => m.postRecipes.some(r => r[partId])) || model;
        addToCart(partId, qty, pModel.lineId);
      } else if (typeof ATTACHMENTS_CONFIG !== "undefined" && ATTACHMENTS_CONFIG[partId]) {
        addToCart(partId, qty, "retrofit");
      }
    }
    if (typeof playFactorySound === "function") playFactorySound("wrench");
    showMessage(`📦 В корзину добавлены недостающие детали по контрактам (${totalMissingCount} шт.)!`);
  });

  partsContainer.querySelector("#clear-cart-btn")?.addEventListener("click", clearCart);
  partsContainer.querySelector("#submit-order-btn")?.addEventListener("click", submitPartsOrder);
  partsContainer.querySelectorAll("button[data-part-minus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.partMinus, -1, targetLineId)));
  partsContainer.querySelectorAll("button[data-part-plus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.partPlus, 1, targetLineId)));
  partsContainer.querySelectorAll("button[data-att-minus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.attMinus, -1, "retrofit")));
  partsContainer.querySelectorAll("button[data-att-plus]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.attPlus, 1, "retrofit")));
}


/* ================= 3. ВКЛАДКИ «ПЕРСОНАЛ» И «ЦЕХА И МОДЕЛИ» ================= */
function renderShopStaffTab(line, curLvl) {
  const staffContainer = document.getElementById("shopStaffSection");
  if (!staffContainer) return;

  let staffHtml = definitions.map((post, i) => {
    const w = line.workers[i];
    if (!w || !w.hired) {
      const cost = typeof getWorkerHireCost === "function" ? getWorkerHireCost(i) : (WORKER_HIRE_COSTS[i] || 150);
      return `<div class="shop-item"><div><b>👷 ${post.name}</b><p>Вакансия слесаря • Доступно с 1 ур.</p></div>
        <button type="button" data-hire-w="${i}" ${money < cost ? "disabled" : ""}>Нанять (${cost} 💰)</button></div>`;
    }
    return `<div class="shop-item"><div><b>👷 ${post.name} (${w.rank} разряд)</b><p>Инструмент: ${w.tool} lvl • Обувь: ${w.shoes} lvl</p></div>
      <button type="button" disabled>В штате</button></div>`;
  }).join("");

  const fState = line.foremanState;
  const fCfg = FOREMAN_CONFIG[fState.rank], nextFCfg = FOREMAN_CONFIG[fState.rank + 1];
  const fHireLvl = FOREMAN_UNLOCK_LEVEL || 6;
  const fHireUnlocked = curLvl >= fHireLvl, fUpUnlocked = nextFCfg && curLvl >= (nextFCfg.unlockLevel || 1);
  staffHtml += `<div class="shop-item"><div><b>🦺 Бригадир (${fState.hired ? fCfg.title : `с ${fHireLvl} ур.`})</b><p>Ускорение постов и авто-подмена на ОТК</p></div>
    ${!fState.hired
      ? `<button type="button" id="shop-hire-foreman" ${!fHireUnlocked || money < FOREMAN_HIRE_COST ? "disabled" : ""}>${!fHireUnlocked ? `🔒 С ${fHireLvl} ур.` : `Нанять (${FOREMAN_HIRE_COST} 💰)`}</button>`
      : fState.rank < 4
        ? `<button type="button" id="shop-up-foreman" ${!fUpUnlocked || money < fCfg.upgradeCost ? "disabled" : ""}>${!fUpUnlocked ? `🔒 С ${nextFCfg.unlockLevel} ур.` : `Улучшить (${fCfg.upgradeCost} 💰)`}</button>`
        : `<button type="button" disabled>Макс. уровень</button>`}
  </div>`;

  const mState = line.masterState;
  const mCfg = MASTER_CONFIG[mState.level], nextMCfg = MASTER_CONFIG[mState.level + 1];
  const mHireLvl = MASTER_UNLOCK_LEVEL || 10;
  const mHireUnlocked = curLvl >= mHireLvl, mUpUnlocked = nextMCfg && curLvl >= (nextMCfg.unlockLevel || 1);
  staffHtml += `<div class="shop-item"><div><b>📋 Мастер цеха (${mState.hired ? `${mState.level} lvl` : `с ${mHireLvl} ур.`})</b><p>Автозапуск свободных постов линии</p></div>
    ${!mState.hired
      ? `<button type="button" id="shop-hire-master" ${!mHireUnlocked || money < MASTER_HIRE_COST ? "disabled" : ""}>${!mHireUnlocked ? `🔒 С ${mHireLvl} ур.` : `Нанять (${MASTER_HIRE_COST} 💰)`}</button>`
      : mState.level < 4
        ? `<button type="button" id="shop-up-master" ${!mUpUnlocked || money < mCfg.upgradeCost ? "disabled" : ""}>${!mUpUnlocked ? `🔒 С ${nextMCfg.unlockLevel} ур.` : `Улучшить (${mCfg.upgradeCost} 💰)`}</button>`
        : `<button type="button" disabled>Макс. уровень</button>`}
  </div>`;

  staffContainer.innerHTML = staffHtml;
  staffContainer.querySelectorAll("button[data-hire-w]").forEach(btn => btn.addEventListener("click", () => hireWorker(Number(btn.dataset.hireW), line.id)));
  staffContainer.querySelector("#shop-hire-master")?.addEventListener("click", () => hireMaster(line.id));
  staffContainer.querySelector("#shop-up-master")?.addEventListener("click", () => upgradeMaster(line.id));
  staffContainer.querySelector("#shop-hire-foreman")?.addEventListener("click", () => hireForeman(line.id));
  staffContainer.querySelector("#shop-up-foreman")?.addEventListener("click", () => upgradeForeman(line.id));
}

function renderShopModelsTab(curLvl) {
  const modelsContainer = document.getElementById("shopModelsSection");
  if (!modelsContainer) return;

  const workshopEntries = [
    ...WORKSHOPS_CONFIG.map(ws => {
      const m = TRACTOR_MODELS[ws.modelId];
      return {
        id: ws.id, unlockLevel: m.unlockLevel, cost: m.lineUnlockCost,
        title: `🚜 ${m.name} — ${m.subtitle}`,
        desc: `Цена машины: ${m.sellPrice} 💰 • Требуется: ${m.unlockLevel} ур. (сейчас ${curLvl} ур.)`,
        isOpen: Boolean(lines[ws.id]?.unlocked), isRetrofit: false
      };
    }),
    {
      id: "retrofit", unlockLevel: RETROFIT_CONFIG.unlockLevel, cost: RETROFIT_CONFIG.unlockCost,
      title: `🔧 ${RETROFIT_CONFIG.name}`,
      desc: `Установка ковшей, отвалов и лебёдок • Требуется: ${RETROFIT_CONFIG.unlockLevel} ур. (сейчас ${curLvl} ур.)`,
      isOpen: Boolean(retrofitShop?.unlocked), isRetrofit: true
    }
  ].sort((a, b) => a.unlockLevel - b.unlockLevel);

  modelsContainer.innerHTML = workshopEntries.map(item => {
    const lvlOk = curLvl >= item.unlockLevel, canBuy = lvlOk && money >= item.cost;
    const btnHtml = item.isOpen
      ? `<button type="button" data-switch-ws="${item.id}">${activeWorkshopId === item.id ? "Активен" : "Перейти"}</button>`
      : item.isRetrofit
        ? `<button type="button" id="unlock-retrofit-btn" ${canBuy ? "" : "disabled"}>${!lvlOk ? `🔒 С ${item.unlockLevel} ур.` : `Открыть (${item.cost} 💰)`}</button>`
        : `<button type="button" data-unlock-ws="${item.id}" ${canBuy ? "" : "disabled"}>${!lvlOk ? `🔒 С ${item.unlockLevel} ур.` : `Открыть (${item.cost} 💰)`}</button>`;
    return `<div class="shop-item"><div><b>${item.title}</b><p>${item.desc}</p></div>${btnHtml}</div>`;
  }).join("");

  modelsContainer.querySelectorAll("button[data-switch-ws]").forEach(btn => btn.addEventListener("click", () => { switchWorkshop(btn.dataset.switchWs); closeAllModals(); }));
  modelsContainer.querySelectorAll("button[data-unlock-ws]").forEach(btn => btn.addEventListener("click", () => unlockWorkshopLine(btn.dataset.unlockWs)));
  modelsContainer.querySelector("#unlock-retrofit-btn")?.addEventListener("click", unlockRetrofitShop);
}
/* ================= 4. ВКЛАДКА «РАЗВИТИЕ» И ГЛАВНЫЙ РЕНДЕР МАГАЗИНА ================= */
function renderShopEquipTab(line, model, curLvl, tutStep) {
  const equipContainer = document.getElementById("shopEquipSection");
  if (!equipContainer) return;

  const excLvl = incomeState?.excursionLevel || 0, nextExc = EXCURSION_CONFIG[excLvl + 1], curExc = EXCURSION_CONFIG[excLvl], excReqLvl = nextExc ? (nextExc.unlockLevel || 1) : 999;
  const srvLvl = incomeState?.serviceLevel || 0, nextSrv = SERVICE_CENTER_CONFIG.levels[srvLvl + 1], curSrv = SERVICE_CENTER_CONFIG.levels[srvLvl], srvReqLvl = nextSrv ? (nextSrv.unlockLevel || 1) : 999;
  const eq = line.equipment;
  const craneCfg = CRANE_CONFIG[eq.craneLevel], nextCrane = CRANE_CONFIG[eq.craneLevel + 1], craneReqLvl = nextCrane ? (nextCrane.unlockLevel || 1) : 999;
  const trolleyCfg = TROLLEY_CONFIG[eq.trolleyLevel], nextTrolley = TROLLEY_CONFIG[eq.trolleyLevel + 1], trolleyReqLvl = nextTrolley ? (nextTrolley.unlockLevel || 1) : 999;
  const rackCfg = RACK_CONFIG[eq.rackLevel], nextRack = RACK_CONFIG[eq.rackLevel + 1], rackReqLvl = nextRack ? (nextRack.unlockLevel || 1) : 999;
  const whLvl = Math.max(1, ...Object.values(lines).map(l => l.equipment?.warehouseLevel || 1));
  const whCfg = WAREHOUSE_CONFIG[whLvl], nextWh = WAREHOUSE_CONFIG[whLvl + 1], whReqLvl = nextWh ? (nextWh.unlockLevel || 1) : 999;

  const wear = Math.round(eq.wear || 0);
  const maintCost = wear >= 100 ? getUnplannedMaintCost(line.id) : PLANNED_MAINT_COST;
  const lockOtherEquip = tutStep === 1, pulseServiceBtn = tutStep === 1 && srvLvl === 0;

  const items = [
    { reqLvl: 0, html: `<div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}"><div><b>🛠️ Техническое обслуживание (${model.name})</b><p>Текущий износ линии: ${wear}%</p></div><button type="button" id="maint-line-btn" ${wear === 0 || money < maintCost ? "disabled" : ""}>Провести ТО (${maintCost} 💰)</button></div>` },
    { reqLvl: srvReqLvl, html: `<div class="shop-item"><div><b>🏢 Сервисный центр СВТЗ (${srvLvl}/4 lvl)</b><p>${srvLvl > 0 ? `${curSrv.name}: +${getServiceCenterPayout()} 💰 / 30с` : "Пассивный доход каждые 30 сек."} • ${nextSrv ? `След. ур.: с ${srvReqLvl} ур.` : "Макс."}</p></div>${nextSrv ? `<button type="button" id="up-service-btn" class="${pulseServiceBtn ? "tut-pulse-target" : ""}" ${curLvl < srvReqLvl || money < nextSrv.cost ? "disabled" : ""}>${curLvl < srvReqLvl ? `🔒 С ${srvReqLvl} ур.` : `${srvLvl === 0 ? "Открыть" : "Улучшить"} (${nextSrv.cost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}</div>` },
    { reqLvl: excReqLvl, html: `<div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}"><div><b>🎟️ Промышленные экскурсии (${excLvl}/4 lvl)</b><p>${excLvl > 0 ? `${curExc.name}: +${getExcursionPayout()} 💰` : "Доход от экскурсий по цеху"} • ${nextExc ? `След. ур.: с ${excReqLvl} ур.` : "Макс."}</p></div>${nextExc ? `<button type="button" id="up-excursion-btn" ${curLvl < excReqLvl || money < nextExc.cost ? "disabled" : ""}>${curLvl < excReqLvl ? `🔒 С ${excReqLvl} ур.` : `${excLvl === 0 ? "Открыть" : "Улучшить"} (${nextExc.cost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}</div>` },
    { reqLvl: rackReqLvl, html: `<div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}"><div><b>🗄️ ${rackCfg.name} (${eq.rackLevel}/4 lvl)</b><p>Стеллажи: ${rackCfg.capacity} дет. • ${nextRack ? `След.: с ${rackReqLvl} ур.` : "Макс."}</p></div>${nextRack ? `<button type="button" id="up-rack-btn" ${curLvl < rackReqLvl || money < rackCfg.upgradeCost ? "disabled" : ""}>${curLvl < rackReqLvl ? `🔒 С ${rackReqLvl} ур.` : `Улучшить (${rackCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}</div>` },
    { reqLvl: trolleyReqLvl, html: `<div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}"><div><b>🚃 ${trolleyCfg.name} (${eq.trolleyLevel}/4 lvl)</b><p>Скорость тележек • ${nextTrolley ? `След.: с ${trolleyReqLvl} ур.` : "Макс."}</p></div>${nextTrolley ? `<button type="button" id="up-trolley-btn" ${curLvl < trolleyReqLvl || money < trolleyCfg.upgradeCost ? "disabled" : ""}>${curLvl < trolleyReqLvl ? `🔒 С ${trolleyReqLvl} ур.` : `Улучшить (${trolleyCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}</div>` },
    { reqLvl: craneReqLvl, html: `<div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}"><div><b>🏗️ ${craneCfg.name} (${eq.craneLevel}/4 lvl)</b><p>Скорость кран-балки • ${nextCrane ? `След.: с ${craneReqLvl} ур.` : "Макс."}</p></div>${nextCrane ? `<button type="button" id="up-crane-btn" ${curLvl < craneReqLvl || money < craneCfg.upgradeCost ? "disabled" : ""}>${curLvl < craneReqLvl ? `🔒 С ${craneReqLvl} ур.` : `Улучшить (${craneCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}</div>` },
    { reqLvl: whReqLvl, html: `<div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}"><div><b>🏭 ${whCfg.name} (${whLvl}/4 lvl)</b><p>Склад техники: ${whCfg.capacity} маш. • ${nextWh ? `След.: с ${whReqLvl} ур.` : "Макс."}</p></div>${nextWh ? `<button type="button" id="up-wh-btn" ${curLvl < whReqLvl || money < whCfg.upgradeCost ? "disabled" : ""}>${curLvl < whReqLvl ? `🔒 С ${whReqLvl} ур.` : `Улучшить (${whCfg.upgradeCost} 💰)`}</button>` : `<button type="button" disabled>Макс.</button>`}</div>` }
  ].sort((a, b) => a.reqLvl - b.reqLvl);

  const rndHtml = (typeof RND_UPGRADES_CONFIG !== "undefined" && typeof rndUpgrades !== "undefined")
    ? `<div class="section-subtitle">🔬 Фонд модернизации НИОКР (Инвестиции в завод)</div>` +
      Object.values(RND_UPGRADES_CONFIG).map(cfg => {
        const lvl = rndUpgrades[cfg.id] || 0, isMax = lvl >= cfg.maxLevel;
        const reqLvl = isMax ? 0 : (cfg.unlockLevels[lvl] || 1), cost = isMax ? 0 : (cfg.costs[lvl] || 10000);
        return `<div class="shop-item ${lockOtherEquip ? "tut-locked" : ""}"><div><b>${cfg.name} (${lvl}/${cfg.maxLevel} ур.)</b><p>${cfg.desc}${!isMax ? ` • След. ур.: с ${reqLvl} ур.` : ""}</p></div>${isMax ? `<button type="button" disabled>Макс. ур.</button>` : `<button type="button" data-buy-rnd="${cfg.id}" ${curLvl < reqLvl || money < cost ? "disabled" : ""}>${curLvl < reqLvl ? `🔒 С ${reqLvl} ур.` : `Изучить (${cost.toLocaleString("ru-RU")} 💰)`}</button>`}</div>`;
      }).join("") : "";

  equipContainer.innerHTML = items.map(it => it.html).join("") + rndHtml;
  equipContainer.querySelectorAll("button[data-buy-rnd]").forEach(btn => btn.addEventListener("click", () => buyRndUpgrade(btn.dataset.buyRnd)));
  equipContainer.querySelector("#up-excursion-btn")?.addEventListener("click", upgradeExcursion);
  equipContainer.querySelector("#up-service-btn")?.addEventListener("click", upgradeServiceCenter);
  equipContainer.querySelector("#up-crane-btn")?.addEventListener("click", () => upgradeCrane(line.id));
  equipContainer.querySelector("#up-trolley-btn")?.addEventListener("click", () => upgradeTrolley(line.id));
  equipContainer.querySelector("#up-rack-btn")?.addEventListener("click", () => upgradeRack(line.id));
  equipContainer.querySelector("#up-wh-btn")?.addEventListener("click", upgradeWarehouse);
  equipContainer.querySelector("#maint-line-btn")?.addEventListener("click", () => serviceLineEquipment(line.id));
}

function renderShopModal() {
  const line = getLine();
  const targetLineId = activeWorkshopId === "retrofit" ? "line-1" : line.id;
  const model = getLineModel(targetLineId);
  const tutActive = typeof isTutorialActive === "function" && isTutorialActive();
  const tutStep = tutActive ? tutorialState.step : -1;
  const curLvl = playerProfile.level || 1;

  const tabParts = document.getElementById("shopPartsTab"), tabStaff = document.getElementById("shopStaffTab");
  const tabModels = document.getElementById("shopModelsTab"), tabEquip = document.getElementById("shopEquipTab");
  if (tabParts && tabStaff && tabModels && tabEquip) {
    tabParts.classList.toggle("tut-locked", tutActive && tutStep === 1);
    tabParts.classList.toggle("tut-pulse-target", tutActive && tutStep === 2);
    tabStaff.classList.toggle("tut-locked", tutActive && tutStep <= 2);
    tabModels.classList.toggle("tut-locked", tutActive && tutStep <= 2);
    tabEquip.classList.toggle("tut-locked", tutActive && tutStep <= 2);
    tabEquip.classList.toggle("tut-pulse-target", tutActive && tutStep === 1);
  }

  renderShopPartsTab(line, targetLineId, model, tutStep);
  renderShopStaffTab(line, curLvl);
  renderShopModelsTab(curLvl);
  renderShopEquipTab(line, model, curLvl, tutStep);
  if (typeof renderBoostersAndBankTabs === "function") renderBoostersAndBankTabs();
}
/* ================= 5. ОТРИСОВКА ВКЛАДОК «⚡ БУСТЕРЫ И VIP» И «🏦 ГОСБАНК» ================= */
function renderBoostersAndBankTabs() {
  const now = performance.now();
  const boostersSec = document.getElementById("shopBoostersSection");
  if (boostersSec && typeof BOOSTERS_CONFIG !== "undefined" && typeof VIP_UPGRADES_CONFIG !== "undefined") {
    const bList = Object.values(BOOSTERS_CONFIG).map(b => {
      const remMs = typeof getBoosterRemainingMs === "function" ? getBoosterRemainingMs(b.id, now) : 0;
      const statusTxt = remMs > 0 ? `<span style="color:var(--accent-success-light);"> • Активен: ${formatTime(remMs)}</span>` : "";
      return `
        <div class="shop-item">
          <div><b>${b.icon} ${b.name}${statusTxt}</b><p>${b.desc}</p></div>
          <div style="display:flex; gap:5px; flex-shrink:0;">
            <button type="button" class="secondary-btn" data-booster-ad="${b.id}">📺 Реклама</button>
            <button type="button" data-booster-cherv="${b.id}" ${(chervontsy || 0) < b.chervontsyCost ? "disabled" : ""} style="border-color:var(--gold-money); color:var(--gold-money);">${b.chervontsyCost} 🪙</button>
          </div>
        </div>`;
    }).join("");

    const vList = Object.values(VIP_UPGRADES_CONFIG).map(v => {
      const owned = Boolean(vipUpgrades && vipUpgrades[v.id]);
      return `
        <div class="shop-item" style="${owned ? "border-color:var(--accent-success-light);" : ""}">
          <div><b>${v.icon} ${v.name}</b><p>${v.desc}</p></div>
          ${owned ? `<button type="button" disabled style="color:var(--accent-success-light);">✅ Активно</button>` : `<button type="button" data-buy-vip="${v.id}" ${(chervontsy || 0) < v.cost ? "disabled" : ""} style="border-color:var(--gold-money); color:var(--gold-money);">${v.cost} 🪙</button>`}
        </div>`;
    }).join("");

    boostersSec.innerHTML = `<div class="section-subtitle">⚡ Временные бустеры (Реклама или Червонцы)</div>${bList}<div class="section-subtitle">⭐ Постоянные VIP-улучшения (навсегда)</div>${vList}`;
    boostersSec.querySelectorAll("[data-booster-ad]").forEach(btn => btn.addEventListener("click", () => triggerHybridBooster(btn.dataset.boosterAd, "ad")));
    boostersSec.querySelectorAll("[data-booster-cherv]").forEach(btn => btn.addEventListener("click", () => triggerHybridBooster(btn.dataset.boosterCherv, "chervontsy")));
    boostersSec.querySelectorAll("[data-buy-vip]").forEach(btn => btn.addEventListener("click", () => buyVipUpgrade(btn.dataset.buyVip)));
  }

  const bankSec = document.getElementById("shopBankSection");
  if (bankSec && typeof BANK_AD_PACKS_CONFIG !== "undefined") {
    if (typeof ensureDailyAdLimitsReset === "function") ensureDailyAdLimitsReset();
    const baseHour = typeof getBankHourlyBaseline === "function" ? getBankHourlyBaseline() : 600;
    const hasPlatformIap = typeof window.purchasePlatformIap === "function";

    const adHtml = BANK_AD_PACKS_CONFIG.map(p => {
      const used = (dailyAdLimits && dailyAdLimits[p.id]) || 0;
      const left = Math.max(0, p.dailyLimit - used);
      const hint = p.hoursOfflineReward > 0 ? `Пополнение бюджета на +${Math.round(baseHour * p.hoursOfflineReward).toLocaleString("ru-RU")} 💰` : p.desc;
      return `<div class="shop-item"><div><b>${p.icon} ${p.name} (${used}/${p.dailyLimit} сегодня)</b><p>${hint}</p></div><button type="button" data-bank-ad="${p.id}" ${left <= 0 ? "disabled" : ""}>${left > 0 ? `📺 Смотреть (${left})` : "✅ Лимит"}</button></div>`;
    }).join("");

    const exchHtml = (BANK_EXCHANGE_PACKS_CONFIG || []).map(p => {
      const cash = Math.round(baseHour * p.hoursOfflineReward);
      const badge = p.badge ? ` <span style="color:var(--accent-success-light);">[${p.badge}]</span>` : "";
      return `<div class="shop-item"><div><b>${p.icon} ${p.name}${badge}</b><p>В бюджет завода: <b>+${cash.toLocaleString("ru-RU")} 💰</b> (${p.hoursOfflineReward} ч дохода)</p></div><button type="button" data-bank-exch="${p.id}" ${(chervontsy || 0) < p.chervontsyCost ? "disabled" : ""} style="border-color:var(--gold-money); color:var(--gold-money);">${p.chervontsyCost} 🪙</button></div>`;
    }).join("");

    const iapHtml = hasPlatformIap
      ? (BANK_IAP_PACKS_CONFIG || []).map(p => {
          const badge = p.badge ? ` <span style="background:var(--accent-success); color:var(--accent-success-text); padding:1px 5px; border-radius:4px; font-size:10px;">${p.badge}</span>` : "";
          return `<div class="shop-item"><div><b>${p.icon} ${p.name} — <span style="color:var(--gold-money);">${p.chervontsyAmount} 🪙</span>${badge}</b><p>Мгновенное пополнение казны Золотых Червонцев</p></div><button type="button" data-bank-iap="${p.id}">${p.priceLabel}</button></div>`;
        }).join("")
      : "";

    const iapSectionHtml = hasPlatformIap ? `<div class="section-subtitle">💎 Пополнение червонцев</div>${iapHtml}` : "";
    bankSec.innerHTML = `<div class="section-subtitle">📺 Субсидии за рекламу (до 00:00)</div>${adHtml}<div class="section-subtitle">🪙 Обмен червонцев на бюджет</div>${exchHtml}${iapSectionHtml}`;
    bankSec.querySelectorAll("[data-bank-ad]").forEach(btn => btn.addEventListener("click", () => claimBankAdPack(btn.dataset.bankAd)));
    bankSec.querySelectorAll("[data-bank-exch]").forEach(btn => btn.addEventListener("click", () => buyBankExchangePack(btn.dataset.bankExch)));
    if (hasPlatformIap) {
      bankSec.querySelectorAll("[data-bank-iap]").forEach(btn => btn.addEventListener("click", () => buyBankIapPack(btn.dataset.bankIap)));
    }
  }
}
