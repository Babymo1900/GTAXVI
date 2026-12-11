import { secrets } from "base44:runtime";

export async function readPack(base44, fileUri) {
  if (!fileUri) return "";
  const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri, expires_in: 300 });
  const response = await fetch(signed_url);
  if (!response.ok) return "";
  return (await response.text()).slice(0, 40000);
}

export function briefPayload(campaign, pack, sentAt) {
  return {
    event: "campaign.brief",
    sent_at: sentAt,
    brief: {
      campaign_id: campaign.id,
      intent_id: campaign.intent_id || "",
      intent_title: campaign.intent_title || "",
      brand: campaign.brand,
      name: campaign.name,
      audience: campaign.audience || "",
      benefit: campaign.benefit || "",
      claims: campaign.claims || "",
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
      content: pack,
    },
  };
}

// Push the brief and the research pack to the agent's own webhook, which listens for it.
export async function runBriefAgent(base44, campaign) {
  const url = secrets.get("AGENT_WEBHOOK_URL");
  if (!url) return { agent_status: "not_sent", reason: "AGENT_WEBHOOK_URL is not set" };

  const pack = await readPack(base44, campaign.brief_file_uri);
  const agent_sent_at = new Date().toISOString();

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(briefPayload(campaign, pack, agent_sent_at)),
    });
  } catch {
    await base44.asServiceRole.entities.Campaign.update(campaign.id, { agent_status: "failed" });
    return { agent_status: "failed", reason: "The agent webhook could not be reached." };
  }

  if (!response.ok) {
    await base44.asServiceRole.entities.Campaign.update(campaign.id, { agent_status: "failed" });
    return { agent_status: "failed", reason: `The agent webhook refused the brief (${response.status}).` };
  }

  await base44.asServiceRole.entities.Campaign.update(campaign.id, {
    agent_status: "sent",
    agent_sent_at,
  });

  return { agent_status: "sent", agent_sent_at };
}