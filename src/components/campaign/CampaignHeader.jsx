import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import StageProgress from "@/components/campaign/StageProgress";
import { usePlan } from "@/hooks/useCampaignData";
import { CAMPAIGN_STATUS_LABEL, CAMPAIGN_STATUS_TONE, OBJECTIVE_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";

export default function CampaignHeader({ campaign, stage }) {
  const { data: plan } = usePlan(campaign.id);
  const venues = plan?.venues || [];
  const placements = plan?.placements || [];
  const meta = [
    { label: "Objective", value: OBJECTIVE_LABEL[campaign.objective] || campaign.objective || "—" },
    { label: "Budget", value: money(campaign.budget_total) },
    { label: "Flight", value: campaign.flight_days ? `${campaign.flight_days} days` : "—" },
    { label: "Market", value: campaign.market || "—" },
  ];

  return (
    <header className="space-y-6">
      <Link to="/campaigns" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-3 w-3" /> Campaigns
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="label-xs">{campaign.brand}</p>
          <h1 className="mt-2 font-display text-[34px] leading-[1.05] tracking-tight sm:text-[40px]">{campaign.name}</h1>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${CAMPAIGN_STATUS_TONE[campaign.status] || CAMPAIGN_STATUS_TONE.draft}`}
        >
          {CAMPAIGN_STATUS_LABEL[campaign.status] || "Draft"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 border-y border-border/70 py-4 sm:grid-cols-4">
        {meta.map((item) => (
          <div key={item.label} className="min-w-0">
            <p className="label-xs">{item.label}</p>
            <p className="mt-1 truncate text-[13px] text-foreground">{item.value}</p>
          </div>
        ))}
      </div>

      <StageProgress campaign={campaign} stage={stage} venueCount={venues.length} placementCount={placements.length} />
    </header>
  );
}