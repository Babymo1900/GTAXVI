import { useState } from "react";
import { ChevronRight, FileText, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FORMAT_LABEL } from "@/lib/labels";
import { money, round2 } from "@/lib/pricing";

export default function ProposalCard({ campaign, placements, total, onGenerate, generating }) {
  const [open, setOpen] = useState(false);
  const lines = placements.filter((placement) => placement.status !== "rejected");
  const recipients = [...new Set(lines.map((placement) => placement.venue_name).filter(Boolean))];
  const mediaTotal = round2(lines.reduce((sum, placement) => sum + (Number(placement.cost) || 0), 0));
  const to = recipients.length ? recipients.join(" · ") : "the venues in the plan";

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-4">
        <button type="button" onClick={() => setOpen(true)} className="group min-w-0 flex-1 text-left">
          <p className="label-xs">Purchase proposal</p>
          <p className="mt-1 truncate text-[13px] text-foreground">To: {to}</p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-muted-foreground">
            <span>
              {campaign.proposal_ready ? "Ready to send" : "Not written yet"} · {lines.length} lines · {money(total, { cents: true })}{" "}
              incl. 15% fee
            </span>
            <span className="inline-flex items-center gap-1 text-signal group-hover:underline">
              rental time and price <ChevronRight className="h-3 w-3" />
            </span>
          </p>
        </button>
        <button
          type="button"
          onClick={onGenerate}
          disabled={generating || campaign.proposal_ready || !lines.length}
          className="sunset-bleed inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5" />}
          {generating ? "Writing the proposal" : campaign.proposal_ready ? "Proposal ready" : "Approve and generate purchase proposal"}
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-display text-[22px] tracking-tight">What you are offering</DialogTitle>
            <DialogDescription className="text-[12px] leading-relaxed text-muted-foreground">
              Going to {to} — how long you want each spot and the price you are willing to pay for it.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[52vh] space-y-2.5 overflow-y-auto pr-1">
            {lines.map((placement) => (
              <div key={placement.id} className="rounded-lg border border-border/70 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] text-foreground">{placement.venue_name}</p>
                    <p className="text-[11px] text-muted-foreground">{FORMAT_LABEL[placement.format] || placement.format}</p>
                  </div>
                  <p className="num shrink-0 text-[13px] text-foreground">{money(Number(placement.cost) || 0, { cents: true })}</p>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                  Rent for <span className="text-foreground">{placement.timing || "timing to confirm"}</span>
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-border/70 pt-3">
            <p className="label-xs">Media {money(mediaTotal, { cents: true })} · 15% fee</p>
            <p className="num text-[15px] text-foreground">{money(total, { cents: true })}</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}