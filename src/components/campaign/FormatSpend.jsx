import Panel from "@/components/Panel";
import { FORMAT_LABEL } from "@/lib/labels";
import { money } from "@/lib/pricing";

const ORDER = ["ooh_display", "digital_screen", "transit", "poster", "audio", "print"];

export default function FormatSpend({ placements, budget }) {
  const rows = ORDER.map((format) => {
    const group = placements.filter((placement) => placement.format === format);
    return {
      format,
      count: group.length,
      spend: group.reduce((sum, placement) => sum + (Number(placement.cost) || 0), 0),
    };
  }).filter((row) => row.count > 0);

  const total = rows.reduce((sum, row) => sum + row.spend, 0);

  return (
    <Panel
      title="Out-of-home types and estimated spend"
      meta={total ? `${money(total)} estimated across ${placements.length} placements` : "Priced when the map is built"}
      bodyClassName="p-0"
    >
      {rows.length ? (
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-border/70 text-left">
              <th className="label-xs px-5 py-2 font-normal">Type</th>
              <th className="label-xs px-2 py-2 text-right font-normal">Spots</th>
              <th className="label-xs px-5 py-2 text-right font-normal">Estimated spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {rows.map((row) => (
              <tr key={row.format}>
                <td className="px-5 py-3">
                  <span className="text-foreground">{FORMAT_LABEL[row.format] || row.format}</span>
                  <span className="mt-1 block h-1 w-full max-w-[140px] overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${total ? Math.round((row.spend / total) * 100) : 0}%` }}
                    />
                  </span>
                </td>
                <td className="num px-2 py-3 text-right text-muted-foreground">{row.count}</td>
                <td className="num px-5 py-3 text-right text-foreground">{money(row.spend)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-border">
              <td className="px-5 py-3 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Total</td>
              <td className="num px-2 py-3 text-right text-muted-foreground">{placements.length}</td>
              <td className="num px-5 py-3 text-right font-semibold text-foreground">{money(total)}</td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <p className="px-5 py-8 text-center text-[13px] leading-relaxed text-muted-foreground">
          No placements priced yet. Building the map prices the buyable out-of-home types on venues with verified inventory.
        </p>
      )}

      {budget ? (
        <p className="border-t border-border/70 px-5 py-3 text-[11px] text-muted-foreground">
          That is {Math.round((total / budget) * 100)}% of the {money(budget)} budget.
        </p>
      ) : null}
    </Panel>
  );
}