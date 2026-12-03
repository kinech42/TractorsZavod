/* ================= 1. КАРТОЧКА СТАПЕЛЯ ЦЕХА ДООСНАЩЕНИЯ (ПО КЛИКУ НА СТАПЕЛЬ) ================= */
function renderRetrofitBayCard(container, bayIdx) {
  const bay = retrofitShop?.bays?.[bayIdx];
  const card = document.createElement("div");
  card.className = "post";

  if (!bay) return;

  // Если 2-й стапель ещё не открыт
  if (!bay.unlocked) {
    const lvlOk = playerProfile.level >= RETROFIT_CONFIG.bay2UnlockLevel;
    const canBuy = canUnlockRetrofitBay2();
    card.innerHTML = `
      <p><b>🏗️ Стапель дооснащения №${bayIdx + 1}</b> пока закрыт.</p>
      <p>Позволяет одновременно монтировать навесное оборудование сразу на два трактора.</p>
      <button id="unlock-bay2-btn" type="button" ${canBuy ? "" : "disabled"}>
        ${!lvlOk ? `🔒 Требуется ${RETROFIT_CONFIG.bay2UnlockLevel} уровень` : `🏗️ Открыть стапель №2 (${RETROFIT_CONFIG.bay2UnlockCost} 💰)`}
      </button>
    `;
    card.querySelector("#unlock-bay2-btn").addEventListener("click", unlockRetrofitBay2);
    container.appendChild(card);
    return;
  }

  const w = bay.worker;
  if (!w || !w.hired) {
    const hireCost = RETROFIT_CONFIG.bayWorkerHireCosts[bayIdx] || 220;
    card.innerHTML = `
      <p>На стапеле №${bayIdx + 1} нет слесаря-монтажника.</p>
      <button id="hire-bay-worker" type="button" ${money < hireCost ? "disabled" : ""}>
        👷 Нанять монтажника (${hireCost} 💰)
      </button>
    `;
    card.querySelector("#hire-bay-worker").addEventListener("click", () => hireRetrofitWorker(bayIdx));
    container.appendChild(card);
    return;
  }

  // Если стапель сейчас монтирует навеску на трактор (синхронизировано с bay-status-${bayIdx})
  if (bay.status === "working" && bay.tractor) {
    const info = getTractorFullStats(bay.tractor);
    const fName = bay.selectedFront ? ATTACHMENTS_CONFIG[bay.selectedFront]?.name : null;
    const rName = bay.selectedRear ? ATTACHMENTS_CONFIG[bay.selectedRear]?.name : null;
    const modsText = [fName, rName].filter(Boolean).join(" + ");

    card.innerHTML = `
      <p>${workerIcons[w.rank - 1]} Монтажник: <b>${w.rank} разряд</b></p>
      <div class="worker-block">
        <b>🚜 В работе: ${info.fullName} #${bay.tractor.id}</b>
        <p>Устанавливается: <b>${modsText}</b></p>
        <div class="status" id="bay-status-${bayIdx}">Монтаж оборудования...</div>
      </div>
    `;
    container.appendChild(card);
    return;
  }
  // Выбор трактора со склада (подходят только базовые тракторы без установленной навески)
  const eligibleTractors = warehouseTractors.filter(t => !t.frontAttachment && !t.rearAttachment);
  if (bay.selectedTractorId && !eligibleTractors.some(t => t.id === bay.selectedTractorId)) {
    bay.selectedTractorId = null;
  }
  const selectedTr = eligibleTractors.find(t => t.id === bay.selectedTractorId) || null;

  const tractorSelectHtml = eligibleTractors.length === 0
    ? `<p style="color:#ff8070">На складе нет базовых тракторов. Соберите трактор на сборочной линии!</p>`
    : `<select id="bay-tractor-select" style="width:100%; padding:6px; background:#14191c; color:#eef3f5; border:1.5px solid #4c5b63; font-family:inherit; font-size:11px; margin-top:4px">
        <option value="">-- Выберите трактор со склада --</option>
        ${eligibleTractors.map(t => {
          const m = TRACTOR_MODELS[t.modelId];
          return `<option value="${t.id}" ${t.id === bay.selectedTractorId ? "selected" : ""}>🚜 ${m.name} #${t.id} (Базовый • ${t.sellPrice} 💰)</option>`;
        }).join("")}
      </select>`;

  // Кнопки выбора совместимой передней и задней навески
  let attachSelectHtml = "";
  let totalBonusPrice = 0;
  let totalBonusXp = 0;

  if (selectedTr) {
    const fronts = Object.values(ATTACHMENTS_CONFIG).filter(a => a.slot === "front" && a.compatibleModels.includes(selectedTr.modelId));
    const rears = Object.values(ATTACHMENTS_CONFIG).filter(a => a.slot === "rear" && a.compatibleModels.includes(selectedTr.modelId));

    const renderSlotBtns = (list, slot, selectedId) => list.map(a => {
      const have = retrofitShop.inventory[a.id] || 0;
      const isSel = selectedId === a.id;
      return `<button type="button" class="${isSel ? "" : "secondary-btn"}" data-slot="${slot}" data-att="${a.id}" ${have < 1 && !isSel ? "disabled" : ""}>
        ${isSel ? "✅ " : ""}${a.icon} ${a.shortName} (на стеллаже: ${have} • +${a.priceBonus} 💰)
      </button>`;
    }).join("");

    attachSelectHtml = `
      <div class="worker-block">
        <b>1. Передняя навеска:</b>
        ${renderSlotBtns(fronts, "front", bay.selectedFront)}
      </div>
      <div class="worker-block">
        <b>2. Задняя навеска:</b>
        ${renderSlotBtns(rears, "rear", bay.selectedRear)}
      </div>
    `;

    if (bay.selectedFront) {
      totalBonusPrice += ATTACHMENTS_CONFIG[bay.selectedFront].priceBonus;
      totalBonusXp += ATTACHMENTS_CONFIG[bay.selectedFront].xpBonus;
    }
    if (bay.selectedRear) {
      totalBonusPrice += ATTACHMENTS_CONFIG[bay.selectedRear].priceBonus;
      totalBonusXp += ATTACHMENTS_CONFIG[bay.selectedRear].xpBonus;
    }
  }

  const rackCap = getRetrofitRackCapacity();
  const rackUsed = getRetrofitRackCount();

  card.innerHTML = `
    <p>${workerIcons[w.rank - 1]} Монтажник: <b>${w.rank} разр.</b> • Стеллаж навески: <b>${rackUsed}/${rackCap}</b></p>
    <div class="worker-block">
      <b>🚜 Трактор со склада:</b>
      ${tractorSelectHtml}
    </div>
    ${attachSelectHtml}
    ${selectedTr ? `<p style="color:#f0cf7d">Итоговая цена трактора: <b>${selectedTr.sellPrice + totalBonusPrice} 💰</b> (+${totalBonusXp} XP)</p>` : ""}
    <button id="start-bay-btn" type="button" ${canStartRetrofitBay(bayIdx) ? "" : "disabled"}>
      ▶ Загнать трактор и начать монтаж (${durationText(getRetrofitBayDuration(bayIdx))})
    </button>
  `;

  card.querySelector("#bay-tractor-select")?.addEventListener("change", (e) => selectTractorForBay(bayIdx, e.target.value));
  card.querySelectorAll("button[data-att]").forEach(btn => {
    btn.addEventListener("click", () => toggleBayAttachment(bayIdx, btn.dataset.slot, btn.dataset.att));
  });
  card.querySelector("#start-bay-btn")?.addEventListener("click", () => startRetrofitBay(bayIdx));
  container.appendChild(card);
}
/* ================= 2. КАРТОЧКА МОНТАЖНИКА СТАПЕЛЯ ЦЕХА ДООСНАЩЕНИЯ ================= */
function renderRetrofitWorkerCard(container, bayIdx) {
  const bay = retrofitShop?.bays?.[bayIdx];
  const w = bay?.worker;
  const card = document.createElement("div");
  card.className = "post";

  if (!bay || !bay.unlocked) {
    card.innerHTML = `<p>Стапель №${bayIdx + 1} ещё не открыт.</p>`;
    container.appendChild(card);
    return;
  }

  if (!w || !w.hired) {
    const hireCost = RETROFIT_CONFIG.bayWorkerHireCosts[bayIdx] || 220;
    card.innerHTML = `
      <p>На стапеле №${bayIdx + 1} нет слесаря-монтажника.</p>
      <button id="hire-rw-btn" type="button" ${money < hireCost ? "disabled" : ""}>👷 Нанять монтажника (${hireCost} 💰)</button>
    `;
    card.querySelector("#hire-rw-btn").addEventListener("click", () => hireRetrofitWorker(bayIdx));
    container.appendChild(card);
    return;
  }

  const busy = bay.status === "working";
  const rCfg = RANK_CONFIG[w.rank];
  const ready = w.rank < 4 && w.builtCount >= rCfg.nextExp;
  const tCfg = TOOL_CONFIG[w.tool], nTool = TOOL_CONFIG[w.tool + 1];

  card.innerHTML = `
    <div class="worker-block">
      <b>🎓 ${rCfg.title}</b> (монтажей: ${w.builtCount})
      ${w.rank < 4 ? `<button id="up-rw-rank" type="button" ${ready && !busy && money >= rCfg.upgradeCost ? "" : "disabled"}>
        ${ready ? `⬆️ До ${w.rank + 1} разряда (${rCfg.upgradeCost} 💰)` : `Опыт: ${w.builtCount}/${rCfg.nextExp}`}
      </button>` : "<p>Максимальный разряд</p>"}
    </div>
    <div class="worker-block">
      <b>${tCfg.icon} ${tCfg.name} (${w.tool} lvl)</b>
      ${nTool ? `<button id="up-rw-tool" type="button" ${!busy && money >= tCfg.upgradeCost ? "" : "disabled"}>Купить ${nTool.name} (${tCfg.upgradeCost} 💰)</button>` : "<p>Максимум</p>"}
    </div>
  `;

  card.querySelector("#up-rw-rank")?.addEventListener("click", () => upgradeRetrofitWorkerRank(bayIdx));
  card.querySelector("#up-rw-tool")?.addEventListener("click", () => upgradeRetrofitWorkerTool(bayIdx));
  container.appendChild(card);
}
