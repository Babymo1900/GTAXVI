import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BriefForm from "@/components/campaign/BriefForm";

export const Route = createFileRoute("/_authed/campaigns/new")({
  validateSearch: (search) => ({ intentId: typeof search.intentId === "string" ? search.intentId : undefined }),
  head: () => ({ meta: [{ title: "New campaign brief — Ground Truth" }] }),
  component: NewCampaign,
});

function NewCampaign() {
  const { intentId } = Route.useSearch();
  const { data: intent, isLoading } = useQuery({
    queryKey: ["intent", intentId],
    enabled: Boolean(intentId),
    queryFn: () => base44.entities.Intent.get(intentId),
  });

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-9">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3 w-3" /> Intent library
        </Link>
        <p className="mt-4 label-xs">Stage 02 · The brief</p>
        <h1 className="mt-2 font-display text-[38px] leading-[1.05] tracking-tight">Build the campaign brief</h1>
        <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-muted-foreground">
          Decide who to reach, which benefit to push and what action to drive. The intent prefills the audience and the benefit; you set the market,
          dates, budget and objective.
        </p>
      </header>
      {intentId && isLoading ? (
        <div className="flex items-center gap-2 py-12 text-[13px] text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the intent
        </div>
      ) : (
        <BriefForm intent={intent} />
      )}
    </div>
  );
}