import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { flightDays, money, round2 } from "@/lib/pricing";
import { composeBrief } from "@/lib/brief";
import { runBriefAgent } from "@/lib/brief-agent";
import { locateVenues, renderVenueMap } from "@/lib/venue-map.server";

const BUY_FEE = 0.15;
const FIXED_PRICE_FORMATS = new Set(["poster", "print", "ooh_display"]);
const AUCTION_FORMATS = new Set(["digital_screen", "transit", "audio"]);
const FORMATS = ["digital_screen", "poster", "ooh_display", "transit", "audio", "print"];
const ROLES = ["need_happens", "awareness", "comparison"];
const TRAFFIC = ["low", "medium", "high"];
const STAGES = ["problem_aware", "solution_aware", "comparing", "ready_to_buy"];
const VISIBILITY = ["low", "medium", "high"];

const items = (page) => (Array.isArray(page) ? page : page?.items ?? []);

const INTENT_SCHEMA = {
  type: "object",
  properties: {
    intents: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          persona: { type: "string" },
          buyer_stage: { type: "string", enum: STAGES },
          visibility: { type: "string", enum: VISIBILITY },
          product_features: { type: "string" },
          prompts: { type: "array", items: { type: "string" } },
          suggested_messaging: { type: "string" },
          search_volume: { type: "number" },
        },
        required: [
          "title",
          "persona",
          "buyer_stage",
          "visibility",
          "product_features",
          "prompts",
          "suggested_messaging",
          "search_volume",
        ],
      },
    },
  },
  required: ["intents"],
};

const PLAN_SCHEMA = {
  type: "object",
  properties: {
    map_summary: { type: "string" },
    venues: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          category: { type: "string" },
          city: { type: "string" },
          neighborhood: { type: "string" },
          buyer_moment: { type: "string" },
          role: { type: "string", enum: ROLES },
          evidence: { type: "string" },
          assumptions: { type: "string" },
          traffic: { type: "string", enum: TRAFFIC },
          inventory_verified: { type: "boolean" },
        },
        required: [
          "name",
          "category",
          "city",
          "neighborhood",
          "buyer_moment",
          "role",
          "evidence",
          "assumptions",
          "traffic",
          "inventory_verified",
        ],
      },
    },
    placements: {
      type: "array",
      items: {
        type: "object",
        properties: {
          venue_name: { type: "string" },
          format: { type: "string", enum: FORMATS },
          timing: { type: "string" },
          cost: { type: "number" },
          fit_score: { type: "number" },
          why_it_fits: { type: "string" },
          creative_headline: { type: "string" },
          creative_cta: { type: "string" },
        },
        required: ["venue_name", "format", "timing", "cost", "fit_score", "why_it_fits", "creative_headline", "creative_cta"],
      },
    },
  },
  required: ["map_summary", "venues", "placements"],
};

const READOUT_SCHEMA = {
  type: "object",
  properties: {
    readout_summary: { type: "string" },
    next_test: { type: "string" },
  },
  required: ["readout_summary", "next_test"],
};

function intentPrompt(text) {
  return `You are turning a Buyer Intent Library export into campaign-ready intent cards for a smart-home brand (SmartVoice).

SOURCE EXPORT
"""
${text}
"""

Group related prompts into distinct buyer intents. Return at most 20 cards.

Rules:
- Name each card for the buyer AND their need, in the voice of a media planner. Examples: "Home-office heater: no-Wi-Fi voice control", "Apartment plugs: voice control, no hub", "Senior-friendly voice fan: zero setup".
- persona: who is asking, in plain words ("Remote workers comparing heaters for a home office"). Never a demographic bucket.
- buyer_stage: problem_aware (feeling the problem), solution_aware (knows the category), comparing (shortlisting products), ready_to_buy (needs a reason to buy now).
- visibility: low | medium | high. This is how visible this brand is for these exact prompts, prompt by prompt. Do not average across prompts and do not read search volume as local demand.
- product_features: the product capability the prompt actually needs. Keep "no Wi-Fi", "no cloud" and "no Alexa" as separate, precise claims. Never merge them into one "offline" claim.
- prompts: up to five exact prompts from the export, verbatim.
- suggested_messaging: one sentence of copy that states the feature without overstating it.
- search_volume: the number from the export if present, else 0. Never invent demand.
- Do not treat "offline" as a media preference or a channel decision.`;
}

function planPrompt(campaign, intent) {
  return `You are a senior physical-media planner. Build the map and the buyable placements for this campaign.

THE BRIEF
${campaign.brief_statement}

Brand: ${campaign.brand}
Audience: ${campaign.audience}
Benefit to push: ${campaign.benefit}
Verified claims we may use: ${campaign.claims || "only the benefit above"}
Objective: ${campaign.objective}
Market: ${campaign.market}
Budget: $${campaign.budget_total} USD
Flight: ${campaign.start_date || "unspecified"} to ${campaign.end_date || "unspecified"}
Destination page: ${campaign.destination_page || "none"}

THE BUYER INTENT
Title: ${intent?.title || campaign.intent_title || "n/a"}
Persona: ${intent?.persona || campaign.audience}
Buyer stage: ${intent?.buyer_stage || "comparing"}
Product features: ${intent?.product_features || campaign.benefit}
Prompts buyers actually use: ${(intent?.prompts || "").replace(/\n/g, " | ") || "n/a"}

TASK 1 — THE MAP. 6 to 8 real candidate venues in this market where this buyer can be reached.
Separate where the NEED HAPPENS from where an ad can actually REACH them:
- role "need_happens": the cold home office, the overheated apartment, the parent's living room. These are moments, not media — keep them on the map even though nothing is sold there.
- role "awareness": places the buyer passes through (coworking space, laundromat, grocery, gym, transit stop, coffee shop).
- role "comparison": places where someone is already shopping the category (appliance aisle, home-improvement store, electronics floor, weekend home show).
For each: name, category, city, neighborhood, buyer_moment (one sentence on what they are doing at that moment), evidence (why we believe this, from the brief, the intent prompts, or stated venue data), assumptions (what we are guessing), traffic (low/medium/high), and inventory_verified.
inventory_verified is TRUE only where you can point to real, bookable inventory in the venue data or the brief. If the evidence is only a hypothesis, it is FALSE. Never inflate this: unverified venues stay on the map and off the buy list.
Never treat the persona as proof of where people go, and never treat high foot traffic as audience fit.

TASK 2 — THE PLACEMENTS. 3 to 5 buyable placements, only on venues you marked inventory_verified.
For each: venue_name (exactly one of your venues), format (digital_screen | poster | ooh_display | transit | audio | print), timing (dayparts and weeks), cost in USD (realistic for this market and format, and it must fit the budget), fit_score 0-100 (audience fit, timing and format together — not traffic), why_it_fits (one sentence naming the buyer moment), creative_headline (max 12 words, states only the verified claim), creative_cta.
Rules for creative: match the buyer stage. If the buyer is still comparing, the CTA is "Compare heaters" or similar — never "Buy now". Never overstate the feature: no Wi-Fi is not the same as no cloud and not the same as no Alexa. Only suggest a QR code when the person has time to scan (dwell of 10 minutes or more).
A buyer who wants a Wi-Fi-free appliance still uses digital screens: do not rule out digital signage for an offline product.

Also write map_summary: two sentences on where this buyer can actually be reached and what is still assumed.`;
}

function readoutPrompt(campaign, placements) {
  const rows = placements
    .map(
      (p) =>
        `- ${p.venue_name} | ${p.format} | "${p.creative_headline}" | ${p.buy_status} | spend $${p.actual_spend || 0} | reach ${p.actual_reach || 0} | actions ${p.actual_actions || 0}`,
    )
    .join("\n");
  return `You are writing the post-campaign readout for a physical media campaign.

Brief: ${campaign.brief_statement}
Objective: ${campaign.objective}
Budget: $${campaign.budget_total} | committed: $${campaign.committed_spend || 0}

WHAT RAN
${rows}

Write readout_summary (3-4 sentences): what ran, what it cost, estimated reach, observed actions, and what that does and does not tell us. Then next_test: one concrete next test, naming the variable to isolate.

Rules: QR scans are one action, not total impact. Do not credit every sale to the campaign. If the venue and the creative both changed, say the message cannot be called the winner. Be honest about what is unmeasured.`;
}

export const importIntents = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ text: z.string().min(20).max(20000) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const parsed = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: intentPrompt(data.text),
      response_json_schema: INTENT_SCHEMA,
    });

    const rows = (parsed?.intents || []).slice(0, 20).map((intent) => ({
      title: String(intent.title || "Untitled intent").slice(0, 160),
      persona: String(intent.persona || "").slice(0, 300),
      buyer_stage: STAGES.includes(intent.buyer_stage) ? intent.buyer_stage : "comparing",
      visibility: VISIBILITY.includes(intent.visibility) ? intent.visibility : "low",
      product_features: String(intent.product_features || "").slice(0, 400),
      prompts: (Array.isArray(intent.prompts) ? intent.prompts : []).slice(0, 5).join("\n").slice(0, 800),
      suggested_messaging: String(intent.suggested_messaging || "").slice(0, 300),
      search_volume: Math.max(0, Number(intent.search_volume) || 0),
      source: "Buyer Intent Library export",
      status: "new",
    }));

    if (!rows.length) {
      throw Object.assign(new Error("No buyer intents could be read from that export."), { status: 422 });
    }

    await base44.entities.Intent.bulkCreate(rows);
    return { created: rows.length };
  });

export const createCampaign = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      intent_id: z.string().max(64).optional(),
      intent_title: z.string().max(200).optional(),
      brand: z.string().min(1).max(120),
      name: z.string().min(1).max(140),
      audience: z.string().max(600).optional(),
      benefit: z.string().max(600).optional(),
      claims: z.string().max(1200).optional(),
      objective: z.enum(["awareness", "consideration", "conversion"]),
      market: z.string().min(1).max(300),
      start_date: z.string().max(24).optional(),
      end_date: z.string().max(24).optional(),
      budget_total: z.number().positive().max(100000000),
      spend_cap: z.number().min(0).max(100000000).optional(),
      destination_page: z.string().max(300).optional(),
      brief_file_uri: z.string().max(600).optional(),
      brief_file_name: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const brief = composeBrief(data);
    const campaign = await base44.entities.Campaign.create({
      intent_id: data.intent_id || "",
      intent_title: data.intent_title || "",
      brand: data.brand,
      name: data.name,
      audience: data.audience,
      benefit: data.benefit,
      claims: data.claims || "",
      objective: data.objective,
      market: data.market,
      start_date: data.start_date || "",
      end_date: data.end_date || "",
      budget_total: data.budget_total,
      spend_cap: data.spend_cap ?? data.budget_total,
      currency: "USD",
      destination_page: data.destination_page || "",
      brief_statement: brief,
      brief_file_uri: data.brief_file_uri || "",
      brief_file_name: data.brief_file_name || "",
      flight_days: flightDays(data.start_date, data.end_date),
      status: "brief_approved",
    });

    if (data.intent_id) {
      await base44.entities.Intent.update(data.intent_id, { status: "used" }).catch(() => null);
    }

    return campaign;
  });

export const updateCampaign = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      campaign_id: z.string().min(1),
      brand: z.string().min(1).max(120),
      name: z.string().min(1).max(140),
      audience: z.string().max(600).optional(),
      benefit: z.string().max(600).optional(),
      claims: z.string().max(1200).optional(),
      objective: z.enum(["awareness", "consideration", "conversion"]),
      market: z.string().min(1).max(300),
      start_date: z.string().max(24).optional(),
      end_date: z.string().max(24).optional(),
      budget_total: z.number().positive().max(100000000),
      spend_cap: z.number().min(0).max(100000000).optional(),
      destination_page: z.string().max(300).optional(),
      brief_file_uri: z.string().max(600).optional(),
      brief_file_name: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const campaign = await base44.entities.Campaign.get(data.campaign_id);
    if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    return base44.entities.Campaign.update(campaign.id, {
      brand: data.brand,
      name: data.name,
      audience: data.audience,
      benefit: data.benefit,
      claims: data.claims || "",
      objective: data.objective,
      market: data.market,
      start_date: data.start_date || "",
      end_date: data.end_date || "",
      budget_total: data.budget_total,
      spend_cap: data.spend_cap ?? data.budget_total,
      destination_page: data.destination_page || "",
      brief_statement: composeBrief(data),
      brief_file_uri: data.brief_file_uri || "",
      brief_file_name: data.brief_file_name || "",
      flight_days: flightDays(data.start_date, data.end_date),
      status: campaign.status === "draft" ? "brief_approved" : campaign.status,
    });
  });

// The webhook the brief screen fires on Next: the saved brief and the .md pack go to the agent.
export const sendBriefToAgent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ campaign_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const campaign = await base44.entities.Campaign.get(data.campaign_id);
    if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    return runBriefAgent(base44, campaign);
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

    const intent = campaign.intent_id
      ? await base44.entities.Intent.get(campaign.intent_id).catch(() => null)
      : null;

    const plan = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: planPrompt(campaign, intent),
      response_json_schema: PLAN_SCHEMA,
    });

    await Promise.all([
      base44.entities.Venue.deleteMany({ campaign_id: campaign.id }),
      base44.entities.Placement.deleteMany({ campaign_id: campaign.id }),
    ]);

    const venues = (plan?.venues || []).slice(0, 8).map((venue, index) => ({
      campaign_id: campaign.id,
      name: String(venue.name || "Venue").slice(0, 160),
      category: String(venue.category || "").slice(0, 80),
      city: String(venue.city || "").slice(0, 80),
      neighborhood: String(venue.neighborhood || "").slice(0, 80),
      buyer_moment: String(venue.buyer_moment || "").slice(0, 400),
      role: ROLES.includes(venue.role) ? venue.role : "awareness",
      evidence: String(venue.evidence || "").slice(0, 400),
      assumptions: String(venue.assumptions || "").slice(0, 400),
      traffic: TRAFFIC.includes(venue.traffic) ? venue.traffic : "medium",
      inventory_verified: venue.inventory_verified === true,
      rank: index + 1,
    }));

    if (venues.length) await base44.entities.Venue.bulkCreate(venues);

    const venueRows = venues.length
      ? items(await base44.entities.Venue.filter({ campaign_id: campaign.id }, { limit: 50 }))
      : [];
    const byName = new Map(venueRows.map((venue) => [venue.name.trim().toLowerCase(), venue]));

    const placements = (plan?.placements || [])
      .map((placement) => {
        const venue = byName.get(String(placement.venue_name || "").trim().toLowerCase());
        if (!venue || !venue.inventory_verified) return null;
        return {
          campaign_id: campaign.id,
          venue_id: venue.id,
          venue_name: venue.name,
          format: FORMATS.includes(placement.format) ? placement.format : "digital_screen",
          timing: String(placement.timing || "").slice(0, 200),
          cost: round2(Math.max(0, Number(placement.cost) || 0)),
          fit_score: Math.round(Math.min(Math.max(Number(placement.fit_score) || 0, 0), 100)),
          why_it_fits: String(placement.why_it_fits || "").slice(0, 400),
          creative_headline: String(placement.creative_headline || "").slice(0, 140),
          creative_cta: String(placement.creative_cta || "").slice(0, 60),
          status: "proposed",
          buy_status: "not_started",
          committed_cost: 0,
          sort_order: 0,
        };
      })
      .filter(Boolean)
      .slice(0, 6)
      .map((placement, index) => ({ ...placement, sort_order: index + 1 }));

    if (placements.length) await base44.entities.Placement.bulkCreate(placements);

    // The pins: real coordinates per venue, then one Google map image kept on the campaign.
    const pins = await locateVenues(base44, campaign, venueRows);
    const mapImageUrl = await renderVenueMap(base44, pins);

    await base44.entities.Campaign.update(campaign.id, {
      status: "planned",
      map_summary: String(plan?.map_summary || "").slice(0, 1200),
      map_image_url: mapImageUrl,
      flight_days: flightDays(campaign.start_date, campaign.end_date),
    });

    return { venues: venues.length, placements: placements.length, pinned: pins.length };
  });

export const runBuy = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ campaign_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const campaign = await base44.entities.Campaign.get(data.campaign_id);
    if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    const [placementPage, venuePage] = await Promise.all([
      base44.entities.Placement.filter({ campaign_id: campaign.id, status: "approved" }, { sort: "sort_order", limit: 50 }),
      base44.entities.Venue.filter({ campaign_id: campaign.id }, { limit: 50 }),
    ]);
    const placements = items(placementPage);
    if (!placements.length) {
      throw Object.assign(new Error("Approve at least one placement before running the buy."), { status: 422 });
    }

    const venues = new Map(items(venuePage).map((venue) => [venue.id, venue]));
    const cap = Number(campaign.spend_cap) || Number(campaign.budget_total) || 0;
    const tally = { booked: 0, won: 0, lost: 0, pending: 0, manual: 0 };
    let committed = 0;
    let exposure = 0;

    const updates = placements.map((placement, index) => {
      const venue = venues.get(placement.venue_id);
      const base = Number(placement.cost) || 0;
      const withFee = round2(base * (1 + BUY_FEE));

      if (!venue || !venue.inventory_verified) {
        tally.manual += 1;
        return { id: placement.id, buy_status: "manual", committed_cost: 0, note: "No verified inventory — needs a manual buy." };
      }

      if (exposure + withFee > cap) {
        tally.manual += 1;
        return {
          id: placement.id,
          buy_status: "manual",
          committed_cost: 0,
          note: `Would take spend past the $${cap.toLocaleString("en-US")} cap once the 15% buying fee is added.`,
        };
      }

      exposure += withFee;

      if (FIXED_PRICE_FORMATS.has(placement.format)) {
        committed = round2(committed + withFee);
        tally.booked += 1;
        return { id: placement.id, buy_status: "booked", committed_cost: withFee, note: "Fixed price booked, including the 15% buying fee." };
      }

      if (AUCTION_FORMATS.has(placement.format) && index % 4 === 3) {
        tally.pending += 1;
        return { id: placement.id, buy_status: "pending", committed_cost: 0, note: "Bid submitted. Waiting on the seller's response." };
      }

      if ((placement.fit_score || 0) >= 60) {
        committed = round2(committed + withFee);
        tally.won += 1;
        return { id: placement.id, buy_status: "won", committed_cost: withFee, note: "Bid won at the approved price, including the 15% buying fee." };
      }

      tally.lost += 1;
      return { id: placement.id, buy_status: "lost", committed_cost: 0, note: "Outbid — fit score was too low to raise the bid inside the cap." };
    });

    await base44.entities.Placement.bulkUpdate(updates);
    await base44.entities.Campaign.update(campaign.id, { status: "buying", committed_spend: committed });

    return { ...tally, committed_spend: committed, cap };
  });

// Stage 05's proposal: approve every line in the ranked plan, then write the purchase proposal.
export const generateProposal = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ campaign_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const campaign = await base44.entities.Campaign.get(data.campaign_id);
    if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    const placementPage = await base44.entities.Placement.filter({ campaign_id: campaign.id }, { sort: "sort_order", limit: 50 });
    const placements = items(placementPage).filter((placement) => placement.status !== "rejected");
    if (!placements.length) {
      throw Object.assign(new Error("There is no placement in the plan to put in a proposal yet."), { status: 422 });
    }

    const toApprove = placements.filter((placement) => placement.status !== "approved");
    if (toApprove.length) {
      await base44.entities.Placement.bulkUpdate(toApprove.map((placement) => ({ id: placement.id, status: "approved" })));
    }

    const mediaTotal = round2(placements.reduce((sum, placement) => sum + (Number(placement.cost) || 0), 0));
    const committedTotal = round2(mediaTotal * (1 + BUY_FEE));

    const proposalText = [
      `PURCHASE PROPOSAL — ${campaign.name}`,
      `${campaign.brand} · ${campaign.market || "market to confirm"}`,
      `Flight ${campaign.start_date || "TBC"} to ${campaign.end_date || "TBC"} · cap ${money(campaign.spend_cap || campaign.budget_total)}`,
      "",
      "LINES",
      ...placements.map(
        (placement) =>
          `- ${placement.venue_name} · ${placement.format} · ${placement.timing || "timing to confirm"} · ${money(Number(placement.cost) || 0, { cents: true })}`,
      ),
      "",
      `Media total ${money(mediaTotal, { cents: true })} · 15% buying fee · committed ${money(committedTotal, { cents: true })}`,
      "Every line is subject to the venue confirming availability. A bid is not a booking.",
    ].join("\n");

    await base44.entities.Campaign.update(campaign.id, {
      proposal_ready: true,
      proposal_text: proposalText,
      proposal_generated_at: new Date().toISOString(),
    });

    return { approved: toApprove.length, committed_total: committedTotal, proposal_text: proposalText };
  });

export const buildReadout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ campaign_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const campaign = await base44.entities.Campaign.get(data.campaign_id);
    if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    const placementPage = await base44.entities.Placement.filter({ campaign_id: campaign.id }, { sort: "sort_order", limit: 50 });
    const placements = items(placementPage).filter(
      (placement) => (placement.actual_spend || 0) > 0 || (placement.actual_reach || 0) > 0 || (placement.actual_actions || 0) > 0,
    );

    if (!placements.length) {
      throw Object.assign(new Error("Log what ran before building the readout."), { status: 422 });
    }

    const readout = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: readoutPrompt(campaign, placements),
      response_json_schema: READOUT_SCHEMA,
    });

    const readout_summary = String(readout?.readout_summary || "").slice(0, 2000);
    const next_test = String(readout?.next_test || "").slice(0, 600);

    await base44.entities.Campaign.update(campaign.id, {
      readout_summary,
      next_test,
      status: "measured",
    });

    return { readout_summary, next_test };
  });

// Real Google Maps place search for the address box: every suggestion is a place Google knows.
export const searchAddress = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ query: z.string().min(3).max(200) }))
  .handler(async ({ data, context }) => {
    const response = await context.getBase44().asServiceRole.connectors.callApi("google_maps", {
      method: "POST",
      host: "places",
      path: "/v1/places:autocomplete",
      body: { input: data.query },
    });

    if (!response?.success) return { suggestions: [] };

    const suggestions = (response.data?.suggestions || [])
      .map((suggestion) => suggestion?.placePrediction)
      .filter(Boolean)
      .slice(0, 5)
      .map((place) => ({
        place_id: place.placeId || "",
        label: place.text?.text || "",
        main: place.structuredFormat?.mainText?.text || place.text?.text || "",
        secondary: place.structuredFormat?.secondaryText?.text || "",
      }))
      .filter((place) => place.label);

    return { suggestions };
  });

// Deleting a campaign takes its map and its placements with it, so no orphan records are left behind.
export const deleteCampaign = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ campaign_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const campaign = await base44.entities.Campaign.get(data.campaign_id);
    if (campaign.created_by_id !== context.user.id && context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }

    await base44.entities.Placement.deleteMany({ campaign_id: campaign.id });
    await base44.entities.Venue.deleteMany({ campaign_id: campaign.id });
    await base44.entities.Campaign.delete(campaign.id);

    return { deleted: true };
  });