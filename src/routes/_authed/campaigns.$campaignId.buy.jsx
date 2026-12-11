import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BuyTable from "@/components/campaign/BuyTable";
import PlacementRanking from "@/components/campaign/PlacementRanking";
import CampaignHeader from "@/components/campaign/CampaignHeader";
import StageFooter from "@/components/campaign/StageFooter";
import Panel from "@/components/Panel";
import { useCampaign, usePlan } from "@/hooks/useCampaignData";
import { BUY_LABEL } from "@/lib/labels";
import { money, round2 } from "@/lib/pricing";
import { generateProposal, runBuy } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/campaigns/$campaignId/buy")({
  head: () => ({ meta: [{ title: "Buy — Ground Truth" }] }),
  component: CampaignBuy,
});

const items = (page) => (Array.isArray(page) ? page : page?.items ?? []);

function CampaignBuy() {
  const { campaignId } = Route.useParams();
  const { data: campaign, isLoading } = useCampaign(campaignId);
  const { data: plan } = usePlan(campaignId);
  const queryClient = useQueryClient();
  const [running, setRunning] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [capDraft, setCapDraft] = useState("");
  const [error, setError] = useState("");
  const [proposing, setProposing] = useState(false);

  if (isLoading || !campaign) {
    return (
      <div className="flex items-center gap-2 py-24 text-[13px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading the buy desk
      </div>
    );
  }

  const placements = plan?.placements || [];
  const approved = placements.filter((placement) => placement.status === "approved");
  const cap = Number(campaign.spend_cap) || Number(campaign.budget_total) || 0;
  const committed = Number(campaign.committed_spend) || 0;
  const remaining = Math.max(cap - committed, 0);
  const counts = placements.reduce((tally, placement) => {
    const key = placement.buy_status || "not_started";
    tally[key] = (tally[key] || 0) + 1;
    return tally;
  }, {});
  const proposalTotal = round2(approved.reduce((sum, placement) => sum + (Number(placement.cost) || 0), 0) * 1.15);

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["campaign", campaignId] });
    await queryClient.invalidateQueries({ queryKey: ["campaign-plan", campaignId] });
  }

  async function run() {
    setRunning(true);
    setError("");
    try {
      await runBuy({ data: { campaign_id: campaignId } });
      await refresh();
    } catch (err) {
      setError(err?.message || "The buy could not run.");
    } finally {
      setRunning(false);
    }
  }

  async function propose() {
    setProposing(true);
    setError("");
    try {
      await generateProposal({ data: { campaign_id: campaignId } });
      await refresh();
    } catch (err) {
      setError(err?.message || "The proposal could not be generated.");
    } finally {
      setProposing(false);
    }
  }

  async function saveCap() {
    const value = Number(String(capDraft).replace(/[^0-9.]/g, ""));
    if (!value) return;
    await base44.entities.Campaign.update(campaignId, { spend_cap: value });
    setCapDraft("");
    await refresh();
  }

  async function changeStatus(placement, status) {
    setBusyId(placement.id);
    try {
      const withFee = ["booked", "won"].includes(status) ? round2((Number(placement.cost) || 0) * 1.15) : 0;
      await base44.entities.Placement.update(placement.id, { buy_status: status, committed_cost: withFee });
      const page = await base44.entities.Placement.filter({ campaign_id: campaignId }, { limit: 100 });
      const total = round2(items(page).reduce((sum, item) => sum + (item.committed_cost || 0), 0));
      await base44.entities.Campaign.update(campaignId, { committed_spend: total });
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <CampaignHeader campaign={campaign} stage="buy" />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-xs">Stage 05</p>
          <h2 className="mt-1 font-display text-[24px] tracking-tight">Approve and buy</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
            The agent bids only on approved placements, books fixed-price spots where authorized, and flags anything that needs a manual buy.
          </p>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={running || !approved.length}
          className="sunset-bleed inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
          {running ? "Buying" : "Run the buy"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Committed", value: money(committed, { cents: true }), note: "incl. 15% buying fee" },
          { label: "Cap remaining", value: money(remaining), note: `of ${money(cap)} cap` },
          { label: "Booked or won", value: String((counts.booked || 0) + (counts.won || 0)), note: `${counts.pending || 0} pending` },
          { label: "Needs a person", value: String(counts.manual || 0), note: "manual action" },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-border bg-card px-4 py-4">
            <p className="label-xs">{item.label}</p>
            <p className="num mt-2 text-[22px] leading-none text-foreground">{item.value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{item.note}</p>
          </div>
        ))}
      </div>

      <PlacementRanking placements={placements} venues={plan?.venues || []} budget={cap} />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4">
        <div className="min-w-0">
          <p className="label-xs">Purchase proposal</p>
          <p className="mt-1 max-w-xl text-[12px] leading-relaxed text-muted-foreground">
            {campaign.proposal_ready
              ? `Ready to send: ${approved.length} approved lines, ${money(proposalTotal, { cents: true })} including the 15% buying fee.`
              : "Approves every line in the ranked plan and writes the purchase proposal to send to the seller."}
          </p>
        </div>
        <button
          type="button"
          onClick={propose}
          disabled={proposing || campaign.proposal_ready || !placements.length}
          className="sunset-bleed inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {proposing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
          {proposing ? "Writing the proposal" : campaign.proposal_ready ? "Proposal ready" : "Approve and generate purchase proposal"}
        </button>
      </div>

      <Panel title="The buy list" meta={`${approved.length} approved placements · a bid is not a booking`} bodyClassName="py-0">
        <BuyTable placements={approved} onChange={changeStatus} busyId={busyId} />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Spend cap" meta="The agent never commits past this, fees included">
          <div className="flex items-center gap-3">
            <input
              className="num w-full rounded-full border border-input bg-black/40 px-4 py-2.5 text-[14px] text-foreground focus:border-signal/70 focus:outline-none"
              inputMode="numeric"
              placeholder={String(cap)}
              value={capDraft}
              onChange={(event) => setCapDraft(event.target.value)}
            />
            <button
              type="button"
              onClick={saveCap}
              disabled={!capDraft.trim()}
              className="shrink-0 rounded-full border border-foreground/25 px-4 py-2.5 text-[12px] font-medium text-foreground transition-colors hover:border-signal hover:text-signal disabled:opacity-40"
            >
              Save cap
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Approving a placement locks the venue, the creative and the CTA. Substitutions need a new approval.
          </p>
        </Panel>

        <Panel title="Statuses" meta="Override any line the seller reports differently">
          <div className="grid grid-cols-3 gap-3">
            {["booked", "won", "pending", "lost", "manual", "not_started"].map((status) => (
              <div key={status}>
                <p className="label-xs">{BUY_LABEL[status]}</p>
                <p className="num mt-1 text-[18px] leading-none text-foreground">{counts[status] || 0}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {error ? <p className="text-[12px] font-medium text-destructive">{error}</p> : null}

      <StageFooter
        campaignId={campaignId}
        stage="buy"
        nextLabel={campaign.proposal_ready ? "Send Proposal" : undefined}
        hint="Confirm what actually ran, then compare it against the objective. Every status you set here is saved on the placement."
      />
    </div>
  );
}