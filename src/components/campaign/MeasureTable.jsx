import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { FORMAT_LABEL } from "@/lib/labels";

const inputClass =
  "w-24 rounded-full border border-input bg-black/40 px-3 py-1.5 text-right font-mono text-[11px] tabular-nums text-foreground placeholder:text-foreground/35 focus:border-signal/70 focus:outline-none";

export default function MeasureTable({ placements, onSave, busyId }) {
  const [edits, setEdits] = useState({});

  const value = (placement, field) => {
    const edit = edits[placement.id]?.[field];
    return edit !== undefined ? edit : placement[field] ?? "";
  };
  const change = (placement, field) => (event) =>
    setEdits((previous) => ({ ...previous, [placement.id]: { ...previous[placement.id], [field]: event.target.value } }));

  async function save(placement) {
    const draft = edits[placement.id] || {};
    await onSave(placement, {
      actual_spend: Number(draft.actual_spend ?? placement.actual_spend) || 0,
      actual_reach: Number(draft.actual_reach ?? placement.actual_reach) || 0,
      actual_actions: Number(draft.actual_actions ?? placement.actual_actions) || 0,
    });
    setEdits((previous) => {
      const next = { ...previous };
      delete next[placement.id];
      return next;
    });
  }

  if (!placements.length) {
    return <p className="px-5 py-12 text-center text-[13px] text-muted-foreground">No placements to measure yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left">
        <thead>
          <tr className="border-b border-border/70">
            {["Placement", "Ran as", "Spend", "Reach", "Actions", ""].map((heading) => (
              <th key={heading} className="label-xs px-4 py-2.5 font-normal">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {placements.map((placement) => (
            <tr key={placement.id} className="align-middle">
              <td className="px-4 py-3">
                <p className="text-[13px] font-medium text-foreground">{placement.venue_name}</p>
                <p className="max-w-[220px] truncate text-[11px] text-muted-foreground">“{placement.creative_headline}”</p>
              </td>
              <td className="px-4 py-3 text-[11px] text-muted-foreground">
                {FORMAT_LABEL[placement.format] || placement.format}
                <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.12em]">{placement.buy_status}</span>
              </td>
              <td className="px-4 py-3">
                <input className={inputClass} inputMode="numeric" placeholder="0" value={value(placement, "actual_spend")} onChange={change(placement, "actual_spend")} />
              </td>
              <td className="px-4 py-3">
                <input className={inputClass} inputMode="numeric" placeholder="0" value={value(placement, "actual_reach")} onChange={change(placement, "actual_reach")} />
              </td>
              <td className="px-4 py-3">
                <input className={inputClass} inputMode="numeric" placeholder="0" value={value(placement, "actual_actions")} onChange={change(placement, "actual_actions")} />
              </td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => save(placement)}
                  disabled={!edits[placement.id] || busyId === placement.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11px] text-foreground transition-colors hover:border-signal hover:text-signal disabled:opacity-30"
                >
                  {busyId === placement.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                  Save
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}