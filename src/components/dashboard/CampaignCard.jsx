import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { CAMPAIGN_STATUS_LABEL, CAMPAIGN_STATUS_TONE, OBJECTIVE_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";
import { deleteCampaign } from "@/lib/server-fns";

export default function CampaignCard({ campaign, venueCount = 0, placementCount = 0 }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await deleteCampaign({ data: { campaign_id: campaign.id } });
      await queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      await queryClient.invalidateQueries({ queryKey: ["campaign-counts"] });
      setOpen(false);
    } catch (err) {
      setError(err?.message || "The campaign could not be deleted. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_18px_44px_-22px_rgba(255,46,136,0.45)]">
      <Link
        to="/campaigns/$campaignId"
        params={{ campaignId: campaign.id }}
        aria-label={`Open ${campaign.name}`}
        className="absolute inset-0 z-0 rounded-xl"
      />

      <div className="pointer-events-none relative z-10">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="label-xs truncate">{campaign.brand}</p>
            <h3 className="mt-2 pr-8 font-display text-[23px] leading-tight tracking-tight text-foreground">{campaign.name}</h3>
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

        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/70 pt-4">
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
      </div>

      <AlertDialog open={open} onOpenChange={(next) => (busy ? null : setOpen(next))}>
        <AlertDialogTrigger asChild>
          <button
            type="button"
            aria-label={`Delete ${campaign.name}`}
            className="absolute right-3 top-11 z-20 rounded-full border border-border bg-background/80 p-2 text-muted-foreground opacity-0 transition-all hover:border-destructive hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{campaign.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the brief, the map, the placements and the readout for this campaign. It cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error ? <p className="text-[12px] font-medium text-destructive">{error}</p> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Keep it</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault();
                remove();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {busy ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : null}
              Delete campaign
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}