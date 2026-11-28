const amount = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const imageUrl = value => typeof value === "string" ? value : value?.smallUrl;

export function normalizeOfficeAdvance(record, employee) {
  const source = record || {};
  const received = amount(source.receivedAmount);
  const approvedAdjusted = amount(source.approvedAmount);
  const ledgerBalance = amount(source.balanceAmount);
  const person = source.employee || employee;
  const linked = source.event || source.client;
  let balance = 0;
  const statement = (Array.isArray(source.advanceRecord) ? source.advanceRecord : [])
    .map((entry, index) => ({ ...entry, sourceIndex: index }))
    .sort((a, b) => (Date.parse(a.date) || 0) - (Date.parse(b.date) || 0))
    .map(entry => {
      const credit = /^credit$/i.test(entry.type) ? Math.abs(amount(entry.amount)) : 0;
      const debit = /^debit$/i.test(entry.type) ? Math.abs(amount(entry.amount)) : 0;
      const delta = credit - debit;
      balance += delta;
      return {
        key: entry._id || `${source._id || source.advanceId}-${entry.sourceIndex}`,
        date: entry.date,
        particulars: entry.description || "—",
        status: entry.type || "—",
        credit, debit, delta, balance,
      };
    });
  return {
    id: String(source.advanceId || source._id || "No advances"),
    hasData: Boolean(record),
    employeeName: typeof person === "string" ? person : person?.name || person?.fullName || "—",
    employeeAvatar: imageUrl(person?.profileImage),
    linkedTo: linked ? { ...linked, profileImage: imageUrl(linked.profileImage) } : source.advanceFor || "—",
    receivedOn: source.receivedOn,
    paymentMode: source.paymentMode || "—",
    status: source.status || "—",
    received,
    returnedToOffice: amount(source.returnAmount),
    coverAmount: amount(source.coverAmount),
    approvedAdjusted,
    ledgerBalance,
    estimatedAvailable: ledgerBalance,
    adjustedPercentage: received > 0 ? Math.min(100, Math.max(0, approvedAdjusted / received * 100)) : 0,
    // The endpoint does not supply claim counts, pending totals or settlement details.
    pendingReview: source.pendingReview == null ? null : amount(source.pendingReview),
    adjustedCount: source.adjustedCount ?? null,
    lastAdjustment: source.lastAdjustment,
    finalSettlement: source.finalSettlement,
    statement,
  };
}
