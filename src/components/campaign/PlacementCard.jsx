import { Check, Loader2, X } from "lucide-react";
import { FORMAT_LABEL, PLACEMENT_TONE } from "@/lib/labels";
import { money } from "@/lib/pricing";

export default function PlacementCard({ placement, index, onToggle, busy }) {
  const approved = placement.status === "approved";
  const rejected = placement.status === "rejected";

  return (
    <article className={`rounded-xl border bg-card p-5 transition-colors ${approved ? "border-success/40" : "border-border"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label-xs">
            {String(index + 1).padStart(2, "0")} · {placement.venue_name}
          </p>
          <h3 className="mt-1.5 font-display text-[20px] leading-tight tracking-tight">{FORMAT_LABEL[placement.format] || placement.format}</h3>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${PLACEMENT_TONE[placement.status] || PLACEMENT_TONE.proposed}`}
        >
          {placement.status}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-y border-border/70 py-3">
        <div>
          <p className="label-xs">Fit</p>
          <p className="num mt-1 text-[16px] leading-none text-foreground">{placement.fit_score}</p>
        </div>
        <div>
          <p className="label-xs">Cost</p>
          <p className="num mt-1 text-[16px] leading-none text-foreground">{money(placement.cost)}</p>
        </div>
        <div>
          <p className="label-xs">Timing</p>
          <p className="mt-1 truncate text-[12px] text-foreground" title={placement.timing}>
            {placement.timing || "—"}
          </p>
        </div>
      </div>

      <p className="mt-3 text-[13px] leading-relaxed text-foreground/85">{placement.why_it_fits}</p>

      <div className="mt-4 rounded-lg border border-border/70 bg-black/30 px-3 py-2.5">
        <p className="label-xs">Creative</p>
        <p className="mt-1 text-[13px] font-medium leading-snug text-foreground">“{placement.creative_headline}”</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-primary">{placement.creative_cta}</p>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => onToggle(placement, rejected ? "proposed" : "rejected")}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive disabled:opacity-40"
        >
          {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3 w-3" />}
          {rejected ? "Restore" : "Reject"}
        </button>
        <button
          type="button"
          onClick={() => onToggle(placement, approved ? "proposed" : "approved")}
          disabled={busy}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors disabled:opacity-40 ${
            approved
              ? "border border-success/40 bg-success/10 text-success hover:bg-success/15"
              : "sunset-bleed text-primary-foreground hover:-translate-y-0.5"
          }`}
        >
          <Check className="h-3 w-3" />
          {approved ? "Approved" : "Approve"}
        </button>
      </div>
    </article>
  );
}