/* ================= 1. ОТРИСОВКА ПАНЕЛИ ОБЛАЧНЫХ СОХРАНЕНИЙ В НАСТРОЙКАХ ================= */
function escapeCloudHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderCloudSettingsSection() {
  const container = document.getElementById("cloudSettingsSection");
  if (!container || typeof cloudSaveState === "undefined") return;

  const platformName = typeof getPlatformDisplayName === "function" ? getPlatformDisplayName() : "Браузер (Web)";
  const isEmbedded = typeof platformAdapter !== "undefined" && Boolean(platformAdapter.isEmbeddedPlatform);

  if (isEmbedded) {
    container.innerHTML = `
      <div class="worker-block" style="border-color:var(--accent-success-light);">
        <b>☁️ Облачное сохранение площадки</b>
        <p style="font-size:11px; color:var(--text-soft); margin:3px 0;">Площадка: <b>${escapeCloudHtml(platformName)}</b></p>
        <p style="font-size:11px; color:var(--text-muted); margin:0;">Прогресс автоматически привязан к вашему аккаунту ${escapeCloudHtml(platformName)} и сохраняется в облако.</p>
      </div>`;
    return;
  }

  const errHtml = cloudSaveState.lastError
    ? `<p style="color:#f87171; font-size:11px; margin:4px 0 0;">${escapeCloudHtml(cloudSaveState.lastError)}</p>`
    : "";

  if (cloudSaveState.conflictData) {
    const rem = cloudSaveState.conflictData.cleanSave;
    const remLvl = rem.playerProfile?.level || 1;
    const remBuilt = rem.stats?.totalBuilt || 0;
    const remMoney = rem.money || 0;

    container.innerHTML = `
      <div class="worker-block" style="border-color:#f97316;">
        <b>⚠️ Обнаружен разный прогресс в облаке и на устройстве</b>
        <p style="font-size:11px; color:var(--text-soft); margin:4px 0;">Выберите, какое сохранение оставить (второе будет перезаписано):</p>
        <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
          <button type="button" id="useCloudSaveBtn">☁️ Загрузить из облака (${remLvl} ур. • ${remBuilt} тракт. • ${remMoney} 💰)</button>
          <button type="button" id="useLocalSaveBtn" class="secondary-btn">💻 Оставить текущее (${playerProfile.level} ур. • ${stats.totalBuilt || 0} тракт. • ${money} 💰)</button>
        </div>
      </div>`;
    bindCloudSettingsEvents();
    return;
  }

  if (cloudSaveState.step === "loggedIn" && cloudSaveState.email) {
    const syncTimeStr = cloudSaveState.lastSyncWallClock > 0
      ? new Date(cloudSaveState.lastSyncWallClock).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      : "выполнена при входе";

    container.innerHTML = `
      <div class="worker-block" style="border-color:var(--accent-success-light);">
        <b>☁️ Облачное сохранение активно</b>
        <p style="font-size:11px; color:var(--text-soft); margin:3px 0;">Аккаунт: <b>${escapeCloudHtml(cloudSaveState.email)}</b></p>
        <p style="font-size:11px; color:var(--text-muted); margin:0 0 6px;">Площадка: ${escapeCloudHtml(platformName)} • Синхронизация: ${syncTimeStr}</p>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          <button type="button" id="manualCloudSyncBtn" style="flex:2;" ${cloudSaveState.busy ? "disabled" : ""}>🔄 Сохранить</button>
          <button type="button" id="copyCloudTransferKeyBtn" class="secondary-btn" style="flex:2;">📋 Ключ для ярлыка</button>
          <button type="button" id="cloudLogoutBtn" class="secondary-btn" style="flex:1;">Выйти</button>
        </div>
        ${errHtml}
      </div>`;
    bindCloudSettingsEvents();
    return;
  }

  const warningHtml = `
    <p style="font-size:11px; color:#fdba74; background:rgba(234,88,12,0.16); border:1px solid #f97316; border-radius:6px; padding:6px 8px; margin:6px 0;">
      ⚠️ Без привязки к облаку прогресс хранится только в памяти этого браузера и может быть безвозвратно утерян при очистке кэша или смене устройства. Разработчик не несёт ответственности за потерю несохранённых в облаке данных.
    </p>`;

  if (cloudSaveState.step === "code") {
    container.innerHTML = `
      <div class="worker-block">
        <b>☁️ Подтверждение входа по Email</b>
        <p style="font-size:11px; color:var(--text-soft); margin:3px 0;">Письмо отправлено на <b>${escapeCloudHtml(cloudSaveState.pendingEmail)}</b>. В браузере нажмите кнопку <b>«Sign in»</b> в письме, а для <b>ярлыка на iPhone</b> — зажмите <b>«Sign in»</b> → <b>«Скопировать ссылку»</b> и вставьте её ниже:</p>
        <div style="display:flex; gap:6px; margin-top:6px;">
          <input type="text" id="cloudOtpInput" class="profile-text-input" placeholder="Код или ссылка из письма..." />
          <button type="button" id="verifyCloudOtpBtn" ${cloudSaveState.busy ? "disabled" : ""}>✅ Войти</button>
        </div>
        <button type="button" id="backToCloudEmailBtn" class="secondary-btn" style="margin-top:6px; width:100%;">← Изменить Email</button>
        ${errHtml}
        ${warningHtml}
      </div>`;
    bindCloudSettingsEvents();
    return;
  }

  container.innerHTML = `
    <div class="worker-block">
      <b>☁️ Облачное сохранение и перенос прогресса</b>
      <p style="font-size:11px; color:var(--text-muted); margin:2px 0 6px;">Площадка: ${escapeCloudHtml(platformName)} • Вход без пароля по письму на почту</p>
      <div style="display:flex; gap:6px;">
        <input type="email" id="cloudEmailInput" class="profile-text-input" placeholder="director@mail.ru" value="${escapeCloudHtml(cloudSaveState.pendingEmail)}" />
        <button type="button" id="sendCloudOtpBtn" ${cloudSaveState.busy ? "disabled" : ""}>📩 Войти</button>
      </div>
      ${errHtml}
      ${warningHtml}
    </div>`;
  bindCloudSettingsEvents();
}

/* ================= 2. ОБРАБОТЧИКИ СОБЫТИЙ ПАНЕЛИ ОБЛАКА ================= */
function isTransferKeyOrToken(val) {
  return val.startsWith("SVTZ_KEY:") || val.startsWith("CHTMZ_KEY:") || val.includes("access_token=");
}

function bindCloudSettingsEvents() {
  document.getElementById("sendCloudOtpBtn")?.addEventListener("click", async () => {
    const emailVal = (document.getElementById("cloudEmailInput")?.value || "").trim();
    if (isTransferKeyOrToken(emailVal)) {
      const ok = await verifyEmailOtpCode(emailVal);
      renderCloudSettingsSection();
      if (ok) showMessage("☁️ Вход по ключу выполнен! Облачная синхронизация активна.");
      return;
    }
    renderCloudSettingsSection();
    const ok = await sendEmailOtpCode(emailVal);
    renderCloudSettingsSection();
    if (ok) showMessage("📩 Письмо для входа отправлено на указанный Email!");
  });

  document.getElementById("verifyCloudOtpBtn")?.addEventListener("click", async () => {
    const codeVal = document.getElementById("cloudOtpInput")?.value || "";
    const ok = await verifyEmailOtpCode(codeVal);
    renderCloudSettingsSection();
    if (ok) showMessage("☁️ Вход выполнен! Облачная синхронизация активна.");
  });

  document.getElementById("backToCloudEmailBtn")?.addEventListener("click", () => {
    cloudSaveState.step = "email";
    cloudSaveState.lastError = "";
    renderCloudSettingsSection();
  });

  document.getElementById("manualCloudSyncBtn")?.addEventListener("click", async () => {
    renderCloudSettingsSection();
    const ok = await pushSaveToCloud(true);
    renderCloudSettingsSection();
    if (ok) showMessage("☁️ Прогресс успешно сохранён в облако!");
  });

  document.getElementById("copyCloudTransferKeyBtn")?.addEventListener("click", async () => {
    const key = typeof exportCloudTransferKey === "function" ? exportCloudTransferKey() : "";
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      showMessage("📋 Ключ переноса скопирован! Откройте ярлык на экране «Домой» и вставьте его в поле входа.");
    } catch {
      window.prompt("Скопируйте этот ключ для ярлыка на экране «Домой»:", key);
    }
  });

  document.getElementById("cloudLogoutBtn")?.addEventListener("click", () => {
    logoutCloudAccount();
    renderCloudSettingsSection();
    showMessage("🔓 Вы вышли из облачного аккаунта. Локальный прогресс сохранён.");
  });

  document.getElementById("useCloudSaveBtn")?.addEventListener("click", () => {
    applyCloudSaveChoice("cloud");
    renderCloudSettingsSection();
  });

  document.getElementById("useLocalSaveBtn")?.addEventListener("click", () => {
    applyCloudSaveChoice("local");
    renderCloudSettingsSection();
  });
}
