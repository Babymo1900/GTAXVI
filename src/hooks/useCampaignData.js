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

export function usePlan(campaignId) {
  return useQuery({
    queryKey: ["campaign-plan", campaignId],
    enabled: Boolean(campaignId),
    queryFn: async () => {
      const [venuePage, placementPage] = await Promise.all([
        base44.entities.Venue.filter({ campaign_id: campaignId }, { sort: "rank", limit: 50 }),
        base44.entities.Placement.filter({ campaign_id: campaignId }, { sort: "sort_order", limit: 50 }),
      ]);
      return { venues: items(venuePage), placements: items(placementPage) };
    },
  });
}

export function useIntents() {
  return useQuery({
    queryKey: ["intents"],
    queryFn: async () => {
      const page = await base44.entities.Intent.list("-created_date", 100);
      return items(page);
    },
  });
}

export function useCampaigns() {
  return useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      const page = await base44.entities.Campaign.list("-created_date", 50);
      return items(page);
    },
  });
}