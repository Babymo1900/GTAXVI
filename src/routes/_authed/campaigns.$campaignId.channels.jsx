import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import ChannelCard from "@/components/campaign/ChannelCard";
import { useCampaign, useCampaignPlan } from "@/hooks/useCampaignData";
import { money } from "@/lib/pricing";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/channels")({
  head: () => ({ meta: [{ title: "Channels — Ground Truth" }] }),
  component: CampaignChannels,
});

function CampaignChannels() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = useCampaignPlan(campaignId);
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState(null);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the channels
      </div>
    );
  }

  const channels = plan?.channels || [];
  const totalShare = channels.reduce((sum, channel) => sum + (channel.share || 0), 0);
  const totalDaily = channels.reduce((sum, channel) => sum + (channel.daily_budget || 0), 0);
  const approved = channels.filter((channel) => channel.status === "approved").length;

  async function toggle(channel) {
    setBusyId(channel.id);
    try {
      await base44.entities.Channel.update(channel.id, {
        status: channel.status === "approved" ? "proposed" : "approved",
      });
      await queryClient.invalidateQueries({ queryKey: ["campaign-plan", campaignId] });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <CampaignHeader campaign={campaign} />

      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="font-display text-[24px] tracking-tight">Channel decisions</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {channels.length} channels · {Math.round(totalShare)}% of budget allocated · {approved} approved
          </p>
        </div>
        <p className="num text-[13px] text-foreground">
          {money(totalDaily, { cents: true })} <span className="text-muted-foreground">/ day</span>
        </p>
      </div>

      {channels.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {channels.map((channel, index) => (
            <ChannelCard
              key={channel.id}
              channel={channel}
              index={index + 1}
              onToggle={toggle}
              busy={busyId === channel.id}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-[13px] text-muted-foreground">
          This campaign has no channel plan yet.
        </p>
      )}
    </div>
  );
}