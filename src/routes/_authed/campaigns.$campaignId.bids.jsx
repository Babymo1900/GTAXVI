import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Download, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import BidSheet from "@/components/campaign/BidSheet";
import Panel from "@/components/Panel";
import { downloadBidsCsv } from "@/lib/bidExport";
import { useCampaign, useCampaignPlan } from "@/hooks/useCampaignData";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/bids")({
  head: () => ({ meta: [{ title: "Bid sheet — Ground Truth" }] }),
  component: CampaignBids,
});

function CampaignBids() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = useCampaignPlan(campaignId);
  const queryClient = useQueryClient();
  const [approving, setApproving] = useState(false);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the bid sheet
      </div>
    );
  }

  const bids = plan?.bids || [];
  const approved = campaign.status === "approved";

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    await queryClient.invalidateQueries({ queryKey: ["campaign-plan", campaignId] });
  }

  async function save(bid, amount) {
    await base44.entities.Bid.update(bid.id, { bid_amount: amount });
    await refresh();
  }

  async function approve() {
    setApproving(true);
    try {
      await base44.entities.Bid.updateMany({ campaign_id: campaignId, status: "draft" }, { $set: { status: "approved" } });
      await base44.entities.Channel.updateMany({ campaign_id: campaignId, status: "proposed" }, { $set: { status: "approved" } });
      await base44.entities.Campaign.update(campaignId, { status: "approved" });
      await refresh();
    } finally {
      setApproving(false);
    }
  }

  return (
    <div className="space-y-8">
      <CampaignHeader campaign={campaign} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[24px] tracking-tight">Bid sheet</h2>
          <p className="mt-1 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
            Every price is built from the channel's local rate, how contested that inventory is, and how crowded your market is. Change any number you disagree with.
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadBidsCsv(campaign, bids, plan?.channels || [])}
          disabled={!bids.length}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-foreground/25 px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:border-signal hover:text-signal disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Export draft
        </button>
      </div>

      <Panel bodyClassName="px-5 py-5">
        {bids.length ? <BidSheet bids={bids} onSave={save} disabled={false} /> : (
          <p className="py-10 text-center text-[13px] text-muted-foreground">No bids priced for this campaign yet.</p>
        )}
      </Panel>

      {approved ? (
        <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/5 px-5 py-4">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground">
            <Check className="h-3 w-3" />
          </span>
          <div>
            <p className="text-[13px] font-medium text-foreground">Bid sheet approved — draft ready</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              {bids.length} {bids.length === 1 ? "target is" : "targets are"} locked at the prices above. This stays a draft: no ad platform is connected, so nothing is being spent. Export the sheet and load it into your accounts whenever you connect them.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-md text-[12px] leading-relaxed text-muted-foreground">
            Approving locks the prices and marks every channel ready. You can still change any bid afterwards.
          </p>
          <button
            type="button"
            onClick={approve}
            disabled={approving || !bids.length}
            className="sunset-bleed inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {approving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {approving ? "Approving" : "Approve the bid sheet"}
          </button>
        </div>
      )}
    </div>
  );
}