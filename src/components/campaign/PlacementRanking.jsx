import Panel from "@/components/Panel";
import { FORMAT_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";
import { rankPlacements, suggestSpend } from "@/lib/roi";

const MODE_LABEL = { fund: "Fund", upsize: "Fund + upsize", partial: "Part fund", hold: "Hold" };
const MODE_TONE = {
  fund: "border-signal/40 bg-signal/10 text-signal",
  upsize: "border-success/40 bg-success/10 text-success",
  partial: "border-heat/40 bg-heat/10 text-heat",
  hold: "border-border bg-muted text-muted-foreground",
};

export default function PlacementRanking({ placements, venues, budget }) {
  const ranked = rankPlacements(placements, venues);
  const { plan, allocated, reserve } = suggestSpend(ranked, budget);
  const biggest = Math.max(...plan.map((row) => row.suggested), 1);

  return (
    <Panel
      title="Ranked by projected ROI"
      meta="Every placement in the plan, ranked by fit score, venue traffic and format against the price. Only approved lines reach the buy list below."
    >
      {plan.length ? (
        <div className="space-y-2.5">
          {plan.map((row, index) => (
            <div key={row.placement.id} className="rounded-lg border border-border/70 bg-black/25 px-3.5 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="num mt-0.5 w-5 shrink-0 text-[12px] text-muted-foreground">{index + 1}</span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-foreground">{row.placement.venue_name}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {FORMAT_LABEL[row.placement.format] || row.placement.format} · fit {row.placement.fit_score || 0}
                      {row.venue?.traffic ? ` · ${row.venue.traffic} traffic` : ""}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="num text-[15px] leading-none text-foreground">{row.multiple.toFixed(1)}×</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">projected</p>
                </div>
              </div>

              <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-border/60">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.round((row.suggested / biggest) * 100)}%` }} />
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <p className="text-[11px] text-muted-foreground">
                  Price {money(row.cost, { cents: true })} · projected return {money(row.projectedValue, { cents: true })}
                </p>
                <p className="flex items-center gap-2 text-[11px]">
                  <span className="num text-[12px] font-medium text-foreground">{money(row.suggested, { cents: true })}</span>
                  <span className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${MODE_TONE[row.mode]}`}>
                    {MODE_LABEL[row.mode]}
                  </span>
                  {row.placement.status !== "approved" ? (
                    <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                      Needs approval
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
          ))}

          <p className="border-t border-border/70 pt-3 text-[11px] leading-relaxed text-muted-foreground">
            Suggested spend is {money(allocated)} of the {money(budget)} cap, with {money(reserve)} held back. Projected ROI is a
            model from fit, traffic and format — read it as a ranking, not a forecast.
          </p>
        </div>
      ) : (
        <p className="py-6 text-center text-[13px] text-muted-foreground">Build the map to price the placements, then they rank here.</p>
      )}
    </Panel>
  );
}