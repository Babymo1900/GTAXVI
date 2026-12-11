// Turns the mapped venues into a real Google map with lettered pins, and keeps the
// coordinates on each venue so the map and the list always agree.
const MAX_PINS = 8;
const PIN_COLOR = "FF2E88";

async function geocode(base44, query) {
  const response = await base44.asServiceRole.connectors.callApi("google_maps", {
    method: "GET",
    host: "geocode",
    path: `/v4/geocode/address/${encodeURIComponent(query)}`,
  });
  if (!response?.success) return null;

  const first = response.data?.results?.[0];
  const lat = Number(first?.location?.latitude);
  const lng = Number(first?.location?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

// One geocode per venue: the cheapest real coordinate Google will give us.
export async function locateVenues(base44, campaign, venues) {
  const found = await Promise.all(
    venues.slice(0, MAX_PINS).map(async (venue) => {
      const query = [venue.name, venue.neighborhood, campaign.market].filter(Boolean).join(", ");
      const point = await geocode(base44, query);
      return point ? { ...point, venue } : null;
    }),
  );

  const pins = found.filter(Boolean);
  if (!pins.length) return [];

  await base44.entities.Venue.bulkUpdate(pins.map((pin) => ({ id: pin.venue.id, lat: pin.lat, lng: pin.lng })));

  return pins;
}

// One static map call for all pins, stored on the campaign so the screen never pays to redraw it.
export async function renderVenueMap(base44, pins) {
  if (!pins.length) return "";

  // The proxy takes one markers value, so every pin goes in a single group.
  const points = pins.map((pin) => `${pin.lat},${pin.lng}`).join("|");
  const markers = `color:0x${PIN_COLOR}|size:mid|${points}`;

  const response = await base44.asServiceRole.connectors.callApi("google_maps", {
    method: "GET",
    host: "maps",
    path: "/maps/api/staticmap",
    query: { size: "640x400", scale: "2", colorscheme: "dark", maptype: "roadmap", markers },
  });
  if (!response?.success || !response.dataBase64) return "";

  const bytes = Uint8Array.from(atob(response.dataBase64), (char) => char.charCodeAt(0));
  const file = new File([bytes], "campaign-map.png", { type: response.contentType || "image/png" });
  const uploaded = await base44.asServiceRole.integrations.Core.UploadPublicFile({ file });
  return uploaded?.file_url || "";
}