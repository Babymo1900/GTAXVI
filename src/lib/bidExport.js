import { round2 } from "@/lib/pricing";

const HEADERS = [
  "Channel",
  "Platform",
  "Strategy",
  "Target",
  "Targeting type",
  "Match type",
  "Demand",
  "Bid",
  "Daily cap",
  "Est. clicks",
  "Status",
  "Note",
];

function cell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function bidsToCsv(bids, channels = []) {
  const byId = new Map(channels.map((channel) => [channel.id, channel]));
  const lines = [HEADERS.join(",")];

  bids.forEach((bid) => {
    const channel = byId.get(bid.channel_id) || {};
    lines.push(
      [
        bid.channel_name || "Unassigned",
        channel.platform || "",
        (channel.bid_strategy || "").toUpperCase(),
        bid.target || "",
        bid.targeting_type || "",
        bid.match_type || "",
        bid.demand ?? "",
        round2(bid.bid_amount),
        round2(bid.max_daily),
        bid.est_clicks ?? "",
        bid.status || "",
        bid.note || "",
      ]
        .map(cell)
        .join(","),
    );
  });

  return lines.join("\n");
}

function fileSlug(name) {
  return (name || "bid-sheet")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function downloadBidsCsv(campaign, bids, channels) {
  const blob = new Blob([bidsToCsv(bids, channels)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileSlug(campaign?.name)}-bids.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}