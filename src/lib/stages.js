export const STAGES = [
  { key: "intent", label: "Intent", to: "/library" },
  { key: "brief", label: "Brief", to: "/campaigns/$campaignId/brief" },
  { key: "map", label: "Map", to: "/campaigns/$campaignId/map" },
  { key: "placements", label: "Out of home", to: "/campaigns/$campaignId/placements" },
  { key: "buy", label: "Buy", to: "/campaigns/$campaignId/buy" },
  { key: "measure", label: "Measure", to: "/campaigns/$campaignId/measure" },
];

export const stageIndex = (key) => Math.max(STAGES.findIndex((stage) => stage.key === key), 0);

export const nextStage = (key) => STAGES[stageIndex(key) + 1] || null;

export const prevStage = (key) => STAGES[stageIndex(key) - 1] || null;

export function stageDone(campaign, venueCount = 0, placementCount = 0) {
  return [
    Boolean(campaign.intent_id || campaign.intent_title),
    Boolean(campaign.brief_statement),
    venueCount > 0,
    placementCount > 0,
    ["buying", "measured"].includes(campaign.status),
    campaign.status === "measured",
  ];
}

// Where to drop someone who opens the campaign: the stage that still needs work.
export function resumeStage(campaign, venueCount = 0, placementCount = 0) {
  if (campaign.status === "measured") return "measure";
  if (campaign.status === "buying") return "buy";
  if (placementCount > 0) return "placements";
  return "map";
}