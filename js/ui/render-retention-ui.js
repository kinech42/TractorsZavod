/* ================= 1. ОТРИСОВКА ТАБЕЛЯ ПОСЕЩАЕМОСТИ НА 30 ДНЕЙ (В ПРОФИЛЕ) ================= */
function renderAttendanceTab() {
  const sec = document.getElementById("profAttendanceSection");
  if (!sec || typeof ensureRetentionInitialized !== "function") return;

  ensureRetentionInitialized();
  const claimedCount = retentionState.attendanceDay || 0;
  const canClaim = canClaimTodayAttendance();
  const nextIdx = claimedCount % 30;
  const nextReward = MONTHLY_ATTENDANCE_REWARDS[nextIdx];
  const bonusPct = retentionState.permRevenueBonusPct || 0;

  const gridHtml = MONTHLY_ATTENDANCE_REWARDS.map((item, idx) => {
    const isClaimed = idx < claimedCount;
    const isTodayTarget = canClaim && idx === nextIdx;
    const cls = [
      "attendance-cell",
      isClaimed ? "claimed" : "",
      isTodayTarget ? "today-target" : "",
      item.isMilestone ? "milestone" : ""
    ].filter(Boolean).join(" ");

    return `
      <div class="${cls}">
        <div class="att-day-num">${isClaimed ? "✅" : `Д.${item.day}`}</div>
        <div class="att-day-icon">${item.icon}</div>
        <div class="att-day-label">${item.label}</div>
      </div>
    `;
  }).join("");

  sec.innerHTML = `
    <div class="worker-block">
      <b>📅 Табель посещаемости директора (${claimedCount}/30 смен)</b>
      <p>Постоянный бонус передовика к выручке: <b style="color:#7ee09e">+${bonusPct}%</b> • Юбилейные смены (7, 14, 21, 28, 30 дн.) дают <b>+2%</b> навсегда!</p>
    </div>

    <div class="attendance-grid">${gridHtml}</div>

    <div class="order-summary-bar">
      <div>
        <b>${canClaim ? `🎁 Смена №${nextReward.day}: ${nextReward.label}` : "✅ Сегодняшняя смена уже отмечена"}</b>
        <p>${canClaim ? "Поставьте отметку в табеле, чтобы забрать награду" : "Возвращайтесь завтра за следующей премией!"}</p>
      </div>
      <button type="button" id="claim-attendance-btn" class="${canClaim ? "tut-pulse-target" : ""}" ${canClaim ? "" : "disabled"}>
        ${canClaim ? "✍️ Расписаться" : "Отмечено"}
      </button>
    </div>
  `;

  sec.querySelector("#claim-attendance-btn")?.addEventListener("click", () => {
    claimMonthlyAttendanceReward();
  });
}
/* ================= 2. ОТРИСОВКА ВКЛАДКИ «ПЛАН ДНЯ» (В ОКНЕ КОНТРАКТОВ) ================= */
function renderDailyQuestsTab() {
  const sec = document.getElementById("dailyQuestsSection");
  if (!sec || typeof ensureRetentionInitialized !== "function") return;

  ensureRetentionInitialized();
  updateDailyQuestsProgress();

  const questsHtml = retentionState.dailyQuests.map((q, idx) => {
    const done = q.progress >= q.target;
    const pct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
    return `
      <div class="ach-card ${q.claimed ? "tier-max" : ""}">
        <div class="ach-header">
          <b>${q.icon} ${q.title}</b>
          <span style="color:#ffd97d; font-size:11px; font-weight:bold;">${q.progress} / ${q.target}</span>
        </div>
        <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-top:2px;">
          <span style="font-size:11px; color:#b8c6ce;">Награда: <b>+${q.money} 💰</b> • <b>+${q.xp} XP</b></span>
          ${q.claimed
            ? `<button type="button" disabled>Получено</button>`
            : `<button type="button" class="${done ? "tut-pulse-target" : ""}" data-claim-dq="${idx}" ${done ? "" : "disabled"}>${done ? "✅ Забрать" : "В работе"}</button>`}
        </div>
      </div>
    `;
  }).join("");

  const claimedCount = retentionState.dailyQuests.filter(q => q.claimed).length;
  const allClaimed = claimedCount === 3;
  const lvl = playerProfile?.level || 1;
  const chestMoney = Math.round(1200 * (1 + (lvl - 1) * 0.06));
  const chestXp = Math.round(220 * (1 + (lvl - 1) * 0.04));

  sec.innerHTML = `
    <p style="margin:0; font-size:11.5px; color:#b8c6ce;">Выполняйте 3 ежедневных задания Министерства, чтобы открыть премиальный сейф директора.</p>
    ${questsHtml}
    <div class="order-summary-bar">
      <div>
        <b>🏆 Премия Министерства (${claimedCount}/3 выполнено)</b>
        <p>Сейф дня: <b>+${chestMoney} 💰</b> • <b>+${chestXp} XP</b></p>
      </div>
      <button type="button" id="claim-daily-chest-btn" class="${allClaimed && !retentionState.dailyChestClaimed ? "tut-pulse-target" : ""}" ${allClaimed && !retentionState.dailyChestClaimed ? "" : "disabled"}>
        ${retentionState.dailyChestClaimed ? "Открыт" : allClaimed ? "🎁 Открыть сейф" : "🔒 Закрыто"}
      </button>
    </div>
  `;

  sec.querySelectorAll("button[data-claim-dq]").forEach(btn => {
    btn.addEventListener("click", () => claimSingleDailyQuest(Number(btn.dataset.claimDq)));
  });
  sec.querySelector("#claim-daily-chest-btn")?.addEventListener("click", claimDailyMinistryChest);
}

/* ================= 3. МОДАЛЬНОЕ ОКНО «ОТЧЁТ НОЧНОГО ДЕЖУРНОГО» (ОФЛАЙН-ДОХОД) ================= */
function openOfflineReportModal() {
  const modal = document.getElementById("offlineReportModal");
  const awayEl = document.getElementById("offlineAwayDuration");
  const moneyEl = document.getElementById("offlineEarnedMoney");
  if (!modal || !retentionState?.pendingOfflineReport) return;

  const rep = retentionState.pendingOfflineReport;
  if (awayEl) awayEl.textContent = rep.awayLabel;
  if (moneyEl) moneyEl.textContent = `+${rep.earnedMoney} 💰`;
  modal.hidden = false;
}
