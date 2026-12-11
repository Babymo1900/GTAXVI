import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Trash2 } from "lucide-react";
import { STAGE_LABEL, STAGE_TONE, VISIBILITY_LABEL, VISIBILITY_TONE } from "@/lib/labels";
import { compactNumber } from "@/lib/pricing";

export default function IntentCard({ intent, onDelete }) {
  const prompts = (intent.prompts || "").split("\n").map((line) => line.trim()).filter(Boolean);

  return (
    <article className="flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <p className="label-xs min-w-0 truncate">{intent.persona || "Unassigned persona"}</p>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${STAGE_TONE[intent.buyer_stage] || STAGE_TONE.comparing}`}
        >
          {STAGE_LABEL[intent.buyer_stage] || "Comparing"}
        </span>
      </div>

      <h3 className="mt-2 font-display text-[22px] leading-tight tracking-tight">{intent.title}</h3>

      {prompts.length ? (
        <ul className="mt-4 space-y-1 rounded-lg border border-border/70 bg-black/30 px-3 py-2.5">
          {prompts.map((prompt) => (
            <li key={prompt} className="truncate font-mono text-[11px] leading-relaxed text-muted-foreground" title={prompt}>
              “{prompt}”
            </li>
          ))}
        </ul>
      ) : null}

      {intent.product_features ? (
        <div className="mt-4">
          <p className="label-xs">Product need</p>
          <p className="mt-1 text-[13px] leading-relaxed text-foreground/85">{intent.product_features}</p>
        </div>
      ) : null}

      {intent.suggested_messaging ? (
        <p className="mt-3 border-l-2 border-primary/40 pl-3 text-[12px] leading-relaxed text-muted-foreground">{intent.suggested_messaging}</p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${VISIBILITY_TONE[intent.visibility] || VISIBILITY_TONE.low}`}
          >
            {VISIBILITY_LABEL[intent.visibility] || "Low"} visibility
          </span>
          <span className="num text-[11px] text-muted-foreground">{compactNumber(intent.search_volume)}/mo</span>
        </div>

        <div className="flex items-center gap-1">
          <Link
            to="/campaigns/new"
            search={{ intentId: intent.id }}
            className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-[12px] font-medium text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            Build brief <ArrowUpRight className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(intent)}
            aria-label="Remove intent"
            className="rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}