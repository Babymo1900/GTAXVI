import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CAMPAIGN_STATUS_LABEL, CAMPAIGN_STATUS_TONE, OBJECTIVE_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";

const TABS = [
  { label: "Overview", to: "/campaigns/$campaignId", exact: true },
  { label: "Map", to: "/campaigns/$campaignId/map" },
  { label: "Placements", to: "/campaigns/$campaignId/placements" },
  { label: "Buy", to: "/campaigns/$campaignId/buy" },
  { label: "Measure", to: "/campaigns/$campaignId/measure" },
];

const tabClass =
  "border-b-2 border-transparent px-1 pb-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:border-primary data-[status=active]:text-foreground";

export default function CampaignHeader({ campaign }) {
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

      <nav className="flex flex-wrap gap-5">
        {TABS.map((tab) => (
          <Link key={tab.to} to={tab.to} params={{ campaignId: campaign.id }} activeOptions={{ exact: tab.exact }} className={tabClass}>
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}