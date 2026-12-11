import Panel from "@/components/Panel";
import { Image } from "@/components/ui/image";
import { ROLE_LABEL } from "@/lib/labels";

const isPinned = (venue) => Number.isFinite(venue.lat) && Number.isFinite(venue.lng);

export default function VenueMap({ campaign, venues }) {
  const pinned = venues.filter(isPinned);

  return (
    <Panel
      title="Where the pins go"
      meta="A real Google map of the mapped venues, with a pin on each one we could place. Verify inventory before anything is bought."
      bodyClassName="p-0"
    >
      {campaign.map_image_url ? (
        <Image src={campaign.map_image_url} alt={`Map of the venues for ${campaign.name}`} className="h-auto w-full border-b border-border/70" />
      ) : (
        <div className="border-b border-border/70 px-5 py-10 text-center text-[13px] text-muted-foreground">
          {pinned.length ? "The map image could not be drawn." : "Build the map to place the pins on a real map."}
        </div>
      )}

      {pinned.length ? (
        <ul className="divide-y divide-border/70">
          {pinned.map((venue) => (
            <li key={venue.id} className="flex items-center gap-3 px-5 py-2.5">
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${venue.inventory_verified ? "bg-primary" : "bg-muted-foreground/50"}`}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">{venue.name}</span>
              <span className="hidden shrink-0 text-[11px] text-muted-foreground sm:block">{venue.neighborhood || venue.city}</span>
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {ROLE_LABEL[venue.role] || "Awareness"}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </Panel>
  );
}