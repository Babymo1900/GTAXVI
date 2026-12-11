import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { GOAL_LABEL, money } from "@/lib/pricing";

const STATUS = {
  draft: "border-border bg-muted text-muted-foreground",
  planned: "border-primary/25 bg-primary/10 text-primary",
  approved: "border-emerald-600/25 bg-emerald-600/10 text-emerald-700",
};

const TABS = [
  { label: "Overview", to: "/campaigns/$campaignId", exact: true },
  { label: "Channels", to: "/campaigns/$campaignId/channels" },
  { label: "Bid sheet", to: "/campaigns/$campaignId/bids" },
];

const tabClass = "border-b-2 border-transparent px-1 pb-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground";
const tabActiveClass = "border-b-2 border-foreground px-1 pb-2 text-[13px] font-medium text-foreground";

export default function CampaignHeader({ campaign }) {
  const meta = [
    { label: "Goal", value: GOAL_LABEL[campaign.goal] || campaign.goal },
    { label: "Budget", value: money(campaign.budget_total) },
    { label: "Flight", value: campaign.flight_days ? `${campaign.flight_days} days` : "—" },
    { label: "Markets", value: campaign.markets || "—" },
  ];

  return (
    <header className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-3 w-3" /> Campaign desk
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="label-xs">{campaign.brand}</p>
          <h1 className="mt-2 font-display text-[34px] leading-[1.05] tracking-tight sm:text-[40px]">{campaign.name}</h1>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${STATUS[campaign.status] || STATUS.draft}`}>
          {campaign.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 border-y border-border/70 py-4 sm:grid-cols-4">
        {meta.map((item) => (
          <div key={item.label} className="min-w-0">
            <p className="label-xs">{item.label}</p>
            <p className="num mt-1 truncate text-[13px] text-foreground">{item.value}</p>
          </div>
        ))}
      </div>

      <nav className="flex gap-5">
        {TABS.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            params={{ campaignId: campaign.id }}
            activeOptions={{ exact: tab.exact }}
            className={tabClass}
            activeProps={{ className: tabActiveClass }}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}