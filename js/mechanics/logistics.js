/* ================= 1. КООРДИНАТЫ ПЛОЩАДОК ПОСТОВ, СТАПЕЛЕЙ И ШЛЮЗА ================= */
var orderCart = window.orderCart || {};
let manualTransferQueue = [];

function getPostContainerX(postIndex) {
  return SHOP_OFFSET_X + postIndex * 200 + 132;
}

function getPostRackX(postIndex) {
  return SHOP_OFFSET_X + postIndex * 200 + 58;
}

/* ================= 2. ПРОПОРЦИОНАЛЬНЫЕ КВОТЫ ДЕТАЛЕЙ НА СТЕЛЛАЖЕ ================= */
function getPartRackLimit(postIndex, partId, lineId = activeWorkshopId) {
  const rackCap = getRackCapacity(lineId);
  const needs = getPostNeeds(postIndex, lineId);
  const partNeed = needs[partId] || 0;
  if (partNeed <= 0) return 0;

  const totalNeedPerBuild = Object.values(needs).reduce((sum, n) => sum + (n || 0), 0);
  if (totalNeedPerBuild <= 0) return rackCap;

  const limit = Math.floor((rackCap * partNeed) / totalNeedPerBuild);
  return Math.max(partNeed, limit);
}

/* ================= 3. УПРАВЛЕНИЕ КОРЗИНОЙ, ТРАКТОРОКОМПЛЕКТАМИ И МОДУЛЯМИ НАВЕСКИ ================= */
function makeCartKey(itemId, targetWorkshopId = activeWorkshopId) {
  return `${targetWorkshopId}:${itemId}`;
}

function parseCartKey(cartKey) {
  const idx = cartKey.indexOf(":");
  if (idx === -1) return { targetId: activeWorkshopId, itemId: cartKey };
  return { targetId: cartKey.slice(0, idx), itemId: cartKey.slice(idx + 1) };
}

function getCatalogItem(itemId) {
  if (partsCatalog[itemId]) return { ...partsCatalog[itemId], isAttachment: false };
  if (typeof ATTACHMENTS_CONFIG !== "undefined" && ATTACHMENTS_CONFIG[itemId]) {
    return { ...ATTACHMENTS_CONFIG[itemId], post: 0, isAttachment: true };
  }
  return null;
}

function getItemUnitPrice(basePrice) {
  return typeof getEffectivePartPrice === "function" ? getEffectivePartPrice(basePrice) : basePrice;
}

function addToCart(itemId, delta, targetWorkshopId = activeWorkshopId) {
  const item = getCatalogItem(itemId);
  if (!item) return;
  const lineId = item.isAttachment ? "retrofit" : targetWorkshopId;
  const key = makeCartKey(itemId, lineId);
  const current = orderCart[key] || 0;
  const next = Math.max(0, Math.min(99, current + delta));

  if (next === 0) delete orderCart[key];
  else orderCart[key] = next;

  if (typeof renderShopModal === "function") renderShopModal();
}

function getTractorKitInfo(lineId = activeWorkshopId) {
  const model = getLineModel(lineId);
  let totalCost = 0;
  let totalItems = 0;
  const parts = {};
  model.postRecipes.forEach(recipe => {
    for (const [partId, qty] of Object.entries(recipe)) {
      const part = partsCatalog[partId];
      if (!part) continue;
      parts[partId] = (parts[partId] || 0) + qty;
      totalItems += qty;
      totalCost += getItemUnitPrice(part.price) * qty;
    }
  });

  return { model, parts, totalItems, totalCost };
}

function addTractorKitToCart(lineId = activeWorkshopId, kitsCount = 1) {
  const targetLineId = lineId === "retrofit" ? "line-1" : lineId;
  const { model, parts } = getTractorKitInfo(targetLineId);
  for (const [partId, qty] of Object.entries(parts)) {
    const key = makeCartKey(partId, targetLineId);
    orderCart[key] = Math.min(99, (orderCart[key] || 0) + qty * kitsCount);
  }
  showMessage(`📦 В заказ добавлен тракторокомплект ${model.name} (${kitsCount} шт.).`);
  if (typeof renderShopModal === "function") renderShopModal();
}

function clearCart() {
  orderCart = {};
  if (typeof renderShopModal === "function") renderShopModal();
}

function getCartSummary() {
  let totalItems = 0;
  let totalCost = 0;

  for (const [key, qty] of Object.entries(orderCart)) {
    const { itemId } = parseCartKey(key);
    const item = getCatalogItem(itemId);
    if (!item || qty <= 0) continue;
    totalItems += qty;
    totalCost += getItemUnitPrice(item.price) * qty;
  }

  const deliveryTime = totalItems > 0 ? DELIVERY_BASE_TIME + totalItems * DELIVERY_PER_ITEM_TIME : 0;
  return { totalItems, totalCost, deliveryTime };
}

function buildCargoListFromCart() {
  const grouped = new Map();
  for (const [key, qty] of Object.entries(orderCart)) {
    const { targetId, itemId } = parseCartKey(key);
    const item = getCatalogItem(itemId);
    if (!item || qty <= 0) continue;

    const lineId = item.isAttachment ? "retrofit" : targetId;
    const postIdx = item.isAttachment ? 0 : item.post;
    const groupKey = `${lineId}:${postIdx}`;
    if (!grouped.has(groupKey)) grouped.set(groupKey, { lineId, postIndex: postIdx, parts: {} });
    const entry = grouped.get(groupKey);
    entry.parts[itemId] = (entry.parts[itemId] || 0) + qty;
  }
  return Array.from(grouped.values()).sort((a, b) => a.postIndex - b.postIndex);
}

function isTruckBusy() {
  return activeDelivery !== null || truckState.phase !== "absent";
}

function canSubmitOrder() {
  if (isTruckBusy()) return false;
  const { totalItems, totalCost } = getCartSummary();
  return totalItems > 0 && money >= totalCost;
}
function submitPartsOrder() {
  if (!canSubmitOrder()) return;
  const { totalItems, totalCost, deliveryTime } = getCartSummary();
  const cargo = buildCargoListFromCart();
  const now = performance.now();

  money -= totalCost;
  stats.moneySpent = (stats.moneySpent || 0) + totalCost;
  orderCart = {};

  activeDelivery = {
    startedAt: now,
    endsAt: now + deliveryTime,
    totalItems,
    cargo
  };

  if (typeof playFactorySound === "function") playFactorySound("horn");
  showMessage(`🚚 Заказ оформлен (${totalItems} шт.)! Фура прибудет через ${durationText(deliveryTime)}.`);
  if (typeof renderShopModal === "function") renderShopModal();
  render();
}

/* ================= 4. РУЧНОЙ УВОЗ/ПРИВОЗ ВЫБРАННОГО КОЛИЧЕСТВА ДЕТАЛЕЙ ПОГРУЗЧИКОМ ================= */
function getContainerTotalParts(container) {
  if (!container || !container.parts) return 0;
  return Object.values(container.parts).reduce((sum, n) => sum + (n || 0), 0);
}

function requestMovePartToWarehouse(postIndex, partId, qty, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const avail = line.inventory[partId] || 0;
  const moveQty = Math.max(0, Math.min(avail, qty));
  if (moveQty <= 0) return;

  line.inventory[partId] -= moveQty;
  manualTransferQueue.push({ type: "toWarehouse", lineId, postIndex, partId, qty: moveQty });
  showMessage(`📤 Погрузчик вызван: увезти ${partsCatalog[partId]?.name} (${moveQty} шт.) на Склад.`);
  render();
}

function requestMovePartToPost(postIndex, partId, qty, lineId = activeWorkshopId) {
  const line = getLine(lineId);
  const inWh = warehouseParts[partId] || 0;
  const freeRack = Math.max(0, getRackCapacity(lineId) - getPostRackCount(postIndex, lineId));
  const moveQty = Math.max(0, Math.min(inWh, freeRack, qty));
  if (moveQty <= 0) return;

  warehouseParts[partId] -= moveQty;
  manualTransferQueue.push({ type: "toPost", lineId, postIndex, partId, qty: moveQty });
  showMessage(`📥 Погрузчик вызван: привезти ${partsCatalog[partId]?.name} (${moveQty} шт.) на Пост ${postIndex + 1}.`);
  render();
}

function takeWarehouseBatchForPost(postIndex, lineId) {
  const needs = getPostNeeds(postIndex, lineId);
  const line = getLine(lineId);
  const batch = {};
  let taken = 0;

  for (const partId of Object.keys(needs)) {
    const avail = warehouseParts[partId] || 0;
    const limit = getPartRackLimit(postIndex, partId, lineId);
    const canAdd = Math.max(0, limit - (line.inventory[partId] || 0));
    const take = Math.min(avail, canAdd);
    if (take > 0) {
      warehouseParts[partId] -= take;
      batch[partId] = take;
      taken += take;
    }
  }
  return taken > 0 ? batch : null;
}

/* ================= 5. ОБНОВЛЕНИЕ ДОСТАВКИ, ФУРЫ, ПОГРУЗЧИКА И СТЕЛЛАЖЕЙ ================= */
function isForkliftVisibleOnLine(lineId = activeWorkshopId) {
  if (!forkliftState) return false;
  const ownerLine = forkliftState.targetLineId || "line-1";
  return ownerLine === lineId;
}

function isTruckVisibleOnLine(lineId = activeWorkshopId) {
  if (!truckState || truckState.phase === "absent") return false;
  const truckLine = truckState.cargo[0]?.lineId || forkliftState.targetLineId || "line-1";
  return truckLine === lineId;
}


function isTruckVisibleOnLine(lineId = activeWorkshopId) {
  if (!truckState || truckState.phase === "absent") return false;
  const truckLine = truckState.cargo[0]?.lineId || forkliftState.targetLineId || "line-1";
  return truckLine === lineId;
}

function setForkliftTarget(targetX, lineId = forkliftState.targetLineId) {
  forkliftState.targetX = targetX;
  if (Math.abs(targetX - forkliftState.x) > 2) {
    forkliftState.dir = targetX > forkliftState.x ? 1 : -1;
  }
  if (lineId === activeWorkshopId && typeof playFactorySound === "function") {
    playFactorySound("forklift");
  }
}

function updateLogistics(dtSec, now) {
  let changed = false;

  if (activeDelivery && now >= activeDelivery.endsAt) {
    truckState = { phase: "entering", x: -240, cargo: activeDelivery.cargo };
    activeDelivery = null;
    if (typeof playFactorySound === "function") playFactorySound("horn");
    showMessage("🚚 Фура с грузом прибыла в шлюз!");
    changed = true;
  }

  const truckSpeed = 190;
  if (truckState.phase === "entering") {
    truckState.x += truckSpeed * dtSec;
    if (truckState.x >= 88) { truckState.x = 88; truckState.phase = "parked"; changed = true; }
  } else if (truckState.phase === "leaving") {
    truckState.x -= truckSpeed * dtSec;
    if (truckState.x <= -240) { truckState.x = -240; truckState.phase = "absent"; truckState.cargo = []; changed = true; }
  }

  const gateLoadX = 295;
  const openLines = Object.values(lines).filter(l => l.unlocked);
  if (forkliftState.action === "idle") {
    if (manualTransferQueue.length > 0) {
      const task = manualTransferQueue.shift();
      forkliftState.carrying = { type: "full", lineId: task.lineId, postIndex: task.postIndex, parts: { [task.partId]: task.qty } };
      forkliftState.action = task.type === "toPost" ? "toPost" : "toPickupManual";
      forkliftState.targetLineId = task.lineId;
      setForkliftTarget(getPostContainerX(task.postIndex), task.lineId);
      changed = true;
    } else if (truckState.phase === "parked" && truckState.cargo.length > 0) {
      const nextCargo = truckState.cargo[0];
      forkliftState.targetLineId = nextCargo.lineId || "line-1";
      forkliftState.action = "toTruck";
      setForkliftTarget(gateLoadX, forkliftState.targetLineId);
      changed = true;
    } else {
      let foundPickup = null;
      for (const line of openLines) {
        const pIdx = line.postContainers.findIndex((c, idx) => {
          if (!c) return false;
          if (c.state === "empty") return true;
          if (c.state === "full" && line.workerLogistics[idx]?.type !== "unload") {
            return !Object.entries(c.parts).some(([pid, q]) => q > 0 && (line.inventory[pid] || 0) < getPartRackLimit(idx, pid, line.id));
          }
          return false;
        });
        if (pIdx !== -1) { foundPickup = { lineId: line.id, postIndex: pIdx }; break; }
      }

      if (foundPickup) {
        forkliftState.action = "toPickupPost";
        forkliftState.targetLineId = foundPickup.lineId;
        forkliftState.targetPost = foundPickup.postIndex;
        setForkliftTarget(getPostContainerX(foundPickup.postIndex), foundPickup.lineId);
        changed = true;
      } else {
        let foundRefill = null;
        for (const line of openLines) {
          for (let idx = 0; idx < definitions.length; idx++) {
            if (line.postContainers[idx] !== null) continue;
            const batch = takeWarehouseBatchForPost(idx, line.id);
            if (batch) { foundRefill = { lineId: line.id, postIndex: idx, batch }; break; }
          }
          if (foundRefill) break;
        }
        if (foundRefill) {
          forkliftState.carrying = { type: "full", lineId: foundRefill.lineId, postIndex: foundRefill.postIndex, parts: foundRefill.batch };
          forkliftState.action = "toPost";
          forkliftState.targetLineId = foundRefill.lineId;
          setForkliftTarget(getPostContainerX(foundRefill.postIndex), foundRefill.lineId);
          changed = true;
        } else if (truckState.phase === "parked" && truckState.cargo.length === 0) {
          truckState.phase = "leaving";
          changed = true;
        }
      }
    }
  } else {
    const dx = forkliftState.targetX - forkliftState.x;
    if (Math.abs(dx) > 3) {
      forkliftState.dir = dx > 0 ? 1 : -1;
      forkliftState.x += forkliftState.dir * Math.min(Math.abs(dx), FORKLIFT_SPEED_PX_PER_SEC * dtSec);
    } else {
      forkliftState.x = forkliftState.targetX;
      if (forkliftState.action === "toTruck") {
        if (truckState.phase === "parked" && truckState.cargo.length > 0) {
          const nextItem = truckState.cargo.shift();
          forkliftState.carrying = { type: "full", lineId: nextItem.lineId || "line-1", postIndex: nextItem.postIndex, parts: nextItem.parts };
          forkliftState.action = "toPost";
          forkliftState.targetLineId = forkliftState.carrying.lineId;
          setForkliftTarget(getPostContainerX(nextItem.postIndex), forkliftState.carrying.lineId);
        } else forkliftState.action = "idle";
      } else if (forkliftState.action === "toPost" && forkliftState.carrying) {
        if (forkliftState.carrying.lineId === "retrofit" && retrofitShop) {
          const cap = getRetrofitRackCapacity();
          for (const [attId, qty] of Object.entries(forkliftState.carrying.parts)) {
            const free = Math.max(0, cap - getRetrofitRackCount());
            const toRack = Math.min(qty, free);
            const toWh = qty - toRack;
            if (toRack > 0) retrofitShop.inventory[attId] = (retrofitShop.inventory[attId] || 0) + toRack;
            if (toWh > 0) warehouseAttachments[attId] = (warehouseAttachments[attId] || 0) + toWh;
          }
        } else {
          const targetLine = getLine(forkliftState.carrying.lineId);
          const idx = forkliftState.carrying.postIndex;
          const existing = targetLine.postContainers[idx];
          if (existing && existing.state === "full") {
            for (const [id, qty] of Object.entries(forkliftState.carrying.parts)) existing.parts[id] = (existing.parts[id] || 0) + qty;
          } else targetLine.postContainers[idx] = { state: "full", parts: { ...forkliftState.carrying.parts } };
        }
        forkliftState.carrying = null;
        forkliftState.action = "idle";
      } else if (forkliftState.action === "toPickupManual") {
        forkliftState.action = "toWarehouse";
        setForkliftTarget(gateLoadX, forkliftState.targetLineId);
      } else if (forkliftState.action === "toPickupPost") {
        const targetLine = getLine(forkliftState.targetLineId);
        const cont = targetLine.postContainers[forkliftState.targetPost];
        if (cont) {
          targetLine.postContainers[forkliftState.targetPost] = null;
          forkliftState.carrying = { type: cont.state === "full" ? "full" : "empty", lineId: targetLine.id, postIndex: forkliftState.targetPost, parts: cont.parts || {} };
          forkliftState.action = "toWarehouse";
          setForkliftTarget(gateLoadX, targetLine.id);
        } else forkliftState.action = "idle";
      } else if (forkliftState.action === "toWarehouse") {
        const carry = forkliftState.carrying;
        if (carry && carry.type === "full" && carry.parts) {
          for (const [id, qty] of Object.entries(carry.parts)) warehouseParts[id] = (warehouseParts[id] || 0) + (qty || 0);
        }
        forkliftState.carrying = null;
        forkliftState.action = "idle";
      }
      changed = true;
    }
  }

  for (const line of openLines) {
    for (let i = 0; i < definitions.length; i++) {
      const act = line.workerLogistics[i];
      if (act) {
        if (act.type === "fetch" && now >= act.endsAt) { line.workerLogistics[i] = null; changed = true; }
        if (act.type === "unload" && now >= act.endsAt) {
          line.workerLogistics[i] = null;
          const container = line.postContainers[i];
          if (container && container.state === "full") {
            const entry = Object.entries(container.parts).find(([pid, q]) => q > 0 && (line.inventory[pid] || 0) < getPartRackLimit(i, pid, line.id));
            if (entry) {
              container.parts[entry[0]] -= 1;
              line.inventory[entry[0]] = (line.inventory[entry[0]] || 0) + 1;
              if (getContainerTotalParts(container) <= 0) container.state = "empty";
            }
          }
          changed = true;
        }
        continue;
      }
      const w = line.workers[i], container = line.postContainers[i];
      if (!w || !w.hired || isWorkerBusy(i, line.id) || !container || container.state !== "full") continue;
      if (getContainerTotalParts(container) <= 0) { container.state = "empty"; changed = true; continue; }
      if (Object.entries(container.parts).some(([pid, q]) => q > 0 && (line.inventory[pid] || 0) < getPartRackLimit(i, pid, line.id))) {
        line.workerLogistics[i] = { type: "unload", startedAt: now, endsAt: now + workerUnloadDuration(i, line.id), postIndex: i };
        changed = true;
      }
    }
  }
  return changed;
}
