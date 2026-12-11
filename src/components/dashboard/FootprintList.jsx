const TRAFFIC = { low: 1, medium: 2, high: 3 };

function TrafficMeter({ level }) {
  const filled = TRAFFIC[level] || 1;
  return (
    <span className="flex items-center gap-[3px]" aria-label={`${level} foot traffic`}>
      {[1, 2, 3].map((step) => (
        <span key={step} className={`h-2.5 w-[3px] rounded-full ${step <= filled ? "bg-primary" : "bg-border"}`} />
      ))}
    </span>
  );
}

export default function FootprintList({ places }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="hairline flex items-baseline justify-between px-5 py-4">
        <h2 className="font-display text-[19px] tracking-tight">Where they actually are</h2>
        <span className="label-xs">Real-world footprint</span>
      </div>
      <ul className="divide-y divide-border/70">
        {places.map((place) => (
          <li key={place.name} className="flex items-start gap-4 px-5 py-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-[13px] font-medium text-foreground">{place.name}</p>
                <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                  {place.category}
                </span>
              </div>
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{place.why}</p>
            </div>
            <div className="shrink-0 text-right">
              <TrafficMeter level={place.traffic} />
              <p className="mt-1.5 text-[10px] text-muted-foreground">{place.city}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}