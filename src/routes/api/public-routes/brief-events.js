import { createFileRoute } from "@tanstack/react-router";
import { briefPayload, readPack } from "@/lib/brief-agent";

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
          const pack = await readPack(base44, campaign.brief_file_uri);
          events.push(briefPayload(campaign, pack, campaign.created_date));
        }

        return Response.json(
          { events, count: events.length, since: since || null },
          { headers: { "cache-control": "no-store" } },
        );
      },
    },
  },
});