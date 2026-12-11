import { ROLE_LABEL, ROLE_TONE } from "@/lib/labels";

const TRAFFIC_LABEL = { low: "Low foot traffic", medium: "Medium foot traffic", high: "High foot traffic" };

// What each kind of stop does for the persona: the reason this venue is on the map at all.
const PERSONA_TIE = {
  need_happens:
    "This is where the need happens, so the message meets the persona mid-problem rather than mid-shop. Nothing is sold here — it is the moment the ad has to earn.",
  awareness:
    "The persona passes through here before they are shopping, so this buys attention, not intent. It works on frequency and timing, not on a decision.",
  comparison:
    "The persona arrives here already shortlisting the category, so this is the closest the plan gets to a decision — the right place to answer a specific claim.",
};

export default function VenueCard({ venue, persona }) {
  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label-xs truncate">
            {venue.category} · {venue.neighborhood || venue.city}
          </p>
          <h3 className="mt-1.5 font-display text-[20px] leading-tight tracking-tight">{venue.name}</h3>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${ROLE_TONE[venue.role] || ROLE_TONE.awareness}`}
        >
          {ROLE_LABEL[venue.role] || "Awareness"}
        </span>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-foreground/85">{venue.buyer_moment}</p>

      <div className="mt-3 rounded-lg border border-border/70 bg-black/20 px-3.5 py-3">
        <p className="label-xs">How it ties to the persona</p>
        <p className="mt-1 text-[12px] leading-relaxed text-foreground/80">{PERSONA_TIE[venue.role] || PERSONA_TIE.awareness}</p>
        {persona ? <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">{persona}</p> : null}
      </div>

      <div className="mt-4 space-y-2 border-t border-border/70 pt-3">
        <div>
          <p className="label-xs">Evidence</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{venue.evidence || "—"}</p>
        </div>
        <div>
          <p className="label-xs">Assumption</p>
          <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{venue.assumptions || "—"}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
        <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {TRAFFIC_LABEL[venue.traffic] || "Medium foot traffic"}
        </span>
        <span
          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
            venue.inventory_verified ? "border-success/40 bg-success/10 text-success" : "border-border bg-muted text-muted-foreground"
          }`}
        >
          {venue.inventory_verified ? "Inventory verified" : "Inventory unverified"}
        </span>
      </div>
    </article>
  );
}