const GOAL_INTENT = { awareness: 0.85, consideration: 1, conversions: 1.18, retention: 0.92 };

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export function flightDays(start, end) {
  const from = Date.parse(start || "");
  const to = Date.parse(end || "");
  if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) return 60;
  return Math.max(7, Math.round((to - from) / 86400000));
}

export function money(value, { cents = false } = {}) {
  return (Number(value) || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}

export function compactNumber(value) {
  const n = Number(value) || 0;
  if (n >= 1000000) return `${round2(n / 1000000)}M`;
  if (n >= 1000) return `${round2(n / 1000)}k`;
  return String(n);
}

export { GOAL_INTENT };