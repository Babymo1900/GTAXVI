import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignCard from "@/components/dashboard/CampaignCard";
import StatStrip from "@/components/dashboard/StatStrip";
import { useCampaigns } from "@/hooks/useCampaignData";
import { money } from "@/lib/pricing";

export const Route = createFileRoute("/_authed/campaigns/")({
  head: () => ({ meta: [{ title: "Campaigns — Ground Truth" }] }),
  component: CampaignList,
});

const items = (page) => (Array.isArray(page) ? page : page?.items ?? []);

function CampaignList() {
  const { data: campaigns = [], isLoading } = useCampaigns();
  const ids = campaigns.map((campaign) => campaign.id);

  const countsQuery = useQuery({
    queryKey: ["campaign-counts", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: async () => {
      const [venuePage, placementPage] = await Promise.all([
        base44.entities.Venue.filter({ campaign_id: { $in: ids } }, { limit: 500 }),
        base44.entities.Placement.filter({ campaign_id: { $in: ids } }, { limit: 500 }),
      ]);
      const venues = {};
      const placements = {};
      items(venuePage).forEach((venue) => {
        venues[venue.campaign_id] = (venues[venue.campaign_id] || 0) + 1;
      });
      items(placementPage).forEach((placement) => {
        placements[placement.campaign_id] = (placements[placement.campaign_id] || 0) + 1;
      });
      return { venues, placements };
    },
  });

  const counts = countsQuery.data || { venues: {}, placements: {} };
  const budget = campaigns.reduce((sum, campaign) => sum + (campaign.budget_total || 0), 0);
  const committed = campaigns.reduce((sum, campaign) => sum + (campaign.committed_spend || 0), 0);
  const awaiting = campaigns.filter((campaign) => ["planned", "buying"].includes(campaign.status)).length;

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-xs">Stages 02 – 06</p>
          <h1 className="mt-3 font-display text-[38px] leading-[1.05] tracking-tight sm:text-[46px]">Campaigns</h1>
          <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            Brief, map, placements, buy and measure. Nothing is bought until the placements, creative and caps are approved.
          </p>
        </div>
        <Link
          to="/campaigns/new"
          className="sunset-bleed inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:gap-3"
        >
          <Plus className="h-3.5 w-3.5" />
          New campaign
        </Link>
      </header>

      <StatStrip
        items={[
          { label: "Budget under management", value: money(budget), note: `${campaigns.length} campaign${campaigns.length === 1 ? "" : "s"}` },
          { label: "Committed spend", value: money(committed), note: "booked and won, with fees" },
          { label: "In market", value: String(awaiting), note: "planned or buying" },
          { label: "Measured", value: String(campaigns.filter((campaign) => campaign.status === "measured").length), note: "readouts written" },
        ]}
      />

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-[22px] tracking-tight">All campaigns</h2>
          {isLoading ? (
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading
            </span>
          ) : null}
        </div>

        {isLoading ? null : campaigns.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {campaigns.map((campaign) => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign}
                venueCount={counts.venues[campaign.id] || 0}
                placementCount={counts.placements[campaign.id] || 0}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <p className="font-display text-[24px] tracking-tight">No campaigns yet</p>
            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              Start from an intent in the library: pick the buyer and their need, then set the market, dates, budget and objective.
            </p>
            <Link
              to="/library"
              className="sunset-bleed mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5"
            >
              Open the intent library
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}