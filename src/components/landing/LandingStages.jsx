const STAGES = [
  {
    n: "01",
    name: "Intent",
    body: "Import the prompts buyers actually type. Each card keeps persona, buyer stage, visibility and the product feature apart.",
  },
  {
    n: "02",
    name: "Brief",
    body: "Brand, market, flight, budget, objective — plus the markdown research pack that gets pushed to your agent.",
  },
  {
    n: "03",
    name: "Map",
    body: "Real venues where the need happens, where the buyer passes through, and where they are already comparing.",
  },
  {
    n: "04",
    name: "Out of home",
    body: "Format, timing, cost, fit score and a creative headline that states only the claim you can defend.",
  },
  {
    n: "05",
    name: "Buy",
    body: "Bids run against the spend cap with the buying fee in the open. Won, pending, booked, or flagged for a manual buy.",
  },
  {
    n: "06",
    name: "Measure",
    body: "Log what actually ran, get a readout that says what it cannot prove, and one concrete next test.",
  },
];

export default function LandingStages() {
  return (
    <section id="stages" className="border-b border-border/60 bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="label-xs">The desk</p>
          <h2 className="mt-3 font-display text-[34px] leading-[1.02] tracking-tight sm:text-[44px]">
            Six stages, one campaign
          </h2>
          <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
            Every stage saves, so a campaign can stop on Thursday and pick up on Monday without losing the reasoning behind a venue.
          </p>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {STAGES.map((stage) => (
            <article key={stage.n} className="group bg-card p-6 transition-colors hover:bg-secondary/40">
              <div className="flex items-baseline justify-between">
                <span className="num text-[11px] tracking-[0.2em] text-primary">{stage.n}</span>
                <span className="h-1 w-8 rounded-full bg-border transition-colors group-hover:bg-primary" />
              </div>
              <h3 className="mt-5 font-display text-[22px] leading-none tracking-tight">{stage.name}</h3>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{stage.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}