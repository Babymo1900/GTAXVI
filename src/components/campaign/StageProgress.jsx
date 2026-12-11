import { Link } from "@tanstack/react-router";
import { STAGES, stageDone, stageIndex } from "@/lib/stages";

export default function StageProgress({ campaign, stage, venueCount = 0, placementCount = 0 }) {
  const done = stageDone(campaign, venueCount, placementCount);
  const furthest = done.reduce((last, complete, index) => (complete ? index : last), 0);
  const openTo = Math.max(furthest, stageIndex(stage));

  return (
    <ol className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-6">
      {STAGES.map((item, index) => {
        const complete = done[index];
        const current = item.key === stage;
        const reachable = index <= openTo;
        const body = (
          <>
            <p className={`font-mono text-[10px] uppercase tracking-[0.18em] ${complete || current ? "text-primary" : "text-muted-foreground"}`}>
              {String(index + 1).padStart(2, "0")}
            </p>
            <p className={`mt-1 text-[12px] leading-tight ${current ? "text-primary" : complete ? "text-foreground" : "text-muted-foreground"}`}>
              {item.label}
            </p>
            <span className={`mt-2 block h-0.5 w-6 rounded-full ${complete ? "bg-primary" : current ? "bg-signal" : "bg-border"}`} />
          </>
        );

        return (
          <li key={item.key} className={current ? "bg-sidebar-accent" : "bg-card"}>
            {reachable ? (
              item.key === "intent" ? (
                <Link to="/library" className="block px-3 py-3 transition-colors hover:bg-sidebar-accent">
                  {body}
                </Link>
              ) : (
                <Link to={item.to} params={{ campaignId: campaign.id }} className="block px-3 py-3 transition-colors hover:bg-sidebar-accent">
                  {body}
                </Link>
              )
            ) : (
              <div className="block px-3 py-3 opacity-40">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}