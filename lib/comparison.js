/**
 * Cost comparison helpers for CloudWise estimate results.
 */

export function findCheapestOption(costs) {
  if (!Array.isArray(costs) || costs.length === 0) return null;
  return costs.reduce((best, item) => (item.total < best.total ? item : best));
}

export function rankCostOptions(costs) {
  if (!Array.isArray(costs)) return [];
  return [...costs].sort((a, b) => a.total - b.total);
}

export function calculateSavings(baselineTotal, alternativeTotal) {
  const base = Number(baselineTotal);
  const alt = Number(alternativeTotal);
  if (!Number.isFinite(base) || !Number.isFinite(alt) || base <= 0) {
    return { amount: 0, percent: 0 };
  }
  const amount = Math.round((base - alt) * 100) / 100;
  const percent = Math.round(((base - alt) / base) * 10000) / 100;
  return { amount, percent };
}
