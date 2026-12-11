import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Loader2, Plus } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignCard from "@/components/dashboard/CampaignCard";
import FootprintList from "@/components/dashboard/FootprintList";
import StatStrip from "@/components/dashboard/StatStrip";
import { GOAL_LABEL, money } from "@/lib/pricing";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Campaign desk — Ground Truth" }] }),
  component: CampaignDesk,
});

function CampaignDesk() {
  const campaignsQuery = useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const page = await base44.entities.Campaign.list("-created_date", 50);
      return Array.isArray(page) ? page : page.items;
    },
  });

  const campaigns = campaignsQuery.data || [];
  const ids = campaigns.map((campaign) => campaign.id);

  const channelsQuery = useQuery({
    queryKey: ["campaign-channels", ids.join(",")],
    enabled: ids.length > 0,
    queryFn: () => base44.entities.Channel.filter({ campaign_id: { $in: ids } }),
  });

  const latestId = campaigns[0]?.id;
  const placesQuery = useQuery({
    queryKey: ["dashboard-places", latestId],
    enabled: Boolean(latestId),
    queryFn: async () => {
      const page = await base44.entities.Place.filter({ campaign_id: latestId }, { sort: "rank", limit: 5 });
      return Array.isArray(page) ? page : page.items;
    },
  });

  const channels = Array.isArray(channelsQuery.data) ? channelsQuery.data : [];
  const places = placesQuery.data || [];

  const byCampaign = {};
  channels.forEach((channel) => {
    if (!byCampaign[channel.campaign_id]) byCampaign[channel.campaign_id] = [];
    byCampaign[channel.campaign_id].push(channel);
  });

  const budget = campaigns.reduce((sum, campaign) => sum + (campaign.budget_total || 0), 0);
  const awaiting = campaigns.filter((campaign) => campaign.status === "planned").length;

  return (
    <div className="space-y-10">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-xs">Campaign desk</p>
          <h1 className="mt-3 font-display text-[38px] leading-[1.05] tracking-tight sm:text-[46px]">From persona to priced bids</h1>
          <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            Drop in a brief and a persona. Ground Truth decides the channels, finds where they are in the real world, and prices every bid before anything goes live.
          </p>
        </div>
        <Link
          to="/campaigns/new"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-foreground px-4 py-2.5 text-[13px] font-medium text-background transition-all hover:gap-3 hover:bg-foreground/90"
        >
          <Plus className="h-3.5 w-3.5" />
          New campaign
        </Link>
      </header>

      <StatStrip
        items={[
          { label: "Budget under management", value: money(budget), note: `${campaigns.length} campaign${campaigns.length === 1 ? "" : "s"}` },
          { label: "Channels priced", value: String(channels.length), note: channels.length ? "across your campaigns" : "build a plan to price" },
          { label: "Real-world places", value: String(places.length), note: "in the latest market" },
          { label: "Awaiting approval", value: String(awaiting), note: "bid sheets" },
        ]}
      />

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-[22px] tracking-tight">Campaigns</h2>
          {campaignsQuery.isLoading ? (
            <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading
            </span>
          ) : null}
        </div>

        {campaignsQuery.isLoading ? null : campaigns.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {campaigns.map((campaign) => (
              <CampaignCard
                key={campaign.id}
                campaign={{
                  id: campaign.id,
                  name: campaign.name,
                  brand: campaign.brand,
                  goal: GOAL_LABEL[campaign.goal] || campaign.goal,
                  status: campaign.status,
                  persona: campaign.persona_line || campaign.audience_notes || "Persona not built yet.",
                  geo: (campaign.markets || "")
                    .split(",")
                    .map((market) => market.trim())
                    .filter(Boolean)
                    .slice(0, 3),
                  budget: money(campaign.budget_total),
                  channels: (byCampaign[campaign.id] || []).map((channel) => ({ name: channel.name, share: channel.share })),
                }}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <p className="font-display text-[24px] tracking-tight">No campaigns yet</p>
            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              Start with a brief: what you're selling, the budget, and the neighborhoods your people actually live in.
            </p>
            <Link
              to="/campaigns/new"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" /> Build the first campaign
            </Link>
          </div>
        )}
      </section>

      <section className={places.length ? "grid gap-4 lg:grid-cols-[1.15fr_0.85fr]" : ""}>
        {places.length ? (
          <FootprintList
            places={places.map((place) => ({
              name: place.name,
              category: place.category,
              city: place.city,
              traffic: place.traffic,
              why: place.why_here,
            }))}
          />
        ) : null}

        <div className="relative overflow-hidden rounded-xl border border-border bg-foreground p-6 text-background">
          <div className="paper-grain absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="relative">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-background/50">Bid engine</p>
            <p className="mt-4 font-display text-[26px] leading-tight">Every placement gets a number, not a hunch.</p>
            <p className="mt-3 text-[13px] leading-relaxed text-background/65">
              Bids are built from the channel's local rate, how contested that inventory is, and how crowded your market is — then held until you approve them.
            </p>
            <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-background/70">
              <span>review → approve</span>
              <ArrowUpRight className="h-3 w-3" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}