/**
 * Formatting helpers for CloudWise currency, percentages, and durations.
 */

export function formatINR(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "₹0.00";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value, decimals = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0%";
  return `${num.toFixed(decimals)}%`;
}

export function formatRps(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return "0 RPS";
  return `${Math.round(num)} RPS`;
}
