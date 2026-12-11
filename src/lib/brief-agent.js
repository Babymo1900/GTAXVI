// The webhook payload the agent receives: the saved brief plus the markdown pack.
const AGENT_SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    audience_read: { type: "string" },
    risks: { type: "array", items: { type: "string" } },
  },
  required: ["summary", "audience_read", "risks"],
};

async function readPack(base44, fileUri) {
  if (!fileUri) return "";
  const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri, expires_in: 300 });
  const response = await fetch(signed_url);
  if (!response.ok) return "";
  return (await response.text()).slice(0, 12000);
}

function agentPrompt(campaign, pack) {
  return `You are the media agent receiving a campaign brief. Read it, read the research pack, and reply with your read of it.

THE BRIEF
Brand: ${campaign.brand}
Campaign: ${campaign.name}
Audience: ${campaign.audience}
Benefit to push: ${campaign.benefit}
Verified claims: ${campaign.claims || "none listed"}
Objective: ${campaign.objective}
Market: ${campaign.market || "unspecified"}
Flight: ${campaign.start_date || "unspecified"} to ${campaign.end_date || "unspecified"}
Budget: $${campaign.budget_total || 0} USD, cap $${campaign.spend_cap || campaign.budget_total || 0}
Destination page: ${campaign.destination_page || "none"}
Brief statement: ${campaign.brief_statement || "none"}

RESEARCH PACK${campaign.brief_file_name ? ` (${campaign.brief_file_name})` : ""}
"""
${pack || "No pack was uploaded."}
"""

Return:
- summary: two sentences on what this campaign is actually asking for.
- audience_read: one paragraph on who this buyer is and where they can be reached, using the pack. Name anything in the pack that changes the media plan.
- risks: up to four short strings: assumptions, gaps, or claims that cannot be supported by the brief.`;
}

export async function runBriefAgent(base44, campaign) {
  const pack = await readPack(base44, campaign.brief_file_uri);

  const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: agentPrompt(campaign, pack),
    response_json_schema: AGENT_SCHEMA,
  });

  const agent_summary = [result?.summary, result?.audience_read].filter(Boolean).join("\n\n").slice(0, 3000);
  const risks = (Array.isArray(result?.risks) ? result.risks : []).slice(0, 4).map(String);
  const agent_sent_at = new Date().toISOString();

  await base44.asServiceRole.entities.Campaign.update(campaign.id, {
    agent_status: "sent",
    agent_summary,
    agent_sent_at,
  });

  return { agent_status: "sent", agent_summary, risks, agent_sent_at };
}