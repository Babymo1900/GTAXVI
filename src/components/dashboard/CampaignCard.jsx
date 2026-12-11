import { Link } from "@tanstack/react-router";

const STATUS = {
  draft: "border-border bg-muted text-muted-foreground",
  planned: "border-primary/25 bg-primary/10 text-primary",
  approved: "border-emerald-600/25 bg-emerald-600/10 text-emerald-700",
};

export default function CampaignCard({ campaign }) {
  const { id, name, brand, goal, status, persona, geo, budget, channels } = campaign;

  return (
    <Link
      to="/campaigns/$campaignId"
      params={{ campaignId: id }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_18px_40px_-24px_rgba(30,25,20,0.35)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label-xs truncate">{brand}</p>
          <h3 className="mt-2 font-display text-[23px] leading-tight tracking-tight text-foreground">{name}</h3>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${STATUS[status] || STATUS.draft}`}>
          {status}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{persona}</p>

      {geo.length ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {geo.map((place) => (
            <span key={place} className="rounded-md bg-secondary px-2 py-1 text-[11px] text-secondary-foreground">
              {place}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-auto space-y-2 border-t border-border/70 pt-4">
        <div className="flex items-baseline justify-between">
          <span className="label-xs">{goal}</span>
          <span className="num text-[13px] text-foreground">{budget}</span>
        </div>
        {channels.length ? (
          <>
            <div className="flex gap-1">
              {channels.map((channel) => (
                <div
                  key={channel.name}
                  className="h-1.5 rounded-full bg-foreground/80 transition-all group-hover:bg-primary"
                  style={{ width: `${channel.share}%` }}
                  title={`${channel.name} · ${channel.share}%`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
              {channels.map((channel) => (
                <span key={channel.name} className="text-[11px] text-muted-foreground">
                  {channel.name} <span className="num text-foreground/70">{Math.round(channel.share)}%</span>
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-[11px] text-muted-foreground">Plan not built yet</p>
        )}
      </div>
    </Link>
  );
}