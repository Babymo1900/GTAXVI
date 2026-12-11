import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import MeasureTable from "@/components/campaign/MeasureTable";
import StageFooter from "@/components/campaign/StageFooter";
import Panel from "@/components/Panel";
import { useCampaign, usePlan } from "@/hooks/useCampaignData";
import { money } from "@/lib/pricing";
import { buildReadout } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/measure")({
  head: () => ({ meta: [{ title: "Measure — Ground Truth" }] }),
  component: CampaignMeasure,
});

function CampaignMeasure() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = usePlan(campaignId);
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState(null);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState("");

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the readout
      </div>
    );
  }

  const placements = plan?.placements || [];
  const logged = placements.filter(
    (placement) => (placement.actual_spend || 0) > 0 || (placement.actual_reach || 0) > 0 || (placement.actual_actions || 0) > 0,
  );
  const spend = logged.reduce((sum, placement) => sum + (placement.actual_spend || 0), 0);
  const reach = logged.reduce((sum, placement) => sum + (placement.actual_reach || 0), 0);
  const actions = logged.reduce((sum, placement) => sum + (placement.actual_actions || 0), 0);

  async function save(placement, actuals) {
    setBusyId(placement.id);
    try {
      await base44.entities.Placement.update(placement.id, actuals);
      await queryClient.invalidateQueries({ queryKey: ["campaign-plan", campaignId] });
    } finally {
      setBusyId(null);
    }
  }

  async function build() {
    setBuilding(true);
    setError("");
    try {
      await buildReadout({ data: { campaign_id: campaignId } });
      await queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    } catch (err) {
      setError(err?.message || "The readout could not be written.");
    } finally {
      setBuilding(false);
    }
  }

  return (
    <div className="space-y-8">
      <CampaignHeader campaign={campaign} stage="measure" />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs">Stage 06</p>
          <h2 className="mt-1 font-display text-[24px] tracking-tight">Measure and improve</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            Confirm what ran and what it cost, then compare it against the objective. Log it per placement so venue and message stay separable.
          </p>
        </div>
        <button
          type="button"
          onClick={build}
          disabled={building || !logged.length}
          className="sunset-bleed inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {building ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {building ? "Writing the readout" : "Build the readout"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Logged spend", value: money(spend, { cents: true }), note: `${logged.length} placements` },
          { label: "Estimated reach", value: reach.toLocaleString("en-US"), note: "as reported" },
          { label: "Observed actions", value: actions.toLocaleString("en-US"), note: "scans and visits" },
          { label: "Committed", value: money(campaign.committed_spend, { cents: true }), note: "bought, incl. fees" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-border bg-card px-4 py-4">
            <p className="label-xs">{item.label}</p>
            <p className="num mt-2 text-[22px] leading-none text-foreground">{item.value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{item.note}</p>
          </div>
        ))}
      </div>

      <Panel title="What ran" meta="Proof of delivery, actual spend and placement-level actions" bodyClassName="py-0">
        <MeasureTable placements={placements} onSave={save} busyId={busyId} />
      </Panel>

      {error ? <p className="text-[12px] font-medium text-destructive">{error}</p> : null}

      {campaign.readout_summary ? (
        <Panel title="Readout" meta="What ran, what it cost and what to test next">
          <p className="text-[14px] leading-relaxed text-foreground/85">{campaign.readout_summary}</p>
          {campaign.next_test ? (
            <div className="mt-4 rounded-lg border border-primary/25 bg-primary/5 px-4 py-3">
              <p className="label-xs text-primary">Test next</p>
              <p className="mt-1 text-[13px] leading-relaxed text-foreground">{campaign.next_test}</p>
            </div>
          ) : null}
        </Panel>
      ) : (
        <div className="rounded-xl border border-border bg-card px-5 py-4">
          <p className="label-xs">Watch-outs for this stage</p>
          <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-muted-foreground">
            <li>QR scans are one action, not the total impact.</li>
            <li>Not every sale belongs to the campaign.</li>
            <li>If the venue and the creative both changed, the message is not the proven winner.</li>
          </ul>
        </div>
      )}

      <StageFooter
        campaignId={campaignId}
        stage="measure"
        hint="The readout and the next test are saved on the campaign, so you can step out and come back to them."
      />
    </div>
  );
}