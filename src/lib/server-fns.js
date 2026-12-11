import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { competitionFactor, flightDays, priceBid, round2 } from "@/lib/pricing";

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    plan_summary: { type: "string" },
    persona: {
      type: "object",
      properties: {
        name: { type: "string" },
        age: { type: "number" },
        headline: { type: "string" },
        occupation: { type: "string" },
        income_band: { type: "string" },
        life_stage: { type: "string" },
        motivations: { type: "string" },
        objections: { type: "string" },
        media_habits: { type: "string" },
        shopping_behavior: { type: "string" },
        day_in_life: { type: "string" },
        summary: { type: "string" },
      },
      required: ["name", "age", "headline", "occupation", "income_band", "life_stage", "motivations", "objections", "media_habits", "shopping_behavior", "day_in_life", "summary"],
    },
    places: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          category: { type: "string" },
          city: { type: "string" },
          neighborhood: { type: "string" },
          traffic: { type: "string", enum: ["low", "medium", "high"] },
          dwell_minutes: { type: "number" },
          why_here: { type: "string" },
          channel_tie: { type: "string" },
        },
        required: ["name", "category", "city", "neighborhood", "traffic", "dwell_minutes", "why_here", "channel_tie"],
      },
    },
    channels: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          platform: { type: "string" },
          role: { type: "string", enum: ["awareness", "consideration", "conversion"] },
          rationale: { type: "string" },
          share: { type: "number" },
          bid_strategy: { type: "string", enum: ["cpc", "cpm", "cpa"] },
          bid_low: { type: "number" },
          bid_high: { type: "number" },
          bids: {
            type: "array",
            items: {
              type: "object",
              properties: {
                target: { type: "string" },
                targeting_type: { type: "string", enum: ["keyword", "audience", "placement", "geo"] },
                match_type: { type: "string" },
                demand: { type: "number" },
                note: { type: "string" },
              },
              required: ["target", "targeting_type", "match_type", "demand", "note"],
            },
          },
        },
        required: ["name", "platform", "role", "rationale", "share", "bid_strategy", "bid_low", "bid_high", "bids"],
      },
    },
  },
  required: ["plan_summary", "persona", "places", "channels"],
};

function buildPrompt(campaign) {
  return `You are a senior local media planner and buyer. Build a complete, priced-in-principle media plan for the brief below.

CAMPAIGN BRIEF
Brand: ${campaign.brand}
Campaign: ${campaign.name}
Goal: ${campaign.goal}
Total working media budget: $${campaign.budget_total} USD
Flight: ${campaign.start_date || "unspecified"} to ${campaign.end_date || "unspecified"}
Markets: ${campaign.markets}
What they are selling: ${campaign.offer}
Client's read on the audience: ${campaign.audience_notes || "none given"}
Competitors: ${campaign.competitors || "none given"}

Produce three things.

1. PERSONA — one specific, believable person living in the stated markets who would buy this. Not a demographic bucket: a name, an age, what they do for a living, how they think about money, what they already spend on, what would make them say no. Use real local detail implied by the markets. Also write one plain sentence about them (headline) that a buyer could paste into a targeting brief.

2. REAL-WORLD PLACES — 6 to 8 physical places in those markets where this person actually spends time: specific venue types with plausible local names (a grocery co-op, a park, a transit stop, a gym, a barbershop, a laundromat, a school gate, a stadium, a church, a farmers market, a coworking space). For each give name, one-word category, city, neighborhood, expected foot traffic (low/medium/high), typical dwell in minutes, why this person is there, and which of your channels it ties to.

3. CHANNEL DECISIONS — 4 to 6 paid channels that fit this goal, budget and market, mixing online and real-world. Include at least one real-world or local channel (OOH, transit, local sponsorships, retail media, local audio, community events) when the budget supports it. For each give: name, platform (e.g. "Meta", "Google Search", "Clear Channel", "Spotify", "local newsletter"), role (awareness/consideration/conversion), a rationale that names the persona and the places, budget share in percent (all shares must sum to exactly 100), bid strategy (cpc/cpm/cpa), realistic bid_low and bid_high in that strategy's own unit for this market and goal (CPC = cost per click, usually $0.50-$9 locally; CPM = cost per thousand impressions, usually $6-$45; CPA = cost per acquisition, usually $25-$240), and 2 to 3 concrete bid targets.

Each bid target must be something a buyer would actually type into a platform: a keyword with a match type, an audience definition with a radius, a placement or venue, or a geo. Give targeting_type (keyword/audience/placement/geo), match_type ("phrase", "exact", "broad", or "n/a"), demand 1-5 for how contested that inventory is locally, and a short note on why it belongs.

Be specific and local. No generic filler — the budgets are small enough that precision is the whole job.`;
}

function normalizeShares(channels) {
  const total = channels.reduce((sum, channel) => sum + (Number(channel.share) || 0), 0) || 1;
  const scaled = channels.map((channel) => ({ ...channel, share: round2(((Number(channel.share) || 0) / total) * 100) }));
  const drift = round2(100 - scaled.reduce((sum, channel) => sum + channel.share, 0));
  if (scaled.length) scaled[scaled.length - 1].share = round2(scaled[scaled.length - 1].share + drift);
  return scaled;
}

export const createCampaign = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      brand: z.string().min(1).max(120),
      name: z.string().min(1).max(140),
      offer: z.string().min(1).max(2000),
      goal: z.enum(["awareness", "consideration", "conversions", "retention"]),
      budget_total: z.number().positive().max(100000000),
      start_date: z.string().max(24).optional(),
      end_date: z.string().max(24).optional(),
      markets: z.string().min(1).max(400),
      audience_notes: z.string().max(2000).optional(),
      competitors: z.string().max(600).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const campaign = await context.getBase44().entities.Campaign.create({
      brand: data.brand,
      name: data.name,
      offer: data.offer,
      goal: data.goal,
      budget_total: data.budget_total,
      currency: "USD",
      start_date: data.start_date || "",
      end_date: data.end_date || "",
      markets: data.markets,
      audience_notes: data.audience_notes || "",
      competitors: data.competitors || "",
      status: "draft",
    });
    return campaign;
  });

export const buildPlan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ campaign_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const campaign = await base44.entities.Campaign.get(data.campaign_id);
    if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    const plan = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: buildPrompt(campaign),
      response_json_schema: PLAN_SCHEMA,
    });

    const places = (plan.places || []).slice(0, 8);
    const channels = normalizeShares((plan.channels || []).slice(0, 6));
    const days = flightDays(campaign.start_date, campaign.end_date);
    const competition = competitionFactor(places);
    const totalBudget = Number(campaign.budget_total) || 0;

    await Promise.all([
      base44.entities.Persona.deleteMany({ campaign_id: campaign.id }),
      base44.entities.Place.deleteMany({ campaign_id: campaign.id }),
      base44.entities.Channel.deleteMany({ campaign_id: campaign.id }),
      base44.entities.Bid.deleteMany({ campaign_id: campaign.id }),
    ]);

    const persona = plan.persona || {};
    await base44.entities.Persona.create({
      campaign_id: campaign.id,
      name: persona.name || "Persona",
      age: Number(persona.age) || 0,
      headline: persona.headline || "",
      occupation: persona.occupation || "",
      income_band: persona.income_band || "",
      life_stage: persona.life_stage || "",
      motivations: persona.motivations || "",
      objections: persona.objections || "",
      media_habits: persona.media_habits || "",
      shopping_behavior: persona.shopping_behavior || "",
      day_in_life: persona.day_in_life || "",
      summary: persona.summary || "",
    });

    if (places.length) {
      await base44.entities.Place.bulkCreate(
        places.map((place, index) => ({
          campaign_id: campaign.id,
          name: place.name,
          category: place.category,
          city: place.city,
          neighborhood: place.neighborhood || "",
          traffic: ["low", "medium", "high"].includes(place.traffic) ? place.traffic : "medium",
          dwell_minutes: Number(place.dwell_minutes) || 0,
          why_here: place.why_here || "",
          channel_tie: place.channel_tie || "",
          rank: index + 1,
        })),
      );
    }

    const priced = channels.map((channel, index) => {
      const share = Number(channel.share) || 0;
      const budget = round2((totalBudget * share) / 100);
      const daily = round2(budget / days);
      const strategy = ["cpc", "cpm", "cpa"].includes(channel.bid_strategy) ? channel.bid_strategy : "cpc";
      const targets = (channel.bids || []).slice(0, 3);
      const rows = targets.map((bid) => {
        const amount = priceBid({
          low: channel.bid_low,
          high: channel.bid_high,
          demand: bid.demand,
          goal: campaign.goal,
          competition,
          strategy,
        });
        const maxDaily = round2(daily / Math.max(targets.length, 1));
        return {
          target: bid.target,
          targeting_type: ["keyword", "audience", "placement", "geo"].includes(bid.targeting_type) ? bid.targeting_type : "placement",
          match_type: bid.match_type || "n/a",
          demand: Number(bid.demand) || 3,
          note: bid.note || "",
          bid_amount: amount,
          max_daily: maxDaily,
          est_clicks: Math.round(maxDaily / Math.max(amount, 0.01)),
        };
      });
      const average = rows.length ? round2(rows.reduce((sum, row) => sum + row.bid_amount, 0) / rows.length) : 0;
      const results = average ? Math.round(budget / average) : 0;
      return {
        channel: {
          campaign_id: campaign.id,
          name: channel.name,
          platform: channel.platform || "",
          role: ["awareness", "consideration", "conversion"].includes(channel.role) ? channel.role : "consideration",
          rationale: channel.rationale || "",
          share,
          budget,
          daily_budget: daily,
          bid_strategy: strategy,
          bid_low: Number(channel.bid_low) || 0,
          bid_high: Number(channel.bid_high) || 0,
          bid_price: average,
          est_reach: results * 42,
          est_results: results,
          status: "proposed",
          sort_order: index + 1,
        },
        rows,
      };
    });

    const createdChannels = await base44.entities.Channel.bulkCreate(priced.map((item) => item.channel));

    const bidRecords = priced.flatMap((item, index) =>
      item.rows.map((row, rowIndex) => ({
        campaign_id: campaign.id,
        channel_id: createdChannels[index]?.id || "",
        channel_name: item.channel.name,
        target: row.target,
        targeting_type: row.targeting_type,
        match_type: row.match_type,
        demand: row.demand,
        bid_amount: row.bid_amount,
        max_daily: row.max_daily,
        est_clicks: row.est_clicks,
        note: row.note,
        status: "draft",
        sort_order: index * 10 + rowIndex,
      })),
    );

    if (bidRecords.length) await base44.entities.Bid.bulkCreate(bidRecords);

    const bidTotalDaily = round2(priced.reduce((sum, item) => sum + item.channel.daily_budget, 0));

    await base44.entities.Campaign.update(campaign.id, {
      status: "planned",
      plan_summary: plan.plan_summary || "",
      persona_name: persona.name || "",
      persona_line: persona.headline || "",
      flight_days: days,
      daily_budget: round2(totalBudget / days),
      bid_total_daily: bidTotalDaily,
      market_competition: competition,
    });

    return { campaign_id: campaign.id, channels: createdChannels.length, bids: bidRecords.length };
  });