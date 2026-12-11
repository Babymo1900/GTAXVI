import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useCampaign, usePlan } from "@/hooks/useCampaignData";
import { STAGES, resumeStage } from "@/lib/stages";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/")({
  head: () => ({ meta: [{ title: "Campaign — Ground Truth" }] }),
  component: CampaignEntry,
});

// One screen per stage: opening the campaign drops you on the stage that still needs work.
function CampaignEntry() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = usePlan(campaignId);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Opening the campaign
      </div>
    );
  }

  const key = resumeStage(campaign, plan?.venues?.length || 0, plan?.placements?.length || 0);
  const stage = STAGES.find((item) => item.key === key) || STAGES[2];

  return <Navigate to={stage.to} params={{ campaignId }} replace />;
}