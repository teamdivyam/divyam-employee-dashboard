// A company picker may continue a draft only when all of that draft's active
// item identities are present in the loaded catalog. Never discard historical
// lines from PATCH to work around a missing item; use the normal new-Draft POST.
export function companyRequirementContinuation(candidate, savedLines, catalogItems) {
  if (!candidate) return null;
  const catalogIds = new Set(catalogItems.map(item => String(item._id)));
  const lines = savedLines.filter(line => line.allocationId === candidate.allocationId);
  return lines.length && lines.every(line => catalogIds.has(String(line.itemId))) ? candidate : null;
}
