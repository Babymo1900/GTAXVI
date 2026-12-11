import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Loader2 } from "lucide-react";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import PersonaCard from "@/components/campaign/PersonaCard";
import FootprintList from "@/components/dashboard/FootprintList";
import Panel from "@/components/Panel";
import { useCampaign, useCampaignPlan } from "@/hooks/useCampaignData";
import { money } from "@/lib/pricing";
import { buildPlan } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/")({
  head: () => ({ meta: [{ title: "Campaign — Ground Truth" }] }),
  component: CampaignOverview,
});

function CampaignOverview() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = useCampaignPlan(campaignId);
  const queryClient = useQueryClient();
  const [rebuilding, setRebuilding] = useState(false);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the plan
      </div>
    );
  }

  const channels = plan?.channels || [];
  const bids = plan?.bids || [];
  const places = plan?.places || [];
  const dailyCap = bids.reduce((sum, bid) => sum + (bid.max_daily || 0), 0);

  async function rebuild() {
    setRebuilding(true);
    try {
      await buildPlan({ data: { campaign_id: campaignId } });
      await queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
      await queryClient.invalidateQueries({ queryKey: ["campaign-plan", campaignId] });
    } finally {
      setRebuilding(false);
    }
  }

  return (
    <div className="space-y-8">
      <CampaignHeader campaign={campaign} />

      {campaign.plan_summary ? (
        <p className="max-w-3xl text-[15px] leading-relaxed text-foreground/85">{campaign.plan_summary}</p>
      ) : null}

      {!channels.length ? (
        <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
          <p className="font-display text-[22px] tracking-tight">No plan built for this campaign yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            Build the persona, the real-world footprint and the priced channel mix from the brief.
          </p>
          <button
            type="button"
            onClick={rebuild}
            disabled={rebuilding}
            className="sunset-bleed mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:opacity-60"
          >
            {rebuilding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {rebuilding ? "Building the plan" : "Build the plan"}
          </button>
        </div>
      ) : null}

      {plan?.persona ? (
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <PersonaCard persona={plan.persona} />
          <FootprintList
            places={places.map((place) => ({
              name: place.name,
              category: place.category,
              city: place.city,
              traffic: place.traffic,
              why: place.why_here,
            }))}
          />
        </div>
      ) : null}

      {channels.length ? (
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <Panel
            title="Channel decisions"
            meta="Where the money goes, and why."
            bodyClassName="py-0"
            action={
              <Link to="/campaigns/$campaignId/channels" params={{ campaignId }} className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:gap-1.5">
                All channels <ArrowRight className="h-3 w-3" />
              </Link>
            }
          >
            <ul className="divide-y divide-border/70">
              {channels.map((channel) => (
                <li key={channel.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-foreground">{channel.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{channel.platform}</p>
                  </div>
                  <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-muted sm:block">
                    <div className="h-full rounded-full bg-primary/80" style={{ width: `${channel.share}%` }} />
                  </div>
                  <span className="num w-9 text-right text-[12px] text-foreground">{channel.share}%</span>
                  <span className="num w-14 text-right text-[12px] text-muted-foreground">{money(channel.bid_price, { cents: true })}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel
            title="Bid sheet"
            meta={`${bids.length} targets priced across ${channels.length} channels.`}
            action={
              <Link to="/campaigns/$campaignId/bids" params={{ campaignId }} className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:gap-1.5">
                Review bids <ArrowRight className="h-3 w-3" />
              </Link>
            }
          >
            <div className="grid grid-cols-2 gap-4 px-5 py-4">
              <div>
                <p className="label-xs">Daily cap</p>
                <p className="num mt-1.5 text-[19px] leading-none text-foreground">{money(dailyCap, { cents: true })}</p>
              </div>
              <div>
                <p className="label-xs">Total budget</p>
                <p className="num mt-1.5 text-[19px] leading-none text-foreground">{money(campaign.budget_total)}</p>
              </div>
              <div>
                <p className="label-xs">Flight</p>
                <p className="num mt-1.5 text-[19px] leading-none text-foreground">{campaign.flight_days || 0} days</p>
              </div>
              <div>
                <p className="label-xs">Market pressure</p>
                <p className="num mt-1.5 text-[19px] leading-none text-foreground">×{campaign.market_competition || 1}</p>
              </div>
            </div>
            <p className="border-t border-border/70 px-5 py-3 text-[11px] leading-relaxed text-muted-foreground">
              Market pressure lifts every bid where your audience is most concentrated. Adjust any price by hand before approving.
            </p>
          </Panel>
        </div>
      ) : null}
    </div>
  );
}