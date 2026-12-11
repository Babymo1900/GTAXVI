import { Link } from "@tanstack/react-router";
import { CAMPAIGN_STATUS_LABEL, CAMPAIGN_STATUS_TONE, OBJECTIVE_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";

export default function CampaignCard({ campaign, venueCount = 0, placementCount = 0 }) {
  return (
    <Link
      to="/campaigns/$campaignId"
      params={{ campaignId: campaign.id }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_18px_44px_-22px_rgba(255,46,136,0.45)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label-xs truncate">{campaign.brand}</p>
          <h3 className="mt-2 font-display text-[23px] leading-tight tracking-tight text-foreground">{campaign.name}</h3>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${CAMPAIGN_STATUS_TONE[campaign.status] || CAMPAIGN_STATUS_TONE.draft}`}
        >
          {CAMPAIGN_STATUS_LABEL[campaign.status] || "Draft"}
        </span>
      </div>

      <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{campaign.brief_statement || "Brief not written yet."}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-secondary px-2 py-1 text-[11px] text-secondary-foreground">
          {OBJECTIVE_LABEL[campaign.objective] || campaign.objective || "—"}
        </span>
        {campaign.market ? <span className="rounded-md bg-secondary px-2 py-1 text-[11px] text-secondary-foreground">{campaign.market}</span> : null}
      </div>

      <div className="mt-auto grid grid-cols-3 gap-2 border-t border-border/70 pt-4">
        <div>
          <p className="label-xs">Budget</p>
          <p className="num mt-1 text-[13px] text-foreground">{money(campaign.budget_total)}</p>
        </div>
        <div>
          <p className="label-xs">Map</p>
          <p className="num mt-1 text-[13px] text-foreground">{venueCount} venues</p>
        </div>
        <div>
          <p className="label-xs">Buy list</p>
          <p className="num mt-1 text-[13px] text-foreground">{placementCount} spots</p>
        </div>
      </div>
    </Link>
  );
}