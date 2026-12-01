export const PAYROLL_MONTH_STORAGE_KEY = 'employee-payroll-month-filter';

export function getCurrentPayrollMonth() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric',
  }).formatToParts(new Date());
  return {
    year: Number(parts.find(({ type }) => type === 'year').value),
    month: Number(parts.find(({ type }) => type === 'month').value),
  };
}

export function getStoredPayrollMonth() {
  const current = getCurrentPayrollMonth();
  try {
    const saved = JSON.parse(localStorage.getItem(PAYROLL_MONTH_STORAGE_KEY));
    const period = saved?.year * 12 + saved?.month;
    if (Number.isInteger(saved?.year) && Number.isInteger(saved?.month)
      && saved.month >= 1 && saved.month <= 12
      && period >= 2026 * 12 + 7 && period <= current.year * 12 + current.month) {
      return { year: saved.year, month: saved.month };
    }
  } catch { /* Unavailable or invalid storage falls back to the current month. */ }
  return current;
}

export function storePayrollMonth(filters) {
  try {
    localStorage.setItem(PAYROLL_MONTH_STORAGE_KEY, JSON.stringify(filters));
  } catch { /* Month navigation remains available when storage is blocked. */ }
}
