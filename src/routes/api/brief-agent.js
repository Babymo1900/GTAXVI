import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { runBriefAgent } from "@/lib/brief-agent";

// The brief webhook: POST { campaign_id } hands the saved brief and the uploaded
// markdown pack to the agent, and the agent's read is stored on the campaign.
export const Route = createFileRoute("/api/brief-agent")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const campaignId = typeof body?.campaign_id === "string" ? body.campaign_id : "";
        if (!campaignId) return Response.json({ error: "campaign_id is required" }, { status: 400 });

        const base44 = context.getBase44();
        const campaign = await base44.entities.Campaign.get(campaignId).catch(() => null);
        if (!campaign) return Response.json({ error: "Not found" }, { status: 404 });
        if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        return Response.json(await runBriefAgent(base44, campaign));
      },
    },
  },
});