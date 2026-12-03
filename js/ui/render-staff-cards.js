/* ================= 1. ЛИЧНАЯ КАРТОЧКА МАСТЕРА ЦЕХА (ПО КЛИКУ НА НЕГО) ================= */
function renderMasterCard(container) {
  const line = getLine();
  const m = line.masterState;
  const card = document.createElement("div");
  card.className = "post";

  if (!m.hired) {
    const lvlOk = playerProfile.level >= (MASTER_UNLOCK_LEVEL || 10);
    card.innerHTML = `
      <p><b>📋 Мастер цеха</b> на этой линии пока не нанят.</p>
      <p>Он ходит вдоль 1–5 постов и автоматически запускает сборку на свободных участках.</p>
      <button id="card-hire-master" type="button" ${!lvlOk || money < MASTER_HIRE_COST ? "disabled" : ""}>
        ${!lvlOk ? `🔒 Откроется на ${MASTER_UNLOCK_LEVEL} ур.` : `📋 Нанять Мастера (за ${MASTER_HIRE_COST} 💰)`}
      </button>
    `;
    card.querySelector("#card-hire-master").addEventListener("click", () => hireMaster(line.id));
    container.appendChild(card);
    return;
  }

  const cfg = MASTER_CONFIG[m.level];
  const nextCfg = MASTER_CONFIG[m.level + 1];
  const lvlOk = nextCfg && playerProfile.level >= (nextCfg.unlockLevel || 1);
  const canUp = Boolean(nextCfg) && lvlOk && money >= cfg.upgradeCost;

  card.innerHTML = `
    <div class="worker-block">
      <b>📋 Должность: Мастер цеха (${getLineModel(line.id).name})</b>
      <p>Статус: <b>Обходит конвейер (автозапуск постов)</b></p>
      <p>Текущий уровень: <b>${cfg.name}</b></p>
      <p>Скорость обхода: ${cfg.speedText}</p>
    </div>
    ${nextCfg ? `
      <button id="card-up-master" type="button" ${canUp ? "" : "disabled"}>
        ${!lvlOk ? `🔒 Откроется на ${nextCfg.unlockLevel} ур.` : `⬆️ Улучшить до «${nextCfg.name}» (${cfg.upgradeCost} 💰)`}
      </button>
    ` : `<p style="color:#52d681; font-weight:bold; margin-top:8px">✅ Максимальный уровень обхода!</p>`}
  `;

  card.querySelector("#card-up-master")?.addEventListener("click", () => upgradeMaster(line.id));
  container.appendChild(card);
}

/* ================= 2. ЛИЧНАЯ КАРТОЧКА БРИГАДИРА (ПО КЛИКУ НА НЕГО) ================= */
function renderForemanCard(container) {
  const line = getLine();
  const f = line.foremanState;
  const card = document.createElement("div");
  card.className = "post";

  if (!f.hired) {
    const lvlOk = playerProfile.level >= (FOREMAN_UNLOCK_LEVEL || 6);
    card.innerHTML = `
      <p><b>🦺 Бригадир цеха</b> на этой линии пока не нанят.</p>
      <p>Подменяет слесаря, если тот ушёл на платформу ОТК чинить трактор. На 4 разряде подменяет автоматически.</p>
      <button id="card-hire-foreman" type="button" ${!lvlOk || money < FOREMAN_HIRE_COST ? "disabled" : ""}>
        ${!lvlOk ? `🔒 Откроется на ${FOREMAN_UNLOCK_LEVEL} ур.` : `🦺 Нанять Бригадира (за ${FOREMAN_HIRE_COST} 💰)`}
      </button>
    `;
    card.querySelector("#card-hire-foreman").addEventListener("click", () => hireForeman(line.id));
    container.appendChild(card);
    return;
  }

  const cfg = FOREMAN_CONFIG[f.rank];
  const nextCfg = FOREMAN_CONFIG[f.rank + 1];
  const lvlOk = nextCfg && playerProfile.level >= (nextCfg.unlockLevel || 1);
  const canUp = Boolean(nextCfg) && lvlOk && money >= cfg.upgradeCost;
  const assistText = f.assistingPost !== null
    ? `Подменяет слесаря на посту ${f.assistingPost + 1}`
    : "Свободен (дежурит в цехе)";

  card.innerHTML = `
    <div class="worker-block">
      <b>🦺 Должность: Бригадир (${cfg.title})</b>
      <p>Статус: <b>${assistText}</b></p>
      <p>Режим работы: <b>${cfg.modeText}</b></p>
      <p>Скорость сборки на подмене: <b>${Math.round(cfg.speedFactor * 100)}%</b></p>
      ${f.rank === 3 ? `<p style="color:#ffe299">💡 На 4 разряде откроется автоматическая подмена!</p>` : ""}
    </div>
    ${nextCfg ? `
      <button id="card-up-foreman" type="button" ${canUp ? "" : "disabled"}>
        ${!lvlOk ? `🔒 Откроется на ${nextCfg.unlockLevel} ур.` : `⬆️ Повысить до ${f.rank + 1} разряда (${cfg.upgradeCost} 💰)`}
      </button>
    ` : `<p style="color:#52d681; font-weight:bold; margin-top:8px">✅ Максимальный разряд (автоподмена активна)!</p>`}
  `;

  card.querySelector("#card-up-foreman")?.addEventListener("click", () => upgradeForeman(line.id));
  container.appendChild(card);
}
