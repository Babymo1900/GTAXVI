import { useEffect, useState } from "react";
import { money } from "@/lib/pricing";

const TYPE_LABEL = { keyword: "Keyword", audience: "Audience", placement: "Placement", geo: "Geo" };

export default function BidSheet({ bids, onSave, disabled }) {
  const [drafts, setDrafts] = useState({});

  useEffect(() => {
    setDrafts({});
  }, [bids]);

  const groups = [];
  const byChannel = new Map();
  bids.forEach((bid) => {
    const key = bid.channel_name || "Unassigned";
    if (!byChannel.has(key)) {
      byChannel.set(key, []);
      groups.push(key);
    }
    byChannel.get(key).push(bid);
  });

  const amountOf = (bid) => {
    const draft = drafts[bid.id];
    if (draft === undefined) return bid.bid_amount;
    return Number(draft) || 0;
  };

  const dailyTotal = bids.reduce((sum, bid) => sum + (bid.max_daily || 0), 0);
  const clicksTotal = bids.reduce((sum, bid) => {
    const amount = amountOf(bid);
    return sum + (amount > 0 ? Math.round((bid.max_daily || 0) / amount) : 0);
  }, 0);

  function commit(bid) {
    const next = Number(drafts[bid.id]);
    if (!Number.isFinite(next) || next <= 0 || next === bid.bid_amount) {
      setDrafts((previous) => {
        const copy = { ...previous };
        delete copy[bid.id];
        return copy;
      });
      return;
    }
    onSave(bid, Math.round(next * 100) / 100);
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border/70">
              <th className="label-xs py-2.5 pr-3 font-normal">Target</th>
              <th className="label-xs py-2.5 pr-3 font-normal">Type</th>
              <th className="label-xs py-2.5 pr-3 text-right font-normal">Bid</th>
              <th className="label-xs py-2.5 pr-3 text-right font-normal">Daily cap</th>
              <th className="label-xs py-2.5 text-right font-normal">Est. clicks</th>
            </tr>
          </thead>
          {groups.map((group) => (
            <tbody key={group} className="border-b border-border/70 last:border-b-0">
              <tr>
                <td colSpan={5} className="pt-5 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-primary">
                  {group}
                </td>
              </tr>
              {byChannel.get(group).map((bid) => (
                <tr key={bid.id} className="align-top">
                  <td className="py-2 pr-3">
                    <p className="text-[13px] leading-snug text-foreground">{bid.target}</p>
                    {bid.note ? <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{bid.note}</p> : null}
                  </td>
                  <td className="whitespace-nowrap py-2 pr-3">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      {TYPE_LABEL[bid.targeting_type] || bid.targeting_type}
                    </span>
                    <span className="ml-1.5 text-[11px] text-muted-foreground/70">{bid.match_type}</span>
                  </td>
                  <td className="py-2 pr-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <span className="text-[11px] text-muted-foreground">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        disabled={disabled}
                        value={drafts[bid.id] ?? bid.bid_amount}
                        onChange={(event) => setDrafts((previous) => ({ ...previous, [bid.id]: event.target.value }))}
                        onBlur={() => commit(bid)}
                        className="num w-[80px] rounded-full border border-input bg-black/40 px-2.5 py-1 text-right text-[12px] text-foreground focus:border-signal/70 focus:outline-none focus:ring-2 focus:ring-signal/15 disabled:opacity-60"
                      />
                    </div>
                  </td>
                  <td className="num whitespace-nowrap py-2 pr-3 text-right text-[12px] text-muted-foreground">
                    {money(bid.max_daily, { cents: true })}
                  </td>
                  <td className="num py-2 text-right text-[12px] text-foreground">
                    {amountOf(bid) > 0 ? Math.round((bid.max_daily || 0) / amountOf(bid)) : 0}
                  </td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-t border-border/70 pt-4">
        <div className="flex gap-6">
          <div>
            <p className="label-xs">Daily cap</p>
            <p className="num mt-1 text-[15px] text-foreground">{money(dailyTotal, { cents: true })}</p>
          </div>
          <div>
            <p className="label-xs">Est. clicks / day</p>
            <p className="num mt-1 text-[15px] text-foreground">{clicksTotal.toLocaleString("en-US")}</p>
          </div>
          <div>
            <p className="label-xs">Targets</p>
            <p className="num mt-1 text-[15px] text-foreground">{bids.length}</p>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground">Click estimates are modelled from your bids and caps.</p>
      </div>
    </div>
  );
}