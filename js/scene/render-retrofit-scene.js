/* ================= 1. ОТРИСОВКА СЦЕНЫ ЦЕХА ДООСНАЩЕНИЯ С HD-СПРАЙТАМИ СВАРЩИКОВ ================= */
function renderRetrofitBayItem(bay, idx, bx, now) {
  const isWorking = bay.status === "working";
  const borderColor = !bay.unlocked ? "#48565e" : isWorking ? "#e6be6a" : "#6c7b82";
  const totalDur = Math.max(1, (bay.endsAt || 0) - (bay.startedAt || 0));
  const progress = isWorking ? Math.min(1, Math.max(0, (now - (bay.startedAt || 0)) / totalDur)) : 0;
  const showAttachments = progress >= 0.45;
  const hookVis = isWorking && !showAttachments ? "visible" : "hidden";

  let hookPayloadHtml = "";
  if (isWorking) {
    if (bay.frontAttachment === "front_blade") {
      hookPayloadHtml += `<path d="M${bx + 125} 154 H${bx + 145} L${bx + 149} 182 H${bx + 123} Z" fill="#d99e2b" stroke="#14181a" stroke-width="2"/>`;
    } else if (bay.frontAttachment === "front_bucket") {
      hookPayloadHtml += `<path d="M${bx + 123} 154 H${bx + 146} L${bx + 152} 176 H${bx + 121} Z" fill="#d99e2b" stroke="#14181a" stroke-width="2"/>`;
    } else if (bay.frontAttachment === "front_log_grab") {
      hookPayloadHtml += `<path d="M${bx + 124} 154 C${bx + 148} 154, ${bx + 152} 168, ${bx + 138} 171 C${bx + 152} 173, ${bx + 148} 185, ${bx + 124} 183 Z" fill="#8f2d22" stroke="#14181a" stroke-width="2"/>`;
    } else if (bay.rearAttachment) {
      hookPayloadHtml += `<rect x="${bx + 122}" y="154" width="26" height="20" rx="2" fill="#d99e2b" stroke="#14181a" stroke-width="2"/>`;
    }
  }

  let itemHtml = `
    <g>
      <rect x="${bx - 15}" y="78" width="320" height="192" fill="rgba(20, 26, 29, 0.45)" stroke="${borderColor}" stroke-width="2" stroke-dasharray="${bay.unlocked ? "none" : "8 6"}"/>
      <rect x="${bx - 5}" y="84" width="110" height="22" fill="#181e21" stroke="#6c7b82" stroke-width="1.5"/>
      <text x="${bx + 50}" y="99" text-anchor="middle" fill="#e6be6a" font-size="11" font-weight="bold" font-family="Courier New, monospace">
        СТАПЕЛЬ №${idx + 1}
      </text>
      <text id="bay-timer-${idx}" x="${bx + 115}" y="99" fill="#ff8070" font-size="11" font-weight="bold" font-family="Courier New, monospace"></text>

      <!-- Консольный кран-тельфер стапеля -->
      <rect x="${bx + 275}" y="92" width="16" height="178" fill="#283136" stroke="#14181a" stroke-width="2"/>
      <path d="M${bx + 275} 112 H${bx + 95} V124 H${bx + 275} Z" fill="#3b474d" stroke="#14181a" stroke-width="2"/>
      <line id="retrofit-hook-line-${idx}" x1="${bx + 135}" y1="124" x2="${bx + 135}" y2="146" stroke="#6c7b82" stroke-width="2.5"/>
      <path id="retrofit-hook-grab-${idx}" d="M${bx + 130} 146 H${bx + 140} L${bx + 135} 154 Z" fill="#d99e2b" stroke="#14181a" stroke-width="1.5"/>
      <g id="retrofit-hook-load-${idx}" visibility="${hookVis}">${hookPayloadHtml}</g>
    </g>
  `;

  if (bay.unlocked && isWorking && bay.tractor && typeof tractor === "function") {
    const fAtt = showAttachments ? (bay.frontAttachment || null) : null;
    const rAtt = showAttachments ? (bay.rearAttachment || null) : null;
    itemHtml += `<g id="retrofit-bay-tractor-${idx}">${tractor(bx + 65, true, true, true, bay.tractor.modelId, true, fAtt, rAtt, "5", 0, false)}</g>`;
  }

  itemHtml += `<rect class="post-hitbox" data-post="bay-${idx}" x="${bx - 15}" y="78" width="320" height="192"/>`;

  if (bay.unlocked && bay.worker?.hired && typeof worker === "function") {
    const wx = bx + 206;
    const canRankUp = bay.worker.rank < 4 && bay.worker.builtCount >= RANK_CONFIG[bay.worker.rank].nextExp;
    itemHtml += worker(wx, isWorking, bay.worker, canRankUp, 204, "", isWorking ? "weld" : "idle", "welder");
    itemHtml += `<rect class="post-hitbox" data-post="rworker-${idx}" x="${wx - 30}" y="190" width="60" height="90"/>`;
  }

  return itemHtml;
}


function renderRetrofitScene(scene) {
  if (!scene || !retrofitShop) return;
  const now = performance.now();
  const ox = SHOP_OFFSET_X;
  const rackUsed = getRetrofitRackCount();
  const rackCap = getRetrofitRackCapacity();
  const bayCoords = [ox + 135, ox + 735];

  let html = `
    <defs>
      ${pixelDefs()}
      <clipPath id="gate-clip"><rect x="0" y="80" width="320" height="340"/></clipPath>
    </defs>
    ${typeof shopVerticalExtensionSvg === "function" ? shopVerticalExtensionSvg("retrofit") : ""}
    ${factoryBackdrop("ДООСНАЩЕНИЕ", "Д", "retrofit")}
    ${supplyGateSvg()}
    ${craneBridgeSvg(2)}
    <g transform="translate(${ox + 20} 135)">
      <rect x="0" y="0" width="76" height="123" fill="#1b2226" stroke="#14181a" stroke-width="3"/>
      <line x1="0" y1="41" x2="76" y2="41" stroke="#48565e" stroke-width="2"/>
      <line x1="0" y1="82" x2="76" y2="82" stroke="#48565e" stroke-width="2"/>
      <rect x="10" y="14" width="24" height="22" fill="#3b474d" stroke="#14181a" stroke-width="1.5"/>
      <rect x="40" y="16" width="26" height="20" fill="#7d4e18" stroke="#14181a" stroke-width="1.5"/>
      <rect x="12" y="54" width="52" height="22" fill="#3a434a" stroke="#14181a" stroke-width="1.5"/>
      <rect x="-4" y="-26" width="84" height="20" fill="#181e21" stroke="#48565e" stroke-width="1.5"/>
      <text x="38" y="-12" text-anchor="middle" fill="#e6be6a" font-size="10" font-weight="bold" font-family="Courier New, monospace">МОД: ${rackUsed}/${rackCap}</text>
    </g>
  `;

  retrofitShop.bays.forEach((bay, idx) => {
    html += renderRetrofitBayItem(bay, idx, bayCoords[idx], now);
  });

    if (typeof isTruckVisibleOnLine === "function" ? isTruckVisibleOnLine("retrofit") : truckState.phase !== "absent") {
    html += `<g clip-path="url(#gate-clip)">${deliveryTruckSvg(truckState.x, truckState.cargo.length)}</g>`;
  }

  const showForkliftHere = typeof isForkliftVisibleOnLine === "function"
    ? isForkliftVisibleOnLine("retrofit")
    : (forkliftState.action === "idle" || forkliftState.targetLineId === "retrofit");
  if (showForkliftHere) html += forkliftSvg(forkliftState.x, forkliftState.dir, forkliftState.carrying);
  if (incomeState?.excursion?.active && typeof excursionGroupSvg === "function") {
    html += excursionGroupSvg(incomeState.excursion.x);
  }

  scene.innerHTML = html;
}
