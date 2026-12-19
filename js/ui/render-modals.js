/* ================= 0. ЗАЩИТА ОТ XSS ПРИ ВЫВОДЕ ПОЛЬЗОВАТЕЛЬСКИХ СТРОК ================= */
function escapeHtml(raw) {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ================= 1. ЭКРАН ПРИВЕТСТВИЯ И СОЗДАНИЕ ПРОФИЛЯ ДИРЕКТОРА ================= */
function openWelcomeScreen() {
  const modal = document.getElementById("welcomeModal");
  const nickInput = document.getElementById("welcomeNickInput");
  const avatarGrid = document.getElementById("welcomeAvatarGrid");
  const mottoList = document.getElementById("welcomeMottoList");
  if (!modal || !nickInput || !avatarGrid || !mottoList) return;

  const isCustomAlready = Boolean(playerProfile.customNickVerified) &&
    typeof validatePlayerNickname === "function" &&
    validatePlayerNickname(playerProfile.nickname).ok;
  let draftAvatar = playerProfile.avatar || DIRECTOR_AVATARS[0];
  let draftMotto = playerProfile.motto || FACTORY_MOTTOS[0];

  nickInput.value = isCustomAlready ? playerProfile.nickname : "";
  const randBtn = document.getElementById("randomNickBtn");
  if (randBtn) randBtn.hidden = true;

  const renderChoices = () => {
    avatarGrid.innerHTML = DIRECTOR_AVATARS.map(av =>
      `<button type="button" class="avatar-choice-btn ${draftAvatar === av ? "selected" : ""}" data-av="${escapeHtml(av)}">${escapeHtml(av)}</button>`
    ).join("");

    mottoList.innerHTML = FACTORY_MOTTOS.map((m, idx) =>
      `<button type="button" class="motto-choice-btn ${draftMotto === m ? "selected" : ""}" data-motto-idx="${idx}">«${escapeHtml(m)}»</button>`
    ).join("");

    avatarGrid.querySelectorAll("button[data-av]").forEach(btn => {
      btn.addEventListener("click", () => { draftAvatar = btn.dataset.av; renderChoices(); });
    });
    mottoList.querySelectorAll("button[data-motto-idx]").forEach(btn => {
      btn.addEventListener("click", () => { draftMotto = FACTORY_MOTTOS[Number(btn.dataset.mottoIdx)]; renderChoices(); });
    });
  };

  renderChoices();

  const startBtn = document.getElementById("startShiftBtn");
  startBtn.onclick = async () => {
    const check = typeof validatePlayerNickname === "function"
      ? validatePlayerNickname(nickInput.value)
      : { ok: (nickInput.value || "").trim().length >= 3, clean: (nickInput.value || "").trim().slice(0, 20), error: "⚠️ Введите позывной от 3 символов!" };
    if (!check.ok) { showMessage(check.error); nickInput.focus(); return; }

    startBtn.disabled = true;
    const dbCheck = typeof checkNicknameAvailableInDb === "function" ? await checkNicknameAvailableInDb(check.clean) : { ok: true };
    startBtn.disabled = false;
    if (!dbCheck.ok) { showMessage(dbCheck.error); nickInput.focus(); return; }

    playerProfile.nickname = check.clean;
    playerProfile.avatar = draftAvatar;
    playerProfile.motto = draftMotto;
    playerProfile.profileCreated = true;
    playerProfile.nicknamePromptShown = true;
    playerProfile.customNickVerified = true;
    if (typeof markVersionUpdateSeen === "function") markVersionUpdateSeen();
    modal.hidden = true;
    if (typeof playFactorySound === "function") playFactorySound("hire");
    showMessage(`🎖️ ${check.clean} заступил на смену! Девиз: «${draftMotto}»`);
    render();
    if (typeof syncLeaderboardScore === "function") syncLeaderboardScore(true);
    if (typeof openOfflineReportModal === "function") openOfflineReportModal();
  };

  modal.hidden = false;
  if (typeof updateHudBadges === "function") updateHudBadges();
}
/* ================= 2. ЛИЧНОЕ ДЕЛО ДИРЕКТОРА (ПРОФИЛЬ, СТАТИСТИКА, ДОСТИЖЕНИЯ) ================= */
function renderProfileMainTab(mainSec) {
  const title = typeof getDirectorTitle === "function" ? getDirectorTitle(playerProfile.level) : "Директор СВТЗ";
  const vetBonusPct = typeof getVeteranIncomeMultiplier === "function" ? Math.round((getVeteranIncomeMultiplier(playerProfile.level) - 1) * 100) : 0;
  const attBonusPct = typeof retentionState !== "undefined" && retentionState ? (retentionState.permRevenueBonusPct || 0) : 0;
  const maxLvl = PLAYER_LEVEL_CONFIG.maxLevel || 100;
  const nextLvl = Math.min(maxLvl, playerProfile.level + 1);
  const reward = typeof getLevelRewardPreview === "function" ? getLevelRewardPreview(nextLvl) : null;
  const safeNick = escapeHtml(playerProfile.nickname || "Директор СВТЗ");
  const safeAvatar = escapeHtml(playerProfile.avatar || "👨‍💼");
  const safeMotto = escapeHtml(playerProfile.motto || "");

  const avatarsHtml = DIRECTOR_AVATARS.map(av =>
    `<button type="button" class="avatar-choice-btn ${playerProfile.avatar === av ? "selected" : ""}" data-prof-avatar="${escapeHtml(av)}">${escapeHtml(av)}</button>`
  ).join("");

  mainSec.innerHTML = `
    <div class="profile-hero-banner">
      <div class="profile-hero-avatar">${safeAvatar}</div>
      <div>
        <b>${safeNick} • ${playerProfile.level} ур.</b>
        <p>${escapeHtml(title)}${vetBonusPct > 0 ? ` • Ветеран: +${vetBonusPct}%` : ""}${attBonusPct > 0 ? ` • Табель: +${attBonusPct}%` : ""}</p>
        <p class="profile-motto-quote">«${safeMotto}»</p>
      </div>
    </div>
    <div class="worker-block">
      <b>✏️ Позывной и портрет для онлайн-рейтинга:</b>
      <div style="display:flex; gap:6px; margin-top:6px;">
        <input type="text" id="profEditNickInput" class="profile-text-input" maxlength="20" value="${escapeHtml(playerProfile.nickname || "")}" placeholder="Придумайте свой позывной..." />
        <button type="button" id="profSaveNickBtn">💾 Сохранить</button>
      </div>
      <div class="avatar-grid" style="margin-top:8px;">${avatarsHtml}</div>
    </div>
    <div class="worker-block">
      <b>📊 Опыт директора: ${playerProfile.xp} / ${playerProfile.nextLevelXp} XP</b>
      <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${Math.min(100, Math.round((playerProfile.xp / Math.max(1, playerProfile.nextLevelXp)) * 100))}%"></div></div>
      ${playerProfile.level >= maxLvl
        ? `<p style="color:var(--accent-success-light);">🏆 Достигнут максимальный 100-й уровень легенды СВТЗ!</p>`
        : reward ? `
          <p style="color:var(--gold-money); margin-top:6px;"><b>🎁 Награда за ${nextLvl} уровень${reward.isMilestone ? " (Юбилейный!)" : ""}:</b></p>
          <p>• Премия фонда развития: <b>+${reward.moneyReward} 💰</b></p>
          <p>• На склад деталей: <b>${escapeHtml(reward.partName)} (${reward.partQty} шт.)</b></p>
          ${reward.unlocks.length > 0 ? `<p style="color:var(--accent-success-soft);">• Новые открытия: <b>${escapeHtml(reward.unlocks.join(", "))}</b></p>` : ""}
        ` : ""}
    </div>
    <button type="button" id="edit-profile-btn" class="secondary-btn">✏️ Изменить девиз завода</button>
  `;

  const nickInput = document.getElementById("profEditNickInput");
  const profSaveBtn = document.getElementById("profSaveNickBtn");
  profSaveBtn?.addEventListener("click", async () => {
    const check = typeof validatePlayerNickname === "function"
      ? validatePlayerNickname(nickInput?.value)
      : { ok: (nickInput?.value || "").trim().length >= 3, clean: (nickInput?.value || "").trim().slice(0, 20), error: "⚠️ Введите позывной от 3 символов!" };
    if (!check.ok) { showMessage(check.error); nickInput?.focus(); return; }
    profSaveBtn.disabled = true;
    const dbCheck = typeof checkNicknameAvailableInDb === "function" ? await checkNicknameAvailableInDb(check.clean) : { ok: true };
    profSaveBtn.disabled = false;
    if (!dbCheck.ok) { showMessage(dbCheck.error); nickInput?.focus(); return; }
    playerProfile.nickname = check.clean;
    playerProfile.nicknamePromptShown = true;
    playerProfile.customNickVerified = true;
    saveGame();
    if (typeof syncLeaderboardScore === "function") syncLeaderboardScore(true);
    showMessage(`✅ Позывной обновлён: «${check.clean}»!`);
    render();
    renderProfileModal();
  });

  mainSec.querySelectorAll("[data-prof-avatar]").forEach(btn => {
    btn.addEventListener("click", () => {
      playerProfile.avatar = btn.dataset.profAvatar;
      saveGame();
      if (typeof syncLeaderboardScore === "function") syncLeaderboardScore(true);
      showMessage(`✅ Портрет директора обновлён: ${playerProfile.avatar}`);
      render();
      renderProfileModal();
    });
  });

  mainSec.querySelector("#edit-profile-btn")?.addEventListener("click", () => {
    document.getElementById("profileModal").hidden = true;
    openWelcomeScreen();
  });
}
function renderProfileModal() {
  const mainSec = document.getElementById("profMainSection");
  const statsSec = document.getElementById("profStatsSection");
  const achSec = document.getElementById("profAchSection");
  if (!mainSec || !statsSec || !achSec) return;

  renderProfileMainTab(mainSec);
  if (typeof renderAttendanceTab === "function") renderAttendanceTab();
  if (typeof renderLeaderboardTab === "function") renderLeaderboardTab();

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
          <b>${escapeHtml(ach.icon)} ${escapeHtml(ach.name)}</b>
          <span style="color:var(--gold-money); font-size:11px; font-weight:bold;">${tierBadges[tier]}</span>
        </div>
        <p style="margin:0; font-size:11px; color:var(--text-soft);">${escapeHtml(ach.desc)}</p>
        <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
        <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--text-muted);">
          <span>Прогресс: <b>${val} / ${nextTarget}</b></span>
          <span>${isMax ? "✅ Все ранги получены!" : `След. награда: +${nextReward} 💰`}</span>
        </div>
      </div>
    `;
  }).join("");
}

/* ================= 2.1. ТАБЛИЦА ЛИДЕРОВ, ЖУРНАЛ ОБНОВЛЕНИЙ, НАПОМИНАНИЕ О НИКЕ И ОФЛАЙН-ОТЧЁТ ================= */
function renderLeaderboardTab() {
  const lbSec = document.getElementById("profLeaderboardSection");
  if (!lbSec || typeof getLeaderboardEntries !== "function") return;

  const league = getPlayerLeague(playerProfile.level || 1);
  const timeLeft = getFiveYearTimeLeftText();
  const entries = getLeaderboardEntries();
  const st = leaderboardUiState;

  const metricLabels = { index: "🏅 Индекс", level: "🎖️ Уровень", built: "🚜 Выпуск", profit: "💰 Прибыль" };
  const formatMetric = (val) => {
    if (st.metric === "level") return `${val} ур.`;
    if (st.metric === "built") return `${val} шт.`;
    if (st.metric === "profit") return `${val.toLocaleString("ru-RU")} 💰`;
    return `${val.toLocaleString("ru-RU")} очк.`;
  };

  const rowsHtml = entries.map(row => {
    const medal = row.rank === 1 ? "🥇" : row.rank === 2 ? "🥈" : row.rank === 3 ? "🥉" : `#${row.rank}`;
    const rowLeague = getPlayerLeague(row.level || 1);
    const safeNick = escapeHtml(row.nickname || "Директор СВТЗ");
    const safeAvatar = escapeHtml(row.avatar || "👨‍💼");
    return `
      <div class="lb-row ${row.isSelf ? "is-self" : ""}">
        <span class="lb-rank">${medal}</span>
        <div class="lb-user">
          <span style="font-size:16px;">${safeAvatar}</span>
          <div>
            <b>${safeNick}${row.isSelf ? " (Вы)" : ""}</b>
            <p style="margin:0; font-size:10px; color:var(--text-muted);">${escapeHtml(rowLeague.icon)} ${escapeHtml(rowLeague.name)} • ${row.level} ур.</p>
          </div>
        </div>
        <span class="lb-score">${formatMetric(row.displayValue)}</span>
      </div>`;
  }).join("");

  lbSec.innerHTML = `
    <div class="lb-header-card">
      <div class="lb-league-row">
        <div>
          <b>${escapeHtml(league.icon)} Ваша лига: ${escapeHtml(league.name)} (${league.minLvl}–${league.maxLvl} ур.)</b>
          <p style="margin:2px 0 0; font-size:11px; color:var(--text-soft);">До конца пятилетки: <b>${escapeHtml(timeLeft)}</b> • ${isSupabaseConfigured() ? "🌐 Онлайн-рейтинг" : "🏭 Зачёт завода"}</p>
        </div>
        <button type="button" id="lbRefreshBtn" class="secondary-btn" style="padding:5px 8px; font-size:11px;">🔄</button>
      </div>
      <div class="lb-controls">
        <button type="button" class="lb-pill-btn ${st.season === "weekly" ? "active" : ""}" data-lb-season="weekly">📅 Пятилетка (7 дн.)</button>
        <button type="button" class="lb-pill-btn ${st.season === "allTime" ? "active" : ""}" data-lb-season="allTime">🏛️ Зал Славы</button>
        <button type="button" class="lb-pill-btn ${st.scope === "league" ? "active" : ""}" data-lb-scope="league">Моя лига</button>
        <button type="button" class="lb-pill-btn ${st.scope === "all" ? "active" : ""}" data-lb-scope="all">Все лиги</button>
      </div>
      <div class="lb-controls" style="margin-bottom:0;">
        ${Object.entries(metricLabels).map(([key, label]) => `<button type="button" class="lb-pill-btn ${st.metric === key ? "active" : ""}" data-lb-metric="${key}">${label}</button>`).join("")}
      </div>
    </div>
    <div class="lb-list">${rowsHtml || "<p>Список пока пуст.</p>"}</div>
  `;

  lbSec.querySelector("#lbRefreshBtn")?.addEventListener("click", () => syncLeaderboardScore(true));
  lbSec.querySelectorAll("button[data-lb-season]").forEach(b => b.addEventListener("click", () => { st.season = b.dataset.lbSeason; renderLeaderboardTab(); }));
  lbSec.querySelectorAll("button[data-lb-scope]").forEach(b => b.addEventListener("click", () => { st.scope = b.dataset.lbScope; renderLeaderboardTab(); }));
  lbSec.querySelectorAll("button[data-lb-metric]").forEach(b => b.addEventListener("click", () => { st.metric = b.dataset.lbMetric; renderLeaderboardTab(); }));
}

function shouldShowNicknamePromptModal() {
  if (!playerProfile || !playerProfile.profileCreated) return false;
  if (playerProfile.customNickVerified) {
    if (typeof validatePlayerNickname === "function" && validatePlayerNickname(playerProfile.nickname).ok) return false;
  }
  return true;
}

function openNickPromptModal() {
  const modal = document.getElementById("nickPromptModal");
  const inputEl = document.getElementById("promptNickInput");
  const avatarGrid = document.getElementById("promptAvatarGrid");
  if (!modal || !inputEl || !avatarGrid) return;

  let draftAvatar = playerProfile.avatar || DIRECTOR_AVATARS[0];
  inputEl.value = "";

  const closeBtn = document.getElementById("closeNickPromptModal");
  const skipBtn = document.getElementById("skipPromptNickBtn");
  const randBtn = document.getElementById("promptRandomNickBtn");
  if (closeBtn) closeBtn.hidden = true;
  if (skipBtn) skipBtn.hidden = true;
  if (randBtn) randBtn.hidden = true;

  const renderPromptAvatars = () => {
    avatarGrid.innerHTML = DIRECTOR_AVATARS.map(av =>
      `<button type="button" class="avatar-choice-btn ${draftAvatar === av ? "selected" : ""}" data-prompt-av="${escapeHtml(av)}">${escapeHtml(av)}</button>`
    ).join("");
    avatarGrid.querySelectorAll("button[data-prompt-av]").forEach(btn => {
      btn.addEventListener("click", () => { draftAvatar = btn.dataset.promptAv; renderPromptAvatars(); });
    });
  };
  renderPromptAvatars();

  const savePromptBtn = document.getElementById("savePromptNickBtn");
  savePromptBtn.onclick = async () => {
    const check = typeof validatePlayerNickname === "function"
      ? validatePlayerNickname(inputEl.value)
      : { ok: (inputEl.value || "").trim().length >= 3, clean: (inputEl.value || "").trim().slice(0, 20), error: "⚠️ Введите свой позывной от 3 символов!" };
    if (!check.ok) { showMessage(check.error); inputEl.focus(); return; }

    savePromptBtn.disabled = true;
    const dbCheck = typeof checkNicknameAvailableInDb === "function" ? await checkNicknameAvailableInDb(check.clean) : { ok: true };
    savePromptBtn.disabled = false;
    if (!dbCheck.ok) { showMessage(dbCheck.error); inputEl.focus(); return; }

    playerProfile.nickname = check.clean;
    playerProfile.avatar = draftAvatar;
    playerProfile.nicknamePromptShown = true;
    playerProfile.customNickVerified = true;
    modal.hidden = true;
    saveGame();
    if (typeof syncLeaderboardScore === "function") syncLeaderboardScore(true);
    if (typeof playFactorySound === "function") playFactorySound("hire");
    showMessage(`🎖️ Личный позывной «${check.clean}» закреплён в онлайн-рейтинге!`);
    render();
  };

  modal.hidden = false;
  inputEl.focus();
}

function openChangelogModal(markAsSeen = true, forceOpen = false) {
  const modal = document.getElementById("changelogModal");
  const titleEl = document.getElementById("changelogModalTitle");
  const bodyEl = document.getElementById("changelogModalBody");
  if (!modal || !bodyEl || typeof GAME_CHANGELOG === "undefined" || GAME_CHANGELOG.length === 0) return;

  const latest = GAME_CHANGELOG[0];
  if (!forceOpen && latest.isMajor === false) {
    if (markAsSeen && typeof markVersionUpdateSeen === "function") markVersionUpdateSeen();
    return;
  }

  if (titleEl) titleEl.textContent = `📢 Журнал обновлений СВТЗ — ${latest.version}`;
  bodyEl.innerHTML = GAME_CHANGELOG.map((rel, idx) => {
    const isLatest = idx === 0;
    const badge = isLatest
      ? `<span style="background:var(--accent-success); border:1px solid var(--accent-success-light); color:var(--accent-success-text); padding:2px 6px; border-radius:4px; font-size:10px; margin-left:6px;">АКТУАЛЬНАЯ</span>`
      : `<span style="background:var(--bg-card); border:1px solid var(--border-subtle); color:var(--text-muted); padding:2px 6px; border-radius:4px; font-size:10px; margin-left:6px;">АРХИВ</span>`;
    return `
      <div class="changelog-card" style="${isLatest ? "border-left:4px solid var(--accent-success-light); border-color:var(--accent-success-light);" : "border-left:4px solid var(--border-subtle); opacity:0.85;"}">
        <b>🚜 ${escapeHtml(rel.version)} — ${escapeHtml(rel.title)} ${badge}</b>
        <p style="margin:2px 0 0; font-size:11px; color:var(--text-muted);">Дата выпуска: ${escapeHtml(rel.date)}</p>
        <ul class="changelog-list">${rel.items.map(it => `<li>${escapeHtml(it)}</li>`).join("")}</ul>
      </div>`;
  }).join("");

  modal.hidden = false;
  if (markAsSeen && typeof markVersionUpdateSeen === "function") markVersionUpdateSeen();
}

function openOfflineReportModal() {
  const modal = document.getElementById("offlineReportModal");
  const bodyEl = document.getElementById("offlineReportBody");
  if (!modal || !bodyEl || !pendingOfflineReport || pendingOfflineReport.earned <= 0) return;

  const rep = pendingOfflineReport;
  const hrs = Math.floor(rep.awaySec / 3600);
  const mins = Math.floor((rep.awaySec % 3600) / 60);
  const timeStr = hrs > 0 ? `${hrs} ч ${mins} мин` : `${mins} мин`;
  const maxHrs = vipUpgrades?.nightShift24h ? 24 : 8;
  const league = typeof getPlayerLeague === "function" ? getPlayerLeague(playerProfile.level || 1) : { icon: "🏭", name: "СВТЗ" };

  bodyEl.innerHTML = `
    <p>Время смены без директора: <b>${timeStr}</b>${rep.capped ? ` (макс. ${maxHrs} ч)` : ""}</p>
    <p>Ночная ставка (${escapeHtml(league.icon)} ${escapeHtml(league.name)}): <b>${rep.hourlyRate} 💰/час</b></p>
    <p>Лимит за ${maxHrs} часов на ${playerProfile.level || 1} ур.: <b>до ${rep.cap8h} 💰</b></p>
    <p style="margin-top:8px; font-size:14px; color:var(--accent-success-light);">Начислено за смену: <b>+${rep.earned} 💰</b>${rep.doubled ? " (УДВОЕНО ×2!)" : ""}</p>
  `;

  const adBtn = document.getElementById("doubleOfflineAdBtn");
  const chervBtn = document.getElementById("doubleOfflineChervBtn");
  const cost = HYBRID_ACTIONS_CONFIG?.doubleOffline?.chervontsyCost || 8;
  if (adBtn) adBtn.hidden = Boolean(rep.doubled);
  if (chervBtn) {
    chervBtn.hidden = Boolean(rep.doubled);
    chervBtn.disabled = (chervontsy || 0) < cost;
    chervBtn.textContent = `🪙 ×2 (${cost} 🪙)`;
  }
  modal.hidden = false;
}

function claimOfflineEarnings() {
  if (!pendingOfflineReport || pendingOfflineReport.earned <= 0) return;
  const amount = pendingOfflineReport.earned;
  pendingOfflineReport = null;
  money += amount;
  stats.totalIncomeEarned = (stats.totalIncomeEarned || 0) + amount;
  if (typeof playFactorySound === "function") playFactorySound("coin");
  showMessage(`🌙 Выручка ночной смены получена: +${amount} 💰!`);
  render();
}

/* ================= 3. ОТРИСОВКА СКЛАДА ГОТОВОЙ ТЕХНИКИ И ДЕТАЛЕЙ ================= */
function renderWarehouseModal() {
  const trSec = document.getElementById("whTractorsSection");
  const partsSec = document.getElementById("whPartsSection");
  if (!trSec || !partsSec) return;

  const tutStep10 = typeof isTutorialActive === "function" && isTutorialActive() && tutorialState.step === 9;
  if (warehouseTractors.length === 0) {
    trSec.innerHTML = `<p>На складе пока нет готовых тракторов.</p>`;
  } else {
    trSec.innerHTML = warehouseTractors.map((tr, idx) => {
      const m = TRACTOR_MODELS[tr.modelId] || TRACTOR_MODELS["svtz-310"];
      const fAtt = tr.frontAttachment ? ATTACHMENTS_CONFIG[tr.frontAttachment]?.shortName : null;
      const rAtt = tr.rearAttachment ? ATTACHMENTS_CONFIG[tr.rearAttachment]?.shortName : null;
      const attBadge = (fAtt || rAtt) ? ` [${[fAtt, rAtt].filter(Boolean).join(" + ")}]` : "";
      const finalPrice = typeof calculateFinalPayout === "function" ? calculateFinalPayout(tr.sellPrice, 0, Boolean(tr.perfectOtk)) : tr.sellPrice;
      return `
        <div class="shop-item">
          <div><b>🚜 ${escapeHtml(m.name)} #${tr.id}${escapeHtml(attBadge)}</b><p>Чистая выручка: ${finalPrice} 💰 (с учётом 15% премии бригаде) ${tr.perfectOtk ? "• ⭐ Идеальный ОТК (+5%)" : ""}</p></div>
          <button type="button" class="${tutStep10 ? "tut-pulse-target" : ""}" data-sell-tr="${idx}">Продать (${finalPrice} 💰)</button>
        </div>`;
    }).join("");

    trSec.querySelectorAll("button[data-sell-tr]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.sellTr);
        const tr = warehouseTractors[idx];
        if (!tr) return;
        const finalPrice = typeof calculateFinalPayout === "function" ? calculateFinalPayout(tr.sellPrice, 0, Boolean(tr.perfectOtk)) : tr.sellPrice;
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

  const allPartsHtml = Object.entries(partsCatalog).map(([id, p]) => `<div class="shop-item"><div><b>${escapeHtml(p.icon)} ${escapeHtml(p.name)}</b></div><div><b>${warehouseParts[id] || 0} шт.</b></div></div>`).join("");
  const allAttHtml = (retrofitShop?.unlocked && typeof ATTACHMENTS_CONFIG !== "undefined")
    ? Object.values(ATTACHMENTS_CONFIG).map(a => `<div class="shop-item"><div><b>${escapeHtml(a.icon)} ${escapeHtml(a.name)}</b></div><div><b>${warehouseAttachments[a.id] || 0} шт.</b></div></div>`).join("")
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
  const sellShare = 1 - (PLAYER_LEVEL_CONFIG.buildXpShare || 0.3);
  const maxActive = typeof getMaxActiveContractsLimit === "function" ? getMaxActiveContractsLimit() : CONTRACTS_CONFIG.maxActive;

  if (contractsState.active.length === 0) {
    activeSec.innerHTML = `<p>Нет активных контрактов (слотов: ${contractsState.active.length}/${maxActive}). Выберите заказ ниже.</p>`;
  } else {
    const sortedActive = typeof getSortedActiveContracts === "function" ? getSortedActiveContracts() : contractsState.active;
    activeSec.innerHTML = sortedActive.map(c => {
      const m = TRACTOR_MODELS[c.modelId] || TRACTOR_MODELS["svtz-310"];
      const reqText = [c.reqFront ? ATTACHMENTS_CONFIG[c.reqFront]?.shortName : null, c.reqRear ? ATTACHMENTS_CONFIG[c.reqRear]?.shortName : null].filter(Boolean).join(" + ");
      const finalReward = typeof calculateFinalPayout === "function" ? calculateFinalPayout(c.reward, contractBonus) : c.reward;
      const finalXp = Math.round((c.xpReward || 100) * sellShare);
      const chervTag = c.chervontsyReward > 0 ? ` • <b style="color:var(--gold-money);">+${c.chervontsyReward} 🪙</b>` : "";
      const timeLeftHtml = c.expiresAt > 0 ? ` • ⏳ <b>${formatTime(Math.max(0, c.expiresAt - now))}</b>` : "";
      const canDeliver = warehouseTractors.some(t => t.modelId === c.modelId && (!c.reqFront || t.frontAttachment === c.reqFront) && (!c.reqRear || t.rearAttachment === c.reqRear));
      const readyStyle = canDeliver ? `style="border-color: var(--accent-success-light); box-shadow: 0 0 10px rgba(74, 222, 128, 0.25);"` : "";
      return `
        <div class="shop-item" ${readyStyle}>
          <div><b>${canDeliver ? "✅ " : ""}${c.type === "state" ? "🏛️" : "📑"} ${escapeHtml(c.customer)}</b>
          <p>Требуется: <b>${escapeHtml(m.name)}${reqText ? ` [${escapeHtml(reqText)}]` : ""}</b> (${c.delivered}/${c.qty}) • <b>${finalReward} 💰</b> • <b>+${finalXp} XP</b>${chervTag}${timeLeftHtml}</p></div>
          <div style="display:flex; gap:4px;"><button type="button" data-fulfill-c="${escapeHtml(c.id)}" ${canDeliver ? "" : "disabled"}>Сдать</button><button type="button" class="secondary-btn" data-cancel-c="${escapeHtml(c.id)}">✕</button></div>
        </div>`;
    }).join("");
    activeSec.querySelectorAll("button[data-fulfill-c]").forEach(btn => btn.addEventListener("click", () => fulfillContract(btn.dataset.fulfillC)));
    activeSec.querySelectorAll("button[data-cancel-c]").forEach(btn => btn.addEventListener("click", () => cancelContract(btn.dataset.cancelC)));
  }

  availSec.innerHTML = contractsState.available.map(c => {
    const m = TRACTOR_MODELS[c.modelId] || TRACTOR_MODELS["svtz-310"];
    const reqText = [c.reqFront ? ATTACHMENTS_CONFIG[c.reqFront]?.shortName : null, c.reqRear ? ATTACHMENTS_CONFIG[c.reqRear]?.shortName : null].filter(Boolean).join(" + ");
    const finalReward = typeof calculateFinalPayout === "function" ? calculateFinalPayout(c.reward, contractBonus) : c.reward;
    const finalXp = Math.round((c.xpReward || 100) * sellShare);
    const chervTag = c.chervontsyReward > 0 ? ` • <b style="color:var(--gold-money);">+${c.chervontsyReward} 🪙</b>` : "";
    const termText = c.expiresAt > 0 ? ` • ⏳ Срочный (${formatTime(Math.max(0, c.expiresAt - now))})` : "";
    return `<div class="shop-item"><div><b>${c.type === "state" ? "🏛️" : "📑"} ${escapeHtml(c.customer)}</b><p>${escapeHtml(m.name)}${reqText ? ` [${escapeHtml(reqText)}]` : ""} × <b>${c.qty} шт.</b> • <b>${finalReward} 💰</b> • <b>+${finalXp} XP</b>${chervTag}${termText}</p></div><button type="button" data-accept-c="${escapeHtml(c.id)}" ${contractsState.active.length >= maxActive ? "disabled" : ""}>Взять</button></div>`;
  }).join("");
  availSec.querySelectorAll("button[data-accept-c]").forEach(btn => btn.addEventListener("click", () => acceptContract(btn.dataset.acceptC)));
  if (typeof renderDailyQuestsTab === "function") renderDailyQuestsTab();
}
/* ================= 5. ОБНОВЛЕНИЕ ВЕРХНЕГО HUD, ДОХОДА/СЕК И КАРТОЧКИ ОБУЧЕНИЯ ================= */
function updateHudDropdown() {
  const dropdown = document.getElementById("workshopDropdown");
  if (!dropdown) return;

  const allWorkshops = [
    ...WORKSHOPS_CONFIG.map(w => {
      const m = TRACTOR_MODELS[w.modelId], lObj = lines[w.id];
      let badge = "";
      if (lObj?.unlocked) {
        const hasDefect = typeof hasPendingOtkDefect === "function" && hasPendingOtkDefect(w.id);
        const wear = Math.round(lObj.equipment?.wear || 0);
        const hasReady = (lObj.cabinsReady || 0) > 0 || (lObj.trolleys || []).some(t => t.status === "done");
        if (hasDefect || wear >= 100) badge += " ⚠️";
        else if (wear >= 70) badge += " 🛠️";
        if (hasReady) badge += " 📦";
      }
      return { id: w.id, level: m.unlockLevel, label: m.name + badge, icon: "🚜", unlocked: Boolean(lObj?.unlocked) };
    }),
    { id: "retrofit", level: RETROFIT_CONFIG.unlockLevel, label: "Цех дооснащения", icon: "🔧", unlocked: Boolean(retrofitShop?.unlocked) }
  ].sort((a, b) => a.level - b.level);

  dropdown.innerHTML = allWorkshops.map(ws => `<button type="button" class="ws-option-btn ${activeWorkshopId === ws.id ? "active" : ""}" data-ws="${escapeHtml(ws.id)}">${ws.unlocked ? `${ws.icon} ${escapeHtml(ws.label)}` : `🔒 ${escapeHtml(ws.label)} (${ws.level} ур.)`}</button>`).join("");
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

function updateTutorialHudCard(isRetrofit, line) {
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
    } else tutCard.hidden = true;
  }
}

function updateHudBadges() {
  const isRetrofit = activeWorkshopId === "retrofit";
  const line = getLine();
  const activeTitle = isRetrofit ? "Дооснащение" : getLineModel(line.id).name;

  document.getElementById("hudAvatar").textContent = playerProfile.avatar || "👨‍💼";
  document.getElementById("hudNickname").textContent = playerProfile.nickname || "Директор СВТЗ";
  document.getElementById("hudLevelBadge").textContent = `${playerProfile.level} ур.`;

  const profAlertEl = document.getElementById("profileAlertDot");
  if (profAlertEl) profAlertEl.hidden = !(typeof canClaimTodayAttendance === "function" && canClaimTodayAttendance());
  const dailyAlertEl = document.getElementById("contractsAlertDot");
  if (dailyAlertEl) dailyAlertEl.hidden = !(typeof hasClaimableDailyReward === "function" && hasClaimableDailyReward());

  document.getElementById("playerLevelText").textContent = `${playerProfile.xp}/${playerProfile.nextLevelXp} XP`;
  document.getElementById("playerXpFill").style.width = `${Math.min(100, Math.round((playerProfile.xp / Math.max(1, playerProfile.nextLevelXp)) * 100))}%`;
  document.getElementById("money").textContent = money;
  const shopMoneyEl = document.getElementById("shopMoneyBadge");
  if (shopMoneyEl) shopMoneyEl.textContent = money;

  const chervVal = Number.isFinite(chervontsy) ? chervontsy : 0;
  const chervHudEl = document.getElementById("chervontsyHud");
  if (chervHudEl) chervHudEl.textContent = chervVal;
  const shopChervEl = document.getElementById("shopChervontsyBadge");
  if (shopChervEl) shopChervEl.textContent = chervVal;

  const boostersHudEl = document.getElementById("activeBoostersHud");
  if (boostersHudEl && typeof getBoosterRemainingMs === "function") {
    const now = performance.now();
    const badges = [];
    const rMs = getBoosterRemainingMs("rushShift", now), pMs = getBoosterRemainingMs("profitBoost", now), xMs = getBoosterRemainingMs("xpBoost", now);
    if (rMs > 0) badges.push(`<div class="hud-stat" style="border-color:var(--accent-info); color:var(--accent-info-soft);">⚡ Смена: ${formatTime(rMs)}</div>`);
    if (pMs > 0) badges.push(`<div class="hud-stat" style="border-color:var(--accent-success-light); color:var(--accent-success-soft);">📈 +25%: ${formatTime(pMs)}</div>`);
    if (xMs > 0) badges.push(`<div class="hud-stat" style="border-color:var(--accent-primary-light); color:var(--text-bright);">🎓 ×2 XP: ${formatTime(xMs)}</div>`);
    boostersHudEl.innerHTML = badges.join("");
  }

  const incPerSec = typeof getTotalIncomePerSecond === "function" ? getTotalIncomePerSecond() : 0;
  const incEl = document.getElementById("incomePerSecText");
  if (incEl) incEl.textContent = `+${incPerSec.toFixed(1)}/с`;

  const soundSettingsBtn = document.getElementById("toggleSoundSettingsBtn");
  if (soundSettingsBtn) soundSettingsBtn.textContent = soundEnabled ? "🔊 Звук цеха: ВКЛЮЧЁН" : "🔇 Звук цеха: ВЫКЛЮЧЕН";
  const musicSettingsBtn = document.getElementById("toggleMusicSettingsBtn");
  if (musicSettingsBtn) musicSettingsBtn.textContent = (typeof musicEnabled === "boolean" && musicEnabled) ? "🎵 Мелодия цеха: ВКЛЮЧЕНА" : "🔇 Мелодия цеха: ВЫКЛЮЧЕНА";

  const maxContractsHud = typeof getMaxActiveContractsLimit === "function" ? getMaxActiveContractsLimit() : CONTRACTS_CONFIG.maxActive;
  document.getElementById("warehouseBadge").textContent = `${warehouseTractors.length}/${getWarehouseCapacity()}`;
  document.getElementById("contractsBadge").textContent = `${contractsState.active.length}/${maxContractsHud}`;
  document.getElementById("activeWorkshopLabel").textContent = activeTitle;

  const discPill = document.getElementById("discountHudPill");
  if (discPill) {
    const now = performance.now();
    if (typeof factoryEventState !== "undefined" && factoryEventState?.discountEndsAt > now) {
      discPill.hidden = false;
      discPill.textContent = `🔥 Скидка -25%: ${formatTime(factoryEventState.discountEndsAt - now)}`;
    } else discPill.hidden = true;
  }

  updateHudDropdown();
  updateTutorialHudCard(isRetrofit, line);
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

/* ================= 6. ПРАЗДНИЧНАЯ КАРТОЧКА ПОВЫШЕНИЯ УРОВНЯ ДИРЕКТОРА ================= */
function openLevelUpModal(levelUpData) {
  const modal = document.getElementById("levelUpModal");
  const titleEl = document.getElementById("levelUpModalTitle");
  const bodyEl = document.getElementById("levelUpModalBody");
  if (!modal || !bodyEl || !levelUpData) return;

  const { newLevel, gainedRewards, nextLevel, nextReward } = levelUpData;
  const maxLvl = PLAYER_LEVEL_CONFIG?.maxLevel || 100;
  const dirTitle = typeof getDirectorTitle === "function" ? getDirectorTitle(newLevel) : "Директор завода";
  const xpPct = Math.min(100, Math.round((playerProfile.xp / Math.max(1, playerProfile.nextLevelXp)) * 100));
  const xpLeft = Math.max(0, (playerProfile.nextLevelXp || 0) - (playerProfile.xp || 0));

  if (titleEl) titleEl.textContent = `🎖️ Повышение уровня! — ${newLevel} ур.`;

  const gainedHtml = gainedRewards.map(r => {
    const unlocksLine = r.unlocks && r.unlocks.length > 0
      ? `<p style="color:var(--accent-success-light); margin-top:3px;">🔓 Новые открытия: <b>${escapeHtml(r.unlocks.join(", "))}</b></p>`
      : "";
    return `
      <div class="levelup-reward-box">
        <div class="levelup-reward-head">
          <b>⭐ Уровень ${r.level}</b>
          ${r.isMilestone ? `<span class="levelup-milestone-pill">Юбилейный уровень!</span>` : ""}
        </div>
        <p>• Премия фонда развития: <b style="color:var(--gold-money);">+${r.moneyReward} 💰</b></p>
        <p>• Золотые Червонцы: <b style="color:var(--gold-money);">+${r.chervReward} 🪙</b></p>
        <p>• На склад деталей: <b>${escapeHtml(r.partName)} (${r.partQty} шт.)</b></p>
        ${unlocksLine}
      </div>
    `;
  }).join("");

  const nextPreviewHtml = newLevel >= maxLvl
    ? `<div class="worker-block"><p style="color:var(--accent-success-light);">🏆 Достигнут максимальный 100-й уровень легенды СВТЗ!</p></div>`
    : nextReward
      ? `
        <div class="worker-block levelup-next-box">
          <b>🔮 Что откроется на следующем уровне (${nextLevel} ур.):</b>
          <p>• Премия фонда развития: <b style="color:var(--gold-money);">+${nextReward.moneyReward} 💰</b> и <b style="color:var(--gold-money);">+${nextReward.chervReward} 🪙</b></p>
          <p>• На склад деталей: <b>${escapeHtml(nextReward.partName)} (${nextReward.partQty} шт.)</b></p>
          ${nextReward.unlocks && nextReward.unlocks.length > 0
            ? `<p style="color:var(--accent-info-soft);">• Новые открытия: <b>${escapeHtml(nextReward.unlocks.join(", "))}</b></p>`
            : ""}
        </div>
      `
      : "";

  bodyEl.innerHTML = `
    <div class="levelup-hero-banner">
      <div class="levelup-hero-medal">🏆</div>
      <div>
        <div class="levelup-hero-lvl">${newLevel} УРОВЕНЬ</div>
        <div class="levelup-hero-title">Новый разряд директора завода: <b>${escapeHtml(dirTitle)}</b></div>
      </div>
    </div>
    <div class="section-subtitle">🎁 Полученные награды:</div>
    ${gainedHtml}
    <div class="worker-block">
      <b>📊 Прогресс до следующего уровня: ${playerProfile.xp} / ${playerProfile.nextLevelXp} XP (осталось ${xpLeft} XP)</b>
      <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${xpPct}%"></div></div>
    </div>
    ${nextPreviewHtml}
  `;
  const closeFn = () => { modal.hidden = true; };
  document.getElementById("closeLevelUpModal")?.addEventListener("click", closeFn, { once: true });
  document.getElementById("confirmLevelUpBtn")?.addEventListener("click", closeFn, { once: true });

  modal.hidden = false;
}
