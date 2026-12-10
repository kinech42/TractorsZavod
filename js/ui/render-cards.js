/* ================= 1. ЛИЧНАЯ КАРТОЧКА РАБОЧЕГО (С РОСТОМ ПО УРОВНЮ) И ПЛАТФОРМЫ ОТК ================= */
function renderWorkerCard(container, i) {
  const line = getLine(), w = line.workers[i], post = definitions[i];
  const card = document.createElement("div");
  card.className = "post";

  if (!w || !w.hired) {
    const cost = WORKER_HIRE_COSTS[i] || 150;
    card.innerHTML = `<p>На посте <b>«${post.name}»</b> нет слесаря.</p><button id="hire-worker-btn" class="tut-pulse-target" type="button" ${money < cost ? "disabled" : ""}>👷 Нанять слесаря (${cost} 💰)</button>`;
    card.querySelector("#hire-worker-btn").addEventListener("click", () => hireWorker(i, line.id));
    container.appendChild(card);
    return;
  }

  const busy = isPostWorking(i, line.id);
  const curLvl = playerProfile.level || 1;

  // 1. Разряд слесаря
  const rankCfg = RANK_CONFIG[w.rank], nextRank = RANK_CONFIG[w.rank + 1];
  const rankReqLvl = nextRank ? (nextRank.unlockLevel || 1) : 1;
  const rankLvlOk = nextRank && curLvl >= rankReqLvl;
  const readyRank = isWorkerReadyForRankUp(i, line.id);
  const rankBonusText = nextRank
    ? `Брак: ${Math.round(rankCfg.defectChance * 100)}% → ${Math.round(nextRank.defectChance * 100)}% • Скорость: ${Math.round(rankCfg.speedFactor * 100)}% → ${Math.round(nextRank.speedFactor * 100)}%`
    : `Брак: ${Math.round(rankCfg.defectChance * 100)}% • Сборок: ${w.builtCount}`;
  const rankStatusBadge = nextRank
    ? (rankLvlOk ? `<span style="color:#7ee09e">✅ Уровень игрока подходит</span>` : `<span style="color:#ff8070">🔒 Требуется ${rankReqLvl} ур. (сейчас ${curLvl} ур.)</span>`)
    : "";

  const rankHtml = !nextRank
    ? `<div class="worker-block"><b>🎓 ${rankCfg.title} (Макс. разряд)</b><p>${rankBonusText}</p></div>`
    : `<div class="worker-block">
        <b>🎓 ${rankCfg.title}</b>
        <p>${rankBonusText}</p>
        <p>Опыт: <b>${w.builtCount}/${rankCfg.nextExp}</b> • ${rankStatusBadge}</p>
        <button id="up-rank-btn" type="button" ${readyRank && !busy && money >= rankCfg.upgradeCost ? "" : "disabled"}>
          ${!rankLvlOk ? `🔒 Откроется на ${rankReqLvl} ур.` : `⬆️ Повысить до ${w.rank + 1} р. (${rankCfg.upgradeCost} 💰)`}
        </button>
      </div>`;

  // 2. Инструмент слесаря
  const toolCfg = TOOL_CONFIG[w.tool], nextTool = TOOL_CONFIG[w.tool + 1];
  const toolReqLvl = nextTool ? (nextTool.unlockLevel || 1) : 1;
  const toolLvlOk = nextTool && curLvl >= toolReqLvl;
  const toolBonusText = nextTool
    ? `Время сборки: ${Math.round(toolCfg.speedFactor * 100)}% → ${Math.round(nextTool.speedFactor * 100)}% • ${toolLvlOk ? "✅ Доступно по уровню" : `🔒 С ${toolReqLvl} ур. (сейчас ${curLvl} ур.)`}`
    : `Максимальная скорость инструмента (${Math.round(toolCfg.speedFactor * 100)}%)`;

  const toolHtml = nextTool
    ? `<div class="worker-block">
        <b>${toolCfg.icon} ${toolCfg.name} (${w.tool}/4 lvl)</b>
        <p>${toolBonusText}</p>
        <button id="up-tool-btn" type="button" ${toolLvlOk && !busy && money >= toolCfg.upgradeCost ? "" : "disabled"}>
          ${!toolLvlOk ? `🔒 ${nextTool.name} (с ${toolReqLvl} ур.)` : `Купить ${nextTool.name} (${toolCfg.upgradeCost} 💰)`}
        </button>
      </div>`
    : `<div class="worker-block"><b>${toolCfg.icon} ${toolCfg.name} (макс.)</b><p>${toolBonusText}</p></div>`;

  // 3. Спецобувь слесаря
  const shoesCfg = SHOES_CONFIG[w.shoes], nextShoes = SHOES_CONFIG[w.shoes + 1];
  const shoesReqLvl = nextShoes ? (nextShoes.unlockLevel || 1) : 1;
  const shoesLvlOk = nextShoes && curLvl >= shoesReqLvl;
  const shoesBonusText = nextShoes
    ? `Время ходьбы: ${Math.round(shoesCfg.walkFactor * 100)}% → ${Math.round(nextShoes.walkFactor * 100)}% • ${shoesLvlOk ? "✅ Доступно по уровню" : `🔒 С ${shoesReqLvl} ур. (сейчас ${curLvl} ур.)`}`
    : `Максимальная скорость передвижения (${Math.round(shoesCfg.walkFactor * 100)}%)`;

  const shoesHtml = nextShoes
    ? `<div class="worker-block">
        <b>${shoesCfg.icon} ${shoesCfg.name} (${w.shoes}/4 lvl)</b>
        <p>${shoesBonusText}</p>
        <button id="up-shoes-btn" type="button" ${shoesLvlOk && !busy && money >= shoesCfg.upgradeCost ? "" : "disabled"}>
          ${!shoesLvlOk ? `🔒 ${nextShoes.name} (с ${shoesReqLvl} ур.)` : `Купить ${nextShoes.name} (${shoesCfg.upgradeCost} 💰)`}
        </button>
      </div>`
    : `<div class="worker-block"><b>${shoesCfg.icon} ${shoesCfg.name} (макс.)</b><p>${shoesBonusText}</p></div>`;

  card.innerHTML = rankHtml + toolHtml + shoesHtml;
  card.querySelector("#up-rank-btn")?.addEventListener("click", () => upgradeWorkerRank(i, line.id));
  card.querySelector("#up-tool-btn")?.addEventListener("click", () => upgradeWorkerTool(i, line.id));
  card.querySelector("#up-shoes-btn")?.addEventListener("click", () => upgradeWorkerShoes(i, line.id));
  container.appendChild(card);
}
function renderTestPlatformCard(container) {
  const line = getLine(), tr = getInspectingTractor(line.id), ins = tr?.inspection;
  const defect = ins ? currentInspectionDefect(ins, line.id) : null;
  const inspDur = typeof getModelInspectionDuration === "function" ? getModelInspectionDuration() : INSPECTION_DURATION;
  let defectHtml = `<p>Неисправностей пока нет</p>`;

  if (ins?.phase === "inspecting") {
    defectHtml = `<p>Идёт проверка узлов #${tr.id}...</p>`;
  } else if (defect) {
    const part = partsCatalog[defect.part] || { icon: "🔧", name: defect.part }, have = line.inventory[defect.part] || 0;
    defectHtml = `<div class="parts"><b>Дефект: ⚠️ ${defect.name} (Пост ${defect.postIndex + 1})</b><div class="${have < 1 ? "missing" : ""}">${part.icon} ${part.name}: ${have} / 1</div></div>`;
  }

  const canRepair = canStartInspectionRepair(line.id);
  const card = document.createElement("div");
  card.className = "post";
  card.innerHTML = `<p>Стенд: ${durationText(FINAL_TEST)} • ОТК: ${durationText(inspDur)}</p><button id="start-repair-btn" class="${canRepair ? "tut-pulse-target" : ""}" type="button" ${canRepair ? "" : "disabled"}>🔧 Отправить рабочего на ремонт</button><div class="status" id="status-test"></div>${defectHtml}`;
  card.querySelector("#start-repair-btn").addEventListener("click", () => startInspectionRepair(line.id));
  container.appendChild(card);
}

/* ================= 2. ГЛАВНЫЙ РЕНДЕР МОДАЛЬНЫХ КАРТОЧЕК УЧАСТКОВ ================= */
const transferQtyDraft = {};

function renderPosts() {
  const modal = document.getElementById("postModal");
  const titleEl = document.getElementById("postModalTitle");
  const container = document.getElementById("posts");
  if (!modal || !titleEl || !container) return;

  if (selectedPost === null) {
    modal.hidden = true;
    container.innerHTML = "";
    return;
  }

  modal.hidden = false;
  container.innerHTML = "";

  if (typeof selectedPost === "string" && selectedPost.startsWith("bay-")) {
    const bayIdx = Number(selectedPost.split("-").at(1));
    titleEl.textContent = `🔧 Стапель дооснащения №${bayIdx + 1}`;
    if (typeof renderRetrofitBayCard === "function") renderRetrofitBayCard(container, bayIdx);
    return;
  }
  if (typeof selectedPost === "string" && selectedPost.startsWith("rworker-")) {
    const bayIdx = Number(selectedPost.split("-").at(1));
    titleEl.textContent = `👷 Монтажник — Стапель №${bayIdx + 1}`;
    if (typeof renderRetrofitWorkerCard === "function") renderRetrofitWorkerCard(container, bayIdx);
    return;
  }

  const line = getLine();
  const model = getLineModel(line.id);

  if (selectedPost === "master") {
    titleEl.textContent = `📋 Мастер цеха (${model.name})`;
    if (typeof renderMasterCard === "function") renderMasterCard(container);
    return;
  }
  if (selectedPost === "foreman") {
    titleEl.textContent = `🦺 Бригадир (${model.name})`;
    if (typeof renderForemanCard === "function") renderForemanCard(container);
    return;
  }
  if (selectedPost === "test") {
    titleEl.textContent = `🔍 Платформа испытаний и ОТК (${model.name})`;
    renderTestPlatformCard(container);
    return;
  }
  if (selectedPost === "paint") {
    titleEl.textContent = `🎨 Покрасочная камера (${model.name})`;
    const pTr = getDepartingTractors(line.id).find(t => t.inspection?.phase === "complete");
    const paintDur = typeof getModelPaintDuration === "function" ? getModelPaintDuration(model.id) : model.paintDuration;
    const card = document.createElement("div");
    card.className = "post";
    card.innerHTML = `<p>Окраска в фирменную эмаль <b>${model.name}</b>: <b>${durationText(paintDur)}</b>.</p>
      <div class="status" id="status-paint">${pTr ? `В камере трактор #${pTr.id}` : "Камера свободна"}</div>`;
    container.appendChild(card);
    return;
  }
  if (typeof selectedPost === "string" && selectedPost.startsWith("worker-")) {
    const wIdx = Number(selectedPost.split("-").at(1));
    titleEl.textContent = `👷 Слесарь — ${definitions[wIdx].name}`;
    renderWorkerCard(container, wIdx);
    return;
  }

  // Карточка сборочного поста (индексы 0..4)
  const i = selectedPost;
  const post = definitions[i];
  const w = line.workers[i];
  const needs = getPostNeeds(i, line.id);
  const rackUsed = getPostRackCount(i, line.id);
  const rackCap = getRackCapacity(line.id);
  const freeRack = Math.max(0, rackCap - rackUsed);
  const tutActive = typeof isTutorialActive === "function" && isTutorialActive();

  titleEl.textContent = `${post.name} (${model.name})`;

  const partsListHtml = Object.entries(needs).map(([id, need]) => {
    const part = partsCatalog[id] || { icon: "📦", name: id };
    const onRack = line.inventory[id] || 0;
    const inWh = warehouseParts[id] || 0;
    const draftKey = `${line.id}:${i}:${id}`;
    const maxMove = Math.max(onRack, Math.min(inWh, freeRack), 1);
    const curQty = Math.max(1, Math.min(transferQtyDraft[draftKey] || 1, maxMove));
    transferQtyDraft[draftKey] = curQty;

    return `
      <div class="part-transfer-row ${onRack < need ? "missing" : ""}">
        <span>${part.icon} ${part.name}: <b>${onRack}/${need}</b> (скл: ${inWh})</span>
        <div class="transfer-controls">
          <button type="button" class="mini-transfer-btn secondary-btn" data-qty-minus="${draftKey}" ${curQty <= 1 ? "disabled" : ""}>−</button>
          <span class="transfer-qty">${curQty}</span>
          <button type="button" class="mini-transfer-btn secondary-btn" data-qty-plus="${draftKey}" ${curQty >= maxMove ? "disabled" : ""}>+</button>
          <button type="button" class="mini-transfer-btn" data-to-post="${id}:${curQty}" ${inWh < 1 || freeRack < 1 ? "disabled" : ""} title="Привезти со склада">+Пост</button>
          <button type="button" class="mini-transfer-btn secondary-btn" data-to-wh="${id}:${curQty}" ${onRack < 1 ? "disabled" : ""} title="Увезти на склад">-Скл</button>
        </div>
      </div>
    `;
  }).join("");

  const needHire = !w || !w.hired;
  const canTrolley = i === 1 && canDeliverTrolley(line.id);
  const blockReason = typeof getPostBlockReason === "function" ? getPostBlockReason(i, line.id) : "";
  const canRun = blockReason === "" && canStart(i, line.id);

  const hireBtnHtml = needHire
    ? `<button id="post-hire-btn" class="secondary-btn ${tutActive ? "tut-pulse-target" : ""}" type="button" ${money < (WORKER_HIRE_COSTS[i] || 150) ? "disabled" : ""}>👷 Нанять слесаря (${WORKER_HIRE_COSTS[i] || 150} 💰)</button>`
    : "";

  const trolleyBtnHtml = i === 1
    ? `<button id="deliver-trolley-btn" class="secondary-btn ${!needHire && canTrolley && tutActive ? "tut-pulse-target" : ""}" type="button" ${canTrolley ? "" : "disabled"}>🚜 Подать пустую тележку</button>`
    : "";

  const blockNoticeHtml = !canRun && blockReason
    ? `<p style="color:#ff8070; font-weight:bold; background:rgba(143,45,34,0.25); border-left:3px solid #ff6b5b; padding:5px 8px; border-radius:2px;">⚠️ ${blockReason}</p>`
    : "";

  const card = document.createElement("div");
  card.className = "post";
  card.innerHTML = `
    <p>Время сборки: <b>${durationText(assemblyDuration(i, line.id))}</b> • Стеллаж: <b>${rackUsed}/${rackCap} дет.</b></p>
    ${hireBtnHtml}
    ${trolleyBtnHtml}
    ${blockNoticeHtml}
    <button id="start-post-btn" class="${canRun && tutActive ? "tut-pulse-target" : ""}" type="button" ${canRun ? "" : "disabled"}>▶ Запустить операцию</button>
    <div class="status" id="status-${i}"></div>
    <div class="parts"><b>Детали и ручная логистика:</b>${partsListHtml}</div>
  `;

  card.querySelector("#post-hire-btn")?.addEventListener("click", () => hireWorker(i, line.id));
  card.querySelector("#deliver-trolley-btn")?.addEventListener("click", () => deliverTrolley(line.id));
  card.querySelector("#start-post-btn")?.addEventListener("click", () => startPost(i, line.id));
  card.querySelectorAll("button[data-qty-minus]").forEach(btn => btn.addEventListener("click", () => { transferQtyDraft[btn.dataset.qtyMinus] = Math.max(1, (transferQtyDraft[btn.dataset.qtyMinus] || 1) - 1); renderPosts(); }));
  card.querySelectorAll("button[data-qty-plus]").forEach(btn => btn.addEventListener("click", () => { transferQtyDraft[btn.dataset.qtyPlus] = (transferQtyDraft[btn.dataset.qtyPlus] || 1) + 1; renderPosts(); }));
  card.querySelectorAll("button[data-to-post]").forEach(btn => { const [pid, q] = btn.dataset.toPost.split(":"); btn.addEventListener("click", () => requestMovePartToPost(i, pid, Number(q), line.id)); });
  card.querySelectorAll("button[data-to-wh]").forEach(btn => { const [pid, q] = btn.dataset.toWh.split(":"); btn.addEventListener("click", () => requestMovePartToWarehouse(i, pid, Number(q), line.id)); });

  container.appendChild(card);
}

/* ================= 3. РАСЧЁТ ОСТАВШЕГОСЯ ВРЕМЕНИ И ТЕКСТА СТАТУСА ДЛЯ АНИМАЦИЙ ================= */
function workInfo(i, now = performance.now(), lineId = activeWorkshopId) {
  const line = getLine(lineId);
  if (i === 0) {
    if (line.post0.state !== "working") return null;
    const rem = Math.max(0, Number(line.post0.endsAt - now) || 0);
    const label = now - line.post0.startedAt < line.post0.fetchDuration ? "Забор" : "Сборка";
    return { label, time: rem, rem, left: rem, phase: label, remaining: rem };
  }

  const tr = getTractorAtPost(i, lineId);
  if (!tr || tr.status !== "working") return null;
  const rem = Math.max(0, Number(tr.endsAt - now) || 0);
  const elapsed = now - tr.startedAt;
  const moveTime = (tr.transportDuration || 0) + (tr.cabinTransferDuration || 0);
  const label = elapsed < moveTime ? "Подача" : "Сборка";
  return { label, time: rem, rem, left: rem, phase: label, remaining: rem };
}

function statusText(postId, now = performance.now()) {
  const line = getLine();
  if (postId === "test") {
    const tr = getInspectingTractor(line.id);
    if (!tr || !tr.inspection) return "Стенд испытаний свободен";
    const ins = tr.inspection;
    const inspDur = typeof getModelInspectionDuration === "function" ? getModelInspectionDuration() : INSPECTION_DURATION;
    if (ins.phase === "inspecting") return `Проверка ОТК #${tr.id}: ${formatTime(Math.max(0, (ins.phaseStartedAt + inspDur) - now))}`;
    if (ins.phase === "waiting") return `⚠️ Обнаружен брак на тракторе #${tr.id}!`;
    if (ins.phase === "walkingToTractor" || ins.phase === "walkingBack") {
      const walkDur = Number.isInteger(ins.workerPost) ? workerWalkDuration(ins.workerPost, line.id) : REPAIR_WALK_DURATION;
      return `Слесарь в пути: ${formatTime(Math.max(0, (ins.phaseStartedAt + walkDur) - now))}`;
    }
    if (ins.phase === "repairing") return `Устранение брака #${tr.id}: ${formatTime(Math.max(0, (ins.phaseStartedAt + REPAIR_DURATION) - now))}`;
    return "Проверка ОТК завершена";
  }

  if (postId === "paint") {
    const pTr = getDepartingTractors(line.id).find(t => t.inspection?.phase === "complete");
    if (!pTr) return "Малярная камера свободна";
    const model = TRACTOR_MODELS[pTr.modelId] || TRACTOR_MODELS["chlmz-310"];
    const paintDur = typeof getModelPaintDuration === "function" ? getModelPaintDuration(pTr.modelId) : (model.paintDuration || FINAL_PAINT);
    const paintStart = FINAL_DRIVE_DOWN + FINAL_TEST + FINAL_DRIVE_UP + FINAL_GATE_OPEN + FINAL_ENTER_PAINT + FINAL_GATE_CLOSE;
    const paintEnd = paintStart + paintDur;
    const elapsed = Math.max(0, now - pTr.startedAt);
    if (elapsed < paintStart) return `Трактор #${pTr.id} заезжает в камеру...`;
    if (elapsed < paintEnd) return `🎨 Окраска #${pTr.id}: ${formatTime(paintEnd - elapsed)}`;
    return `Трактор #${pTr.id} окрашен, выезжает...`;
  }
  return "";
}
