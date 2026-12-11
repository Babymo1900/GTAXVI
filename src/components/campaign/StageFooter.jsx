import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { nextStage } from "@/lib/stages";

export default function StageFooter({ campaignId, stage, hint, blocked = false }) {
  const next = nextStage(stage);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-md text-[12px] leading-relaxed text-muted-foreground">{hint}</p>
      {next ? (
        blocked ? (
          <span
            aria-disabled="true"
            className="inline-flex shrink-0 cursor-not-allowed items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[13px] font-medium text-muted-foreground"
          >
            Next: {next.label} <ArrowRight className="h-3.5 w-3.5" />
          </span>
        ) : (
          <Link
            to={next.to}
            params={{ campaignId }}
            className="sunset-bleed inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:gap-3"
          >
            Next: {next.label} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )
      ) : (
        <Link
          to="/campaigns"
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-foreground/25 px-5 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:border-signal hover:text-signal"
        >
          Finish <Check className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}