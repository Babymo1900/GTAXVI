import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2, RefreshCw } from "lucide-react";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import PlanBuilding from "@/components/campaign/PlanBuilding";
import VenueCard from "@/components/campaign/VenueCard";
import Panel from "@/components/Panel";
import { useCampaign, usePlan } from "@/hooks/useCampaignData";
import { buildPlan } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/map")({
  head: () => ({ meta: [{ title: "Map — Ground Truth" }] }),
  component: CampaignMap,
});

function CampaignMap() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = usePlan(campaignId);
  const queryClient = useQueryClient();
  const [building, setBuilding] = useState(false);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the map
      </div>
    );
  }

  const venues = plan?.venues || [];
  const verified = venues.filter((venue) => venue.inventory_verified).length;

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

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs">Stage 03</p>
          <h2 className="mt-1 font-display text-[24px] tracking-tight">Map where the buyer can be reached</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            {venues.length} venues · {verified} with verified inventory. Where the need happens is kept separate from where an ad can reach someone.
          </p>
        </div>
        <button
          type="button"
          onClick={build}
          disabled={building}
          className="inline-flex items-center gap-2 rounded-full border border-foreground/25 px-4 py-2.5 text-[13px] font-medium text-foreground transition-colors hover:border-signal hover:text-signal disabled:opacity-40"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${building ? "animate-spin" : ""}`} />
          {venues.length ? "Rebuild the map" : "Map the market"}
        </button>
      </div>

      {campaign.map_summary ? (
        <Panel title="What the map says" meta="Two sentences on reachability, and what is still assumed">
          <p className="text-[13px] leading-relaxed text-foreground/85">{campaign.map_summary}</p>
        </Panel>
      ) : null}

      {venues.length ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {venues.map((venue) => (
              <VenueCard key={venue.id} venue={venue} />
            ))}
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-md text-[12px] leading-relaxed text-muted-foreground">
              A persona is not proof of where people go, and foot traffic is not audience fit. Only venues with verified inventory move on to the buy list.
            </p>
            <Link
              to="/campaigns/$campaignId/placements"
              params={{ campaignId }}
              className="sunset-bleed inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:gap-3"
            >
              Match placements <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-border px-6 py-14 text-center">
          <p className="font-display text-[22px] tracking-tight">No map yet</p>
          <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-muted-foreground">
            Build the candidate venues: where the need happens, where the buyer passes, and where someone is already comparing.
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
      )}
    </div>
  );
}