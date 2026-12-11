import { Check } from "lucide-react";
import { money } from "@/lib/pricing";

export default function ChannelCard({ channel, index, onToggle, busy }) {
  const approved = channel.status === "approved";

  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-4">
          <span className="num mt-1 shrink-0 text-[11px] text-muted-foreground">{String(index).padStart(2, "0")}</span>
          <div className="min-w-0">
            <p className="text-[15px] font-medium leading-tight text-foreground">{channel.name}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">{channel.platform}</p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="num text-[16px] leading-none text-foreground">{channel.share}%</p>
          <p className="num mt-1 text-[11px] text-muted-foreground">{money(channel.budget)}</p>
        </div>
      </div>

      <p className="mt-3.5 text-[13px] leading-relaxed text-muted-foreground">{channel.rationale}</p>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border/70 pt-3">
        <div>
          <p className="label-xs">Bid</p>
          <p className="num mt-1 text-[13px] text-foreground">{money(channel.bid_price, { cents: true })}</p>
        </div>
        <div>
          <p className="label-xs">Strategy</p>
          <p className="num mt-1 text-[13px] uppercase text-foreground">{channel.bid_strategy}</p>
        </div>
        <div>
          <p className="label-xs">Per day</p>
          <p className="num mt-1 text-[13px] text-foreground">{money(channel.daily_budget, { cents: true })}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {channel.role} · {channel.est_results} est. results
        </span>
        <button
          type="button"
          onClick={() => onToggle(channel)}
          disabled={busy}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors disabled:opacity-50 ${
            approved ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-700" : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
          }`}
        >
          {approved ? <Check className="h-3 w-3" /> : null}
          {approved ? "Approved" : "Approve"}
        </button>
      </div>
    </article>
  );
}