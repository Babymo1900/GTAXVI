const STEPS = ["Intent", "Brief", "Map", "Placements", "Buy", "Measure"];

export default function StageProgress({ campaign, venueCount = 0, placementCount = 0 }) {
  const done = [
    Boolean(campaign.intent_id || campaign.intent_title),
    Boolean(campaign.brief_statement),
    venueCount > 0,
    placementCount > 0,
    ["buying", "measured"].includes(campaign.status),
    campaign.status === "measured",
  ];

  return (
    <ol className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-6">
      {STEPS.map((step, index) => {
        const complete = done[index];
        return (
          <li key={step} className="bg-card px-3 py-3">
            <p className={`font-mono text-[10px] uppercase tracking-[0.18em] ${complete ? "text-primary" : "text-muted-foreground"}`}>
              {String(index + 1).padStart(2, "0")}
            </p>
            <p className={`mt-1 text-[12px] leading-tight ${complete ? "text-foreground" : "text-muted-foreground"}`}>{step}</p>
            <span className={`mt-2 block h-0.5 w-6 rounded-full ${complete ? "bg-primary" : "bg-border"}`} />
          </li>
        );
      })}
    </ol>
  );
}