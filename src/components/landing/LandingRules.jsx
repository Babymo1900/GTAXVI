const RULES = [
  {
    title: "Visibility, prompt by prompt",
    body: "How visible you are is read for each exact prompt, never averaged into a single flattering number.",
  },
  {
    title: "Unverified stays off the buy list",
    body: "A venue with no bookable inventory still belongs on the map — as a hypothesis, not a line item.",
  },
  {
    title: "The fee is always in the open",
    body: "Every committed price carries the 15% buying fee, so the spend cap is the cap you actually pay.",
  },
  {
    title: "Scans are one action",
    body: "The readout credits a QR scan as a scan. It never pretends to know which sale it caused.",
  },
];

export default function LandingRules() {
  return (
    <section id="rules" className="border-b border-border/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="label-xs">The discipline</p>
            <h2 className="mt-3 font-display text-[34px] leading-[1.02] tracking-tight sm:text-[44px]">
              What it refuses
              <span className="block text-primary">to fake</span>
            </h2>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-muted-foreground">
              A planner is only useful if it tells you where the evidence stops. These four rules hold at every stage.
            </p>
          </div>

          <ul className="divide-y divide-border/70 border-y border-border/70">
            {RULES.map((rule) => (
              <li key={rule.title} className="grid gap-2 py-6 sm:grid-cols-[0.9fr_1.1fr] sm:gap-8">
                <h3 className="font-display text-[18px] leading-snug tracking-tight">{rule.title}</h3>
                <p className="text-[13px] leading-relaxed text-muted-foreground">{rule.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}