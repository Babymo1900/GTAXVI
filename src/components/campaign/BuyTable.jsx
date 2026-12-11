import { BUY_LABEL, FORMAT_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";

const OPTIONS = ["not_started", "pending", "won", "lost", "booked", "manual"];

export default function BuyTable({ placements, onChange, busyId }) {
  if (!placements.length) {
    return <p className="px-5 py-12 text-center text-[13px] text-muted-foreground">Approve a placement to put it on the buy list.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b border-border/70">
            {["Placement", "Cost", "Fit", "Buy status", "Committed", "Note"].map((heading) => (
              <th key={heading} className="label-xs px-4 py-2.5 font-normal">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {placements.map((placement) => (
            <tr key={placement.id} className="align-top">
              <td className="px-4 py-3">
                <p className="text-[13px] font-medium text-foreground">{placement.venue_name}</p>
                <p className="text-[11px] text-muted-foreground">{FORMAT_LABEL[placement.format] || placement.format}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  Rent for <span className="text-foreground">{placement.timing || "timing to confirm"}</span> · willing to pay{" "}
                  <span className="num text-foreground">{money(placement.cost, { cents: true })}</span>
                </p>
              </td>
              <td className="num px-4 py-3 text-[12px] text-foreground">{money(placement.cost, { cents: true })}</td>
              <td className="num px-4 py-3 text-[12px] text-muted-foreground">{placement.fit_score}</td>
              <td className="px-4 py-3">
                <select
                  value={placement.buy_status || "not_started"}
                  onChange={(event) => onChange(placement, event.target.value)}
                  disabled={busyId === placement.id}
                  className="rounded-full border border-input bg-black/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-foreground focus:border-signal/70 focus:outline-none"
                >
                  {OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {BUY_LABEL[option]}
                    </option>
                  ))}
                </select>
              </td>
              <td className="num px-4 py-3 text-[12px] text-foreground">{money(placement.committed_cost, { cents: true })}</td>
              <td className="max-w-[240px] px-4 py-3 text-[11px] leading-relaxed text-muted-foreground">{placement.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}