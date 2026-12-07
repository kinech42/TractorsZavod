/* ================= 1. ЭКРАН ПРИВЕТСТВИЯ И СОЗДАНИЕ ПРОФИЛЯ ДИРЕКТОРА ================= */
function openWelcomeScreen() {
  const modal = document.getElementById("welcomeModal");
  const nickInput = document.getElementById("welcomeNickInput");
  const avatarGrid = document.getElementById("welcomeAvatarGrid");
  const mottoList = document.getElementById("welcomeMottoList");
  if (!modal || !nickInput || !avatarGrid || !mottoList) return;

  let draftNick = playerProfile.nickname || "Директор ЧТМЗ";
  let draftAvatar = playerProfile.avatar || DIRECTOR_AVATARS[0];
  let draftMotto = playerProfile.motto || FACTORY_MOTTOS[0];

  nickInput.value = draftNick;

  const renderChoices = () => {
    avatarGrid.innerHTML = DIRECTOR_AVATARS.map(av =>
      `<button type="button" class="avatar-choice-btn ${draftAvatar === av ? "selected" : ""}" data-av="${av}">${av}</button>`
    ).join("");

    mottoList.innerHTML = FACTORY_MOTTOS.map((m, idx) =>
      `<button type="button" class="motto-choice-btn ${draftMotto === m ? "selected" : ""}" data-motto-idx="${idx}">«${m}»</button>`
    ).join("");

    avatarGrid.querySelectorAll("button[data-av]").forEach(btn => {
      btn.addEventListener("click", () => { draftAvatar = btn.dataset.av; renderChoices(); });
    });
    mottoList.querySelectorAll("button[data-motto-idx]").forEach(btn => {
      btn.addEventListener("click", () => { draftMotto = FACTORY_MOTTOS[Number(btn.dataset.mottoIdx)]; renderChoices(); });
    });
  };

  renderChoices();

  document.getElementById("randomNickBtn").onclick = () => {
    draftNick = RANDOM_DIRECTOR_NICKS[Math.floor(Math.random() * RANDOM_DIRECTOR_NICKS.length)];
    nickInput.value = draftNick;
  };

  document.getElementById("startShiftBtn").onclick = () => {
    const cleanNick = (nickInput.value || "").trim().slice(0, 20) || "Директор ЧТМЗ";
    playerProfile.nickname = cleanNick;
    playerProfile.avatar = draftAvatar;
    playerProfile.motto = draftMotto;
    playerProfile.profileCreated = true;
    modal.hidden = true;
    if (typeof playFactorySound === "function") playFactorySound("hire");
    showMessage(`🎖️ ${cleanNick} заступил на смену! Девиз: «${draftMotto}»`);
    render();
    if (typeof openOfflineReportModal === "function") openOfflineReportModal();
  };

  modal.hidden = false;
  if (typeof updateHudBadges === "function") updateHudBadges();
}

/* ================= 2. ЛИЧНОЕ ДЕЛО ДИРЕКТОРА (ПРОФИЛЬ, ТАБЕЛЬ 30 ДН., СТАТИСТИКА, ДОСТИЖЕНИЯ) ================= */
function renderProfileModal() {
  const mainSec = document.getElementById("profMainSection");
  const statsSec = document.getElementById("profStatsSection");
  const achSec = document.getElementById("profAchSection");
  if (!mainSec || !statsSec || !achSec) return;

  const title = typeof getDirectorTitle === "function" ? getDirectorTitle(playerProfile.level) : "Директор ЧТМЗ";
  const vetBonusPct = typeof getVeteranIncomeMultiplier === "function" ? Math.round((getVeteranIncomeMultiplier(playerProfile.level) - 1) * 100) : 0;
  const attBonusPct = typeof retentionState !== "undefined" && retentionState ? (retentionState.permRevenueBonusPct || 0) : 0;
  const maxLvl = PLAYER_LEVEL_CONFIG.maxLevel || 100;
  const nextLvl = Math.min(maxLvl, playerProfile.level + 1);
  const reward = typeof getLevelRewardPreview === "function" ? getLevelRewardPreview(nextLvl) : null;

  mainSec.innerHTML = `
    <div class="profile-hero-banner">
      <div class="profile-hero-avatar">${playerProfile.avatar}</div>
      <div>
        <b>${playerProfile.nickname} • ${playerProfile.level} ур.</b>
        <p>${title}${vetBonusPct > 0 ? ` • Ветеран: +${vetBonusPct}%` : ""}${attBonusPct > 0 ? ` • Табель: +${attBonusPct}%` : ""}</p>
        <p class="profile-motto-quote">«${playerProfile.motto}»</p>
      </div>
    </div>
    <div class="worker-block">
      <b>📊 Опыт директора: ${playerProfile.xp} / ${playerProfile.nextLevelXp} XP</b>
      <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${Math.min(100, Math.round((playerProfile.xp / Math.max(1, playerProfile.nextLevelXp)) * 100))}%"></div></div>
      ${playerProfile.level >= maxLvl
        ? `<p style="color:#52d681">🏆 Достигнут максимальный 100-й уровень легенды ЧТМЗ!</p>`
        : reward ? `
          <p style="color:#ffd97d; margin-top:6px;"><b>🎁 Награда за ${nextLvl} уровень${reward.isMilestone ? " (Юбилейный!)" : ""}:</b></p>
          <p>• Премия фонда развития: <b>+${reward.moneyReward} 💰</b></p>
          <p>• На склад деталей: <b>${reward.partName} (${reward.partQty} шт.)</b></p>
          ${reward.unlocks.length > 0 ? `<p style="color:#7ee09e">• Новые открытия: <b>${reward.unlocks.join(", ")}</b></p>` : ""}
        ` : ""}
    </div>

    <button type="button" id="edit-profile-btn" class="secondary-btn">✏️ Изменить ник, аватарку или девиз</button>
  `;

  mainSec.querySelector("#edit-profile-btn")?.addEventListener("click", () => {
    document.getElementById("profileModal").hidden = true;
    openWelcomeScreen();
  });

  if (typeof renderAttendanceTab === "function") {
    renderAttendanceTab();
  }

  const checks = stats.otkChecks || 0, clean = stats.otkClean || 0;
  const cleanPercent = checks > 0 ? Math.round((clean / checks) * 100) : 100;
  const netProfit = (stats.totalRevenue || 0) + (stats.totalIncomeEarned || 0) - (stats.moneySpent || 0);

  statsSec.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><p>Выпущено машин</p><div class="stat-value">${stats.totalBuilt || 0} шт.</div></div>
      <div class="stat-card"><p>Продано / сдано</p><div class="stat-value">${stats.totalSold || 0} шт.</div></div>
      <div class="stat-card"><p>Дооснащено спецтехники</p><div class="stat-value">${stats.totalRetrofitted || 0} шт.</div></div>
      <div class="stat-card"><p>Контрактов закрыто</p><div class="stat-value">${stats.contractsDone || 0}</div></div>
      <div class="stat-card"><p>Выручка от продаж</p><div class="stat-value">${stats.totalRevenue || 0} 💰</div></div>
      <div class="stat-card"><p>Доход Income</p><div class="stat-value">${stats.totalIncomeEarned || 0} 💰</div></div>
      <div class="stat-card"><p>Затраты завода</p><div class="stat-value">${stats.moneySpent || 0} 💰</div></div>
      <div class="stat-card"><p>Чистая прибыль</p><div class="stat-value">${netProfit} 💰</div></div>
      <div class="stat-card"><p>Проверок ОТК</p><div class="stat-value">${checks}</div></div>
      <div class="stat-card"><p>Сборка без брака</p><div class="stat-value">${cleanPercent}%</div></div>
      <div class="stat-card"><p>Устранено поломок</p><div class="stat-value">${stats.repairsDone || 0}</div></div>
      <div class="stat-card"><p>Проведено ТО</p><div class="stat-value">${stats.maintDone || 0}</div></div>
    </div>
  `;

  const tierBadges = ["Без ранга", "🥉 Бронза", "🥈 Серебро", "🥇 Золото", "💎 Платина"];
  achSec.innerHTML = ACHIEVEMENTS_CONFIG.map(ach => {
    const val = stats[ach.statKey] || 0;
    const tier = achievementsState[ach.id] || 0;
    const isMax = tier >= 4;
    const nextTarget = isMax ? ach.tiers[3] : ach.tiers[tier];
    const nextReward = isMax ? 0 : ach.rewards[tier];
    const pct = Math.min(100, Math.round((val / Math.max(1, nextTarget)) * 100));

    return `
      <div class="ach-card ${isMax ? "tier-max" : ""}">
        <div class="ach-header">
          <b>${ach.icon} ${ach.name}</b>
          <span style="color:#ffd97d; font-size:11px; font-weight:bold;">${tierBadges[tier]}</span>
        </div>
        <p style="margin:0; font-size:11px; color:#b8c6ce;">${ach.desc}</p>
        <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
        <div style="display:flex; justify-content:space-between; font-size:11px; color:#9eb0b8;">
          <span>Прогресс: <b>${val} / ${nextTarget}</b></span>
          <span>${isMax ? "✅ Все ранги получены!" : `След. награда: +${nextReward} 💰`}</span>
        </div>
      </div>
    `;
  }).join("");
}
/* ================= 3. ОТРИСОВКА СКЛАДА ГОТОВОЙ ТЕХНИКИ И ДЕТАЛЕЙ ================= */
function renderWarehouseModal() {
  const trSec = document.getElementById("whTractorsSection");
  const partsSec = document.getElementById("whPartsSection");
  if (!trSec || !partsSec) return;

  const tutStep10 = typeof isTutorialActive === "function" && isTutorialActive() && tutorialState.step === 9;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  const attMult = typeof getAttendanceRevenueMultiplier === "function" ? getAttendanceRevenueMultiplier() : 1;

  if (warehouseTractors.length === 0) {
    trSec.innerHTML = `<p>На складе пока нет готовых тракторов.</p>`;
  } else {
    trSec.innerHTML = warehouseTractors.map((tr, idx) => {
      const m = TRACTOR_MODELS[tr.modelId] || TRACTOR_MODELS["chlmz-310"];
      const fAtt = tr.frontAttachment ? ATTACHMENTS_CONFIG[tr.frontAttachment]?.shortName : null;
      const rAtt = tr.rearAttachment ? ATTACHMENTS_CONFIG[tr.rearAttachment]?.shortName : null;
      const attBadge = (fAtt || rAtt) ? ` [${[fAtt, rAtt].filter(Boolean).join(" + ")}]` : "";
      const finalPrice = Math.round(tr.sellPrice * vetMult * attMult);
      return `
        <div class="shop-item">
          <div>
            <b>🚜 ${m.name} #${tr.id}${attBadge}</b>
            <p>Цена продажи: ${finalPrice} 💰 ${tr.perfectOtk ? "• ⭐ Идеальный ОТК" : ""}</p>
          </div>
          <button type="button" class="${tutStep10 ? "tut-pulse-target" : ""}" data-sell-tr="${idx}">Продать (${finalPrice} 💰)</button>
        </div>
      `;
    }).join("");

    trSec.querySelectorAll("button[data-sell-tr]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.sellTr);
        const tr = warehouseTractors[idx];
        if (!tr) return;
        const finalPrice = Math.round(tr.sellPrice * vetMult * attMult);
        money += finalPrice;
        stats.totalSold = (stats.totalSold || 0) + 1;
        stats.totalRevenue = (stats.totalRevenue || 0) + finalPrice;
        const sellXp = Math.round((tr.xpReward || 60) * (1 - PLAYER_LEVEL_CONFIG.buildXpShare));
        warehouseTractors.splice(idx, 1);
        if (typeof playFactorySound === "function") playFactorySound("coin");
        addPlayerXp(sellXp, `💰 Трактор #${tr.id} продан за ${finalPrice} 💰 (+${sellXp} XP)!`);
        if (typeof checkAchievements === "function") checkAchievements();
        render();
      });
    });
  }

  const allPartsHtml = Object.entries(partsCatalog).map(([id, p]) => {
    return `<div class="shop-item"><div><b>${p.icon} ${p.name}</b></div><div><b>${warehouseParts[id] || 0} шт.</b></div></div>`;
  }).join("");

  const allAttHtml = (retrofitShop?.unlocked && typeof ATTACHMENTS_CONFIG !== "undefined")
    ? Object.values(ATTACHMENTS_CONFIG).map(a => `<div class="shop-item"><div><b>${a.icon} ${a.name}</b></div><div><b>${warehouseAttachments[a.id] || 0} шт.</b></div></div>`).join("")
    : "";

  partsSec.innerHTML = allPartsHtml + allAttHtml;
}

/* ================= 4. ОТРИСОВКА БИРЖИ КОНТРАКТОВ, ГОСЗАКАЗОВ И ПЛАНА ДНЯ ================= */
function renderContractsModal() {
  const activeSec = document.getElementById("activeContractsSection");
  const availSec = document.getElementById("availableContractsSection");
  if (!activeSec || !availSec) return;

  const now = performance.now();
  const contractBonus = typeof getExcursionContractBonus === "function" ? getExcursionContractBonus() : 0;
  const vetMult = typeof getVeteranIncomeMultiplier === "function" ? getVeteranIncomeMultiplier() : 1;
  const attMult = typeof getAttendanceRevenueMultiplier === "function" ? getAttendanceRevenueMultiplier() : 1;
  const totalMult = (1 + contractBonus) * vetMult * attMult;
  const sellShare = 1 - (PLAYER_LEVEL_CONFIG.buildXpShare || 0.3);

  if (contractsState.active.length === 0) {
    activeSec.innerHTML = `<p>Нет активных контрактов. Выберите заказ ниже.</p>`;
  } else {
    activeSec.innerHTML = contractsState.active.map(c => {
      const m = TRACTOR_MODELS[c.modelId] || TRACTOR_MODELS["chlmz-310"];
      const reqText = [c.reqFront ? ATTACHMENTS_CONFIG[c.reqFront]?.shortName : null, c.reqRear ? ATTACHMENTS_CONFIG[c.reqRear]?.shortName : null].filter(Boolean).join(" + ");
      const finalReward = Math.round(c.reward * totalMult);
      const unitPay = Math.round((c.unitReward || Math.round(c.reward / Math.max(1, c.qty))) * totalMult);
      const finalXp = Math.round((c.xpReward || 100) * sellShare);
      const timeLeftHtml = c.expiresAt > 0 ? ` • ⏳ <b>${formatTime(Math.max(0, c.expiresAt - now))}</b>` : "";
      const canDeliver = warehouseTractors.some(t =>
        t.modelId === c.modelId &&
        (!c.reqFront || t.frontAttachment === c.reqFront) &&
        (!c.reqRear || t.rearAttachment === c.reqRear)
      );
      return `
        <div class="shop-item">
          <div>
            <b>${c.type === "state" ? "🏛️" : "📑"} ${c.customer}</b>
            <p>Требуется: <b>${m.name}${reqText ? ` [${reqText}]` : ""}</b> (${c.delivered}/${c.qty}) • Итого: <b>${finalReward} 💰</b> (${unitPay} 💰/шт.) • <b>+${finalXp} XP</b>${timeLeftHtml}</p>
          </div>
          <div style="display:flex; gap:4px;">
            <button type="button" data-fulfill-c="${c.id}" ${canDeliver ? "" : "disabled"}>Сдать</button>
            <button type="button" class="secondary-btn" data-cancel-c="${c.id}">✕</button>
          </div>
        </div>
      `;
    }).join("");

    activeSec.querySelectorAll("button[data-fulfill-c]").forEach(btn => btn.addEventListener("click", () => fulfillContract(btn.dataset.fulfillC)));
    activeSec.querySelectorAll("button[data-cancel-c]").forEach(btn => btn.addEventListener("click", () => cancelContract(btn.dataset.cancelC)));
  }

  availSec.innerHTML = contractsState.available.map(c => {
    const m = TRACTOR_MODELS[c.modelId] || TRACTOR_MODELS["chlmz-310"];
    const reqText = [c.reqFront ? ATTACHMENTS_CONFIG[c.reqFront]?.shortName : null, c.reqRear ? ATTACHMENTS_CONFIG[c.reqRear]?.shortName : null].filter(Boolean).join(" + ");
    const finalReward = Math.round(c.reward * totalMult);
    const unitPay = Math.round((c.unitReward || Math.round(c.reward / Math.max(1, c.qty))) * totalMult);
    const finalXp = Math.round((c.xpReward || 100) * sellShare);
    const termText = c.expiresAt > 0 ? ` • ⏳ Срочный (${formatTime(Math.max(0, c.expiresAt - now))})` : "";
    return `
      <div class="shop-item">
        <div>
          <b>${c.type === "state" ? "🏛️" : "📑"} ${c.customer}</b>
          <p>${m.name}${reqText ? ` [${reqText}]` : ""} × <b>${c.qty} шт.</b> • Оплата: <b>${finalReward} 💰</b> (${unitPay} 💰/шт.) • <b>+${finalXp} XP</b>${termText}</p>
        </div>
        <button type="button" data-accept-c="${c.id}" ${contractsState.active.length >= CONTRACTS_CONFIG.maxActive ? "disabled" : ""}>Взять</button>
      </div>
    `;
  }).join("");

  availSec.querySelectorAll("button[data-accept-c]").forEach(btn => btn.addEventListener("click", () => acceptContract(btn.dataset.acceptC)));

  if (typeof renderDailyQuestsTab === "function") {
    renderDailyQuestsTab();
  }
}
/* ================= 5. ОБНОВЛЕНИЕ ВЕРХНЕГО HUD, ДОХОДА/СЕК И КАРТОЧКИ ОБУЧЕНИЯ ================= */
function updateHudBadges() {
  const isRetrofit = activeWorkshopId === "retrofit";
  const line = getLine();
  const activeTitle = isRetrofit ? "Дооснащение" : getLineModel(line.id).name;

  const hudAvatarEl = document.getElementById("hudAvatar");
  const hudNickEl = document.getElementById("hudNickname");
  const hudLvlBadgeEl = document.getElementById("hudLevelBadge");
  if (hudAvatarEl) hudAvatarEl.textContent = playerProfile.avatar || "👨‍💼";
  if (hudNickEl) hudNickEl.textContent = playerProfile.nickname || "Директор ЧТМЗ";
  if (hudLvlBadgeEl) hudLvlBadgeEl.textContent = `${playerProfile.level} ур.`;

  const profAlertEl = document.getElementById("profileAlertDot");
  if (profAlertEl) {
    profAlertEl.hidden = !(typeof canClaimTodayAttendance === "function" && canClaimTodayAttendance());
  }

  const dailyAlertEl = document.getElementById("contractsAlertDot");
  if (dailyAlertEl) {
    dailyAlertEl.hidden = !(typeof hasClaimableDailyReward === "function" && hasClaimableDailyReward());
  }

  document.getElementById("playerLevelText").textContent = `${playerProfile.xp}/${playerProfile.nextLevelXp} XP`;
  document.getElementById("playerXpFill").style.width = `${Math.min(100, Math.round((playerProfile.xp / Math.max(1, playerProfile.nextLevelXp)) * 100))}%`;

  document.getElementById("money").textContent = money;
  const shopMoneyEl = document.getElementById("shopMoneyBadge");
  if (shopMoneyEl) shopMoneyEl.textContent = money;

  const incPerSec = typeof getTotalIncomePerSecond === "function" ? getTotalIncomePerSecond() : 0;
  const incEl = document.getElementById("incomePerSecText");
  if (incEl) incEl.textContent = `+${incPerSec.toFixed(1)}/с`;

  const soundSettingsBtn = document.getElementById("toggleSoundSettingsBtn");
  if (soundSettingsBtn) soundSettingsBtn.textContent = soundEnabled ? "🔊 Звук цеха: ВКЛЮЧЁН" : "🔇 Звук цеха: ВЫКЛЮЧЕН";

  const musicSettingsBtn = document.getElementById("toggleMusicSettingsBtn");
  if (musicSettingsBtn) musicSettingsBtn.textContent = (typeof musicEnabled === "boolean" && musicEnabled) ? "🎵 Мелодия цеха: ВКЛЮЧЕНА" : "🔇 Мелодия цеха: ВЫКЛЮЧЕНА";

  document.getElementById("warehouseBadge").textContent = `${warehouseTractors.length}/${getWarehouseCapacity()}`;
  document.getElementById("contractsBadge").textContent = `${contractsState.active.length}/${CONTRACTS_CONFIG.maxActive}`;
  document.getElementById("activeWorkshopLabel").textContent = activeTitle;

  const dropdown = document.getElementById("workshopDropdown");
  if (dropdown) {
    const allWorkshops = [
      ...WORKSHOPS_CONFIG.map(w => {
        const m = TRACTOR_MODELS[w.modelId];
        return { id: w.id, level: m.unlockLevel, label: m.name, icon: "🚜", unlocked: Boolean(lines[w.id]?.unlocked) };
      }),
      { id: "retrofit", level: RETROFIT_CONFIG.unlockLevel, label: "Цех дооснащения", icon: "🔧", unlocked: Boolean(retrofitShop?.unlocked) }
    ].sort((a, b) => a.level - b.level);

    dropdown.innerHTML = allWorkshops.map(ws => `
      <button type="button" class="ws-option-btn ${activeWorkshopId === ws.id ? "active" : ""}" data-ws="${ws.id}">
        ${ws.unlocked ? `${ws.icon} ${ws.label}` : `🔒 ${ws.label} (${ws.level} ур.)`}
      </button>
    `).join("");

    dropdown.querySelectorAll("button[data-ws]").forEach(btn => {
      btn.addEventListener("click", () => {
        dropdown.hidden = true;
        const targetId = btn.dataset.ws;
        const isTargetOpen = targetId === "retrofit" ? Boolean(retrofitShop?.unlocked) : Boolean(lines[targetId]?.unlocked);
        if (isTargetOpen) switchWorkshop(targetId);
        else { closeAllModals(); renderShopModal(); selectShopTab(2); document.getElementById("shopModal").hidden = false; }
      });
    });
  }

  const otkBtn = document.getElementById("hudOtkAlertBtn");
  if (otkBtn) otkBtn.hidden = isRetrofit || !hasPendingOtkDefect(line.id);
  const maintBtn = document.getElementById("navMaintBtn");
  if (maintBtn) maintBtn.hidden = isRetrofit || Math.round(line.equipment.wear || 0) < 100;

  const tutCard = document.getElementById("tutorialCard");
  const tutActive = typeof isTutorialActive === "function" && isTutorialActive();
  const welcomeModalEl = document.getElementById("welcomeModal");
  const isWelcomeVisible = Boolean(welcomeModalEl && !welcomeModalEl.hidden) || !playerProfile.profileCreated;
  const hudIds = ["openWarehouseBtn", "openContractsBtn", "workshopMenuBtn", "openShopBtn", "hudOtkAlertBtn", "navMaintBtn"];

  hudIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const allowed = typeof isTutorialHudAllowed === "function" ? isTutorialHudAllowed(id) : true;
    el.classList.toggle("tut-locked", tutActive && !allowed);
    el.classList.remove("tut-pulse-target");
  });

  if (tutCard) {
    if (tutActive && !isWelcomeVisible && TUTORIAL_STEPS[tutorialState.step]) {
      const stepObj = TUTORIAL_STEPS[tutorialState.step];
      tutCard.hidden = false;
      document.getElementById("tutorialStepTitle").textContent = `🎓 ${stepObj.title}`;
      document.getElementById("tutorialMechanicsDesc").textContent = stepObj.mechanics;
      document.getElementById("tutorialActionHint").textContent = stepObj.action;

      if (tutorialState.step === 0) document.getElementById("openShopBtn")?.classList.add("tut-pulse-target");
      if (tutorialState.step === 7) document.getElementById("hudOtkAlertBtn")?.classList.add("tut-pulse-target");
      if (tutorialState.step === 9) {
        document.getElementById("openWarehouseBtn")?.classList.add("tut-pulse-target");
        document.getElementById("openContractsBtn")?.classList.add("tut-pulse-target");
      }
    } else {
      tutCard.hidden = true;
    }
  }
}

function render() {
  updateHudBadges();
  renderPosts();
  if (!document.getElementById("warehouseModal")?.hidden) renderWarehouseModal();
  if (!document.getElementById("contractsModal")?.hidden) renderContractsModal();
  if (!document.getElementById("shopModal")?.hidden) renderShopModal();
  if (!document.getElementById("profileModal")?.hidden) renderProfileModal();
  renderScene();
  updateTimers(performance.now());
  saveGame();
}
