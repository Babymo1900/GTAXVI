import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

const items = (page) => (Array.isArray(page) ? page : page?.items ?? []);

export function useCampaign(campaignId) {
  return useQuery({
    queryKey: ["campaign", campaignId],
    queryFn: () => base44.entities.Campaign.get(campaignId),
    enabled: Boolean(campaignId),
  });
}

export function useCampaignPlan(campaignId) {
  return useQuery({
    queryKey: ["campaign-plan", campaignId],
    enabled: Boolean(campaignId),
    queryFn: async () => {
      const [personaPage, placesPage, channelsPage, bidsPage] = await Promise.all([
        base44.entities.Persona.filter({ campaign_id: campaignId }, { limit: 1 }),
        base44.entities.Place.filter({ campaign_id: campaignId }, { sort: "rank", limit: 50 }),
        base44.entities.Channel.filter({ campaign_id: campaignId }, { sort: "sort_order", limit: 20 }),
        base44.entities.Bid.filter({ campaign_id: campaignId }, { sort: "sort_order", limit: 100 }),
      ]);
      return {
        persona: items(personaPage)[0] || null,
        places: items(placesPage),
        channels: items(channelsPage),
        bids: items(bidsPage),
      };
    },
  });
}