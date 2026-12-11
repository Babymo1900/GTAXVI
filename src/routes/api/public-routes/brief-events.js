import { createFileRoute } from "@tanstack/react-router";

const MAX_EVENTS = 20;

// The public feed: every saved campaign brief, published for anything that watches it.
// GET /api/public-routes/brief-events?since=2026-12-11T00:00:00Z&limit=10
export const Route = createFileRoute("/api/public-routes/brief-events")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const params = new URL(request.url).searchParams;
        const since = (params.get("since") || "").slice(0, 40);
        const limit = Math.min(Math.max(Number(params.get("limit")) || 10, 1), MAX_EVENTS);

        const base44 = context.getBase44();
        const query = { status: { $in: ["brief_approved", "mapped", "planned", "buying", "measured"] } };
        if (since) query.created_date = { $gt: since };

        const page = await base44.asServiceRole.entities.Campaign.filter(query, { sort: "-created_date", limit });
        const campaigns = Array.isArray(page) ? page : page?.items || [];

        const events = [];
        for (const campaign of campaigns) {
          let pack_url = "";
          if (campaign.brief_file_uri) {
            const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
              file_uri: campaign.brief_file_uri,
              expires_in: 900,
            }).catch(() => null);
            pack_url = signed?.signed_url || "";
          }

          events.push({
            event: "campaign.brief",
            sent_at: campaign.created_date,
            brief: {
              campaign_id: campaign.id,
              brand: campaign.brand,
              name: campaign.name,
              objective: campaign.objective,
              market: campaign.market,
              start_date: campaign.start_date,
              end_date: campaign.end_date,
              flight_days: campaign.flight_days,
              budget_total: campaign.budget_total,
              spend_cap: campaign.spend_cap,
              currency: campaign.currency || "USD",
              destination_page: campaign.destination_page,
              brief_statement: campaign.brief_statement,
            },
            research_pack: {
              file_name: campaign.brief_file_name || "",
              pack_url,
            },
          });
        }

        return Response.json(
          { events, count: events.length, since: since || null },
          { headers: { "cache-control": "no-store" } },
        );
      },
    },
  },
});