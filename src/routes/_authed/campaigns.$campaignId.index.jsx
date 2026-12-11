import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2 } from "lucide-react";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import PlanBuilding from "@/components/campaign/PlanBuilding";
import StageProgress from "@/components/campaign/StageProgress";
import Panel from "@/components/Panel";
import { useCampaign, usePlan } from "@/hooks/useCampaignData";
import { BUY_LABEL, FORMAT_LABEL, OBJECTIVE_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";
import { buildPlan } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/")({
  head: () => ({ meta: [{ title: "Campaign — Ground Truth" }] }),
  component: CampaignOverview,
});

function CampaignOverview() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = usePlan(campaignId);
  const queryClient = useQueryClient();
  const [building, setBuilding] = useState(false);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the campaign
      </div>
    );
  }

  const venues = plan?.venues || [];
  const placements = plan?.placements || [];
  const approved = placements.filter((placement) => placement.status === "approved");
  const cap = Number(campaign.spend_cap) || Number(campaign.budget_total) || 0;
  const buyCounts = placements.reduce((counts, placement) => {
    const key = placement.buy_status || "not_started";
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});

  async function build() {
    setBuilding(true);
    try {
      await buildPlan({ data: { campaign_id: campaignId } });
      await queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      await queryClient.invalidateQueries({ queryKey: ["campaign-plan", campaignId] });
    } finally {
      setBuilding(false);
    }
  }

  return (
    <div className="space-y-8">
      {building ? <PlanBuilding /> : null}
      <CampaignHeader campaign={campaign} />
      <StageProgress campaign={campaign} venueCount={venues.length} placementCount={placements.length} />

      <Panel title="The brief" meta={campaign.intent_title ? `From the intent: ${campaign.intent_title}` : "Approved brief"}>
        <p className="text-[15px] leading-relaxed text-foreground">{campaign.brief_statement}</p>
        <div className="mt-4 grid gap-4 border-t border-border/70 pt-4 sm:grid-cols-3">
          <div>
            <p className="label-xs">Benefit</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{campaign.benefit}</p>
          </div>
          <div>
            <p className="label-xs">Objective</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{OBJECTIVE_LABEL[campaign.objective] || "—"}</p>
          </div>
          <div>
            <p className="label-xs">Destination</p>
            <p className="mt-1 truncate text-[12px] leading-relaxed text-muted-foreground">{campaign.destination_page || "None"}</p>
          </div>
        </div>
      </Panel>

      {!venues.length ? (
        <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <p className="font-display text-[22px] tracking-tight">Where can this buyer actually be reached?</p>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
            The map separates where the need happens from where an ad can reach someone, and marks which venues have verified inventory.
          </p>
          <button
            type="button"
            onClick={build}
            disabled={building}
            className="sunset-bleed mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:opacity-60"
          >
            {building ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Map the market
          </button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel
            title="Where the buyer can be reached"
            meta={`${venues.length} venues · ${venues.filter((venue) => venue.inventory_verified).length} with verified inventory`}
            action={
              <Link to="/campaigns/$campaignId/map" params={{ campaignId }} className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:gap-1.5">
                Open the map <ArrowRight className="h-3 w-3" />
              </Link>
            }
          >
            <p className="text-[13px] leading-relaxed text-muted-foreground">{campaign.map_summary || "Map built."}</p>
          </Panel>

          <Panel
            title="Placements"
            meta={`${placements.length} ranked · ${approved.length} approved`}
            action={
              <Link
                to="/campaigns/$campaignId/placements"
                params={{ campaignId }}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:gap-1.5"
              >
                Review <ArrowRight className="h-3 w-3" />
              </Link>
            }
          >
            <ul className="space-y-2">
              {placements.slice(0, 4).map((placement) => (
                <li key={placement.id} className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0">
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] text-foreground">{placement.venue_name}</span>
                    <span className="text-[11px] text-muted-foreground">{FORMAT_LABEL[placement.format] || placement.format}</span>
                  </span>
                  <span className="num shrink-0 text-[12px] text-foreground">{money(placement.cost)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}

      {placements.length ? (
        <Panel
          title="Buy"
          meta={`${money(campaign.committed_spend, { cents: true })} committed of ${money(cap)} cap`}
          action={
            <Link to="/campaigns/$campaignId/buy" params={{ campaignId }} className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:gap-1.5">
              Open the buy desk <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {["booked", "won", "pending", "lost", "manual"].map((status) => (
              <div key={status}>
                <p className="label-xs">{BUY_LABEL[status]}</p>
                <p className="num mt-1 text-[18px] leading-none text-foreground">{buyCounts[status] || 0}</p>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      {campaign.readout_summary ? (
        <Panel title="Readout" meta="What ran, what it cost and what to test next">
          <p className="text-[13px] leading-relaxed text-foreground/85">{campaign.readout_summary}</p>
          {campaign.next_test ? <p className="mt-3 border-l-2 border-primary/40 pl-3 text-[12px] leading-relaxed text-muted-foreground">{campaign.next_test}</p> : null}
        </Panel>
      ) : null}
    </div>
  );
}