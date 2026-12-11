import { round2 } from "@/lib/pricing";

// How much a venue's foot traffic and the format add to the odds a dollar works.
const TRAFFIC_FACTOR = { low: 0.75, medium: 1, high: 1.25 };
const FORMAT_FACTOR = { digital_screen: 1.1, transit: 1.05, audio: 1, ooh_display: 0.95, poster: 0.9, print: 0.85 };

// A projection, built only from what the plan already knows: audience fit, venue traffic, format.
export function rankPlacements(placements, venues = []) {
  const byId = new Map(venues.map((venue) => [venue.id, venue]));

  return placements
    .map((placement) => {
      const venue = byId.get(placement.venue_id);
      const fit = Math.min(Math.max(Number(placement.fit_score) || 0, 0), 100) / 100;
      const traffic = TRAFFIC_FACTOR[venue?.traffic] ?? 1;
      const format = FORMAT_FACTOR[placement.format] ?? 1;
      const cost = Number(placement.cost) || 0;
      const strength = fit * traffic * format;
      const multiple = round2(0.6 + strength * 2);

      return {
        placement,
        venue,
        cost,
        strength,
        multiple,
        projectedValue: round2(cost * multiple),
      };
    })
    .sort((a, b) => b.multiple - a.multiple || b.strength - a.strength);
}

// Book every line at its price, then upsize the strongest ones with what is left — never more than half again.
export function suggestSpend(rows, budget) {
  const cap = Math.max(Number(budget) || 0, 0);
  const totalCost = round2(rows.reduce((sum, row) => sum + row.cost, 0));

  if (cap >= totalCost) {
    const surplus = round2(cap - totalCost);
    const weight = rows.reduce((sum, row) => sum + row.strength, 0) || 1;
    const plan = rows.map((row) => {
      const extra = Math.min(round2((surplus * row.strength) / weight), round2(row.cost * 0.5));
      return { ...row, suggested: round2(row.cost + extra), mode: extra > 0 ? "upsize" : "fund" };
    });
    const used = round2(plan.reduce((sum, row) => sum + row.suggested, 0));
    return { plan, totalCost, allocated: used, reserve: round2(cap - used) };
  }

  // Not enough to buy everything: fund down the ranking until the money runs out.
  let left = cap;
  const plan = rows.map((row) => {
    if (left >= row.cost) {
      left = round2(left - row.cost);
      return { ...row, suggested: row.cost, mode: "fund" };
    }
    const partial = left >= row.cost * 0.5 ? left : 0;
    left = round2(left - partial);
    return { ...row, suggested: round2(partial), mode: partial ? "partial" : "hold" };
  });

  return {
    plan,
    totalCost,
    allocated: round2(cap - left),
    reserve: round2(left),
  };
}