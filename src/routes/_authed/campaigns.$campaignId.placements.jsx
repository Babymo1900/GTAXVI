import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import PlacementCard from "@/components/campaign/PlacementCard";
import Panel from "@/components/Panel";
import { useCampaign, usePlan } from "@/hooks/useCampaignData";
import { ROLE_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/placements")({
  head: () => ({ meta: [{ title: "Placements — Ground Truth" }] }),
  component: CampaignPlacements,
});

function CampaignPlacements() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = usePlan(campaignId);
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState(null);
  const [approving, setApproving] = useState(false);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the placements
      </div>
    );
  }

  const venues = plan?.venues || [];
  const placements = plan?.placements || [];
  const approved = placements.filter((placement) => placement.status === "approved");
  const unverified = venues.filter((venue) => !venue.inventory_verified);
  const approvedCost = approved.reduce((sum, placement) => sum + (placement.cost || 0), 0);
  const cap = Number(campaign.spend_cap) || Number(campaign.budget_total) || 0;

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["campaign-plan", campaignId] });
  }

  async function toggle(placement, status) {
    setBusyId(placement.id);
    try {
      await base44.entities.Placement.update(placement.id, { status });
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function approveAll() {
    setApproving(true);
    try {
      await base44.entities.Placement.updateMany({ campaign_id: campaignId, status: "proposed" }, { $set: { status: "approved" } });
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
          <p className="label-xs">Stage 04</p>
          <h2 className="mt-1 font-display text-[24px] tracking-tight">Match the journey to placements</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            {placements.length} ranked placements · {approved.length} approved · {money(approvedCost)} of {money(cap)} cap.
          </p>
        </div>
        <button
          type="button"
          onClick={approveAll}
          disabled={approving || !placements.some((placement) => placement.status === "proposed")}
          className="inline-flex items-center gap-2 rounded-full border border-foreground/25 px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:border-success hover:text-success disabled:opacity-40"
        >
          {approving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Approve every placement
        </button>
      </div>

      {placements.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {placements.map((placement, index) => (
            <PlacementCard key={placement.id} placement={placement} index={index} onToggle={toggle} busy={busyId === placement.id} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <p className="font-display text-[22px] tracking-tight">Nothing buyable yet</p>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
            Placements only exist on venues with verified inventory. Build the map first.
          </p>
          <Link
            to="/campaigns/$campaignId/map"
            params={{ campaignId }}
            className="sunset-bleed mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5"
          >
            Open the map <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {unverified.length ? (
        <Panel
          title="On the map, off the buy list"
          meta={`${unverified.length} venues without verified inventory — candidates only`}
          bodyClassName="px-5 py-4"
        >
          <ul className="space-y-2">
            {unverified.map((venue) => (
              <li key={venue.id} className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0">
                <span className="min-w-0 truncate text-[13px] text-foreground">{venue.name}</span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {ROLE_LABEL[venue.role] || "Awareness"}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[12px] leading-relaxed text-muted-foreground">
          Copy may only use the verified claims, and the CTA has to match the buyer's stage. Digital signage is fair game even when the product works
          without Wi-Fi.
        </p>
        <Link
          to="/campaigns/$campaignId/buy"
          params={{ campaignId }}
          className="sunset-bleed inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:gap-3"
        >
          Approve and buy <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}