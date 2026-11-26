// Saved requirements only: never consume checkbox state or stock/coverage quantities.
const id = value => typeof value === "string" ? value : String(value?._id || "");
export function savedEventItemQuantities(allocations, eventId) {
  const totals = {}, seen = new Map();
  if (!eventId) return totals;
  for (const allocation of allocations) {
    if (id(allocation.event) !== eventId || allocation.status === "Cancelled") continue;
    if (!id(allocation._id) || !Array.isArray(allocation.items)) throw new Error("Saved event allocations are incomplete.");
    for (const line of allocation.items) {
      if (line.status === "Cancelled") continue;
      const item = id(line.item), lineId = id(line._id), quantity = line.requiredQuantity;
      if (!item || !lineId || !Number.isSafeInteger(quantity) || quantity < 0) throw new Error("Saved event quantities are unavailable.");
      const key = `${id(allocation._id)}:${lineId}`;
      const signature = `${item}:${quantity}`;
      if (seen.has(key)) {
        if (seen.get(key) !== signature) throw new Error("Saved event quantities changed. Refresh to retry.");
        continue;
      }
      seen.set(key, signature);
      totals[item] = (totals[item] || 0) + quantity;
    }
  }
  return totals;
}
export async function loadSavedEventItemQuantities(listAllocations, eventId) {
  if (!eventId) throw new Error("An event identity is required.");
  const allocations = [], pages = new Set();
  for (let page = 1; ; page += 1) {
    const response = await listAllocations({ event: eventId, page, limit: 100 });
    const data = response.data?.data;
    if (!Array.isArray(data?.entries) || typeof data.pagination?.hasNextPage !== "boolean") throw new Error("Saved event allocations could not be loaded.");
    const fingerprint = JSON.stringify(data.entries.map(entry => entry._id));
    if (data.pagination.hasNextPage && (!data.entries.length || pages.has(fingerprint))) throw new Error("Saved event allocation list is incomplete.");
    pages.add(fingerprint);
    allocations.push(...data.entries);
    if (!data.pagination.hasNextPage) return { eventId, quantities: savedEventItemQuantities(allocations, eventId) };
  }
}
export function visibleSavedEventQuantities(eventId, query) {
  return eventId && query.status === "success" && !query.isFetching && !query.isPlaceholderData && query.data?.eventId === eventId
    ? query.data.quantities : {};
}
