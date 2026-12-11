import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BriefForm from "@/components/campaign/BriefForm";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import { useCampaign } from "@/hooks/useCampaignData";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/brief")({
  head: () => ({ meta: [{ title: "Brief — Ground Truth" }] }),
  component: CampaignBrief,
});

function CampaignBrief() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: intent } = useQuery({
    queryKey: ["intent", campaign?.intent_id],
    enabled: Boolean(campaign?.intent_id),
    queryFn: () => base44.entities.Intent.get(campaign.intent_id),
  });

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the brief
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <CampaignHeader campaign={campaign} stage="brief" />

      <div>
        <p className="label-xs">Stage 02</p>
        <h2 className="mt-1 font-display text-[24px] tracking-tight">The brief</h2>
        <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
          Everything here is saved on the campaign, so you can step out and come back to it. Change the audience, the benefit or the money and save.
        </p>
      </div>

      <BriefForm campaign={campaign} intent={intent} />
    </div>
  );
}