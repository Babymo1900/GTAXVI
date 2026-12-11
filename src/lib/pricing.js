const GOAL_INTENT = { awareness: 0.85, consideration: 1, conversions: 1.18, retention: 0.92 };

export const GOAL_LABEL = {
  awareness: "Awareness",
  consideration: "Consideration",
  conversions: "Conversions",
  retention: "Retention",
};

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Denser real-world presence in a market means more advertisers chasing the same
// attention, so every bid in that market is priced slightly higher.
export function competitionFactor(places = []) {
  const high = places.filter((p) => p.traffic === "high").length;
  const medium = places.filter((p) => p.traffic === "medium").length;
  return round2(Math.min(1 + high * 0.045 + medium * 0.02, 1.22));
}

// The price we put on one bid: the channel's realistic mid-market rate, moved by
// how contested that inventory is, how hard the campaign is pushing, and how
// crowded the local market is. Always held inside the channel's sane range.
const SANE_CEILING = { cpc: 12, cpm: 60, cpa: 240 };

export function priceBid({ low, high, demand = 3, goal, competition = 1, strategy = "cpc" }) {
  const floor = Number(low) || 0.1;
  const ceiling = Number(high) || floor * 2;
  const mid = (floor + ceiling) / 2;
  const demandFactor = 0.8 + (Math.min(Math.max(Number(demand) || 3, 1), 5) - 1) * 0.1;
  const intent = GOAL_INTENT[goal] ?? 1;
  const raw = mid * demandFactor * intent * competition;
  const hardCeiling = SANE_CEILING[strategy] ?? SANE_CEILING.cpc;
  return round2(Math.min(Math.max(raw, floor * 0.8), Math.min(ceiling * 1.3, hardCeiling)));
}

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