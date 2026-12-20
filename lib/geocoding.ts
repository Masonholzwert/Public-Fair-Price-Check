/**
 * Address-search (autocomplete) provider for the search pages. Separate
 * from lib/geo.ts, which resolves a single best match for the taxi check.
 *
 * Default: Photon (komoot, OSM-based, no key). With ORS_API_KEY set:
 * OpenRouteService geocoding. Results are limited to an area (bbox):
 * the selected city, or all of Germany if no city is given.
 */

export type AddressResult = {
  lat: number;
  lng: number;
  label: string;
};

/** Search area: [west, south, east, north] (longitude/latitude). */
export type BBox = [number, number, number, number];

// Germany, used when no city is given.
export const GERMANY: BBox = [5.87, 47.27, 15.04, 55.06];

const RESULT_LIMIT = 6;
const MAX_LIMIT = 15;

function isInside(r: AddressResult, [west, south, east, north]: BBox) {
  return r.lng >= west && r.lng <= east && r.lat >= south && r.lat <= north;
}

export type SearchOptions = {
  /** Prefer results near this point (e.g. the selected city's centre). */
  near?: { lat: number; lng: number };
  /** How many results to ask for (default 6, at most 15). */
  limit?: number;
};

export async function searchAddresses(
  query: string,
  lang: "de" | "en",
  bbox: BBox = GERMANY,
  options: SearchOptions = {}
): Promise<AddressResult[]> {
  const limit = Math.min(Math.max(Math.round(options.limit ?? RESULT_LIMIT), 1), MAX_LIMIT);
  // ORS switched off its address search (it answers 410 Gone), so we use Photon.
  // To try ORS again later, set ORS_GEOCODING=on in .env.local and Vercel.
  const key = process.env.ORS_GEOCODING === "on" ? process.env.ORS_API_KEY : undefined;
  const results = key
    ? await searchOrs(query, key, bbox, limit)
    : await searchPhoton(query, lang, bbox, limit, options.near);
  // Safety net: drop anything outside the area, even if the provider sent it.
  return dedupe(results.filter((r) => isInside(r, bbox)));
}

/**
 * OpenStreetMap often splits one street into several pieces; Photon then
 * returns the same "Tepler Straße, 61194 Ilbenstadt" more than once. Keep the
 * first of each label.
 */
export function dedupe(results: AddressResult[]): AddressResult[] {
  const seen = new Set<string>();
  return results.filter((r) => {
    const key = r.label.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function searchPhoton(
  query: string,
  lang: "de" | "en",
  [west, south, east, north]: BBox,
  limit: number,
  near?: { lat: number; lng: number }
): Promise<AddressResult[]> {
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("lang", lang);
  url.searchParams.set("bbox", `${west},${south},${east},${north}`);
  if (near) {
    url.searchParams.set("lat", String(near.lat));
    url.searchParams.set("lon", String(near.lng));
  }

  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Photon search failed (${res.status})`);
  const data = await res.json();

  type PhotonFeature = {
    geometry: { coordinates: [number, number] };
    properties: {
      name?: string;
      street?: string;
      housenumber?: string;
      postcode?: string;
      city?: string;
      countrycode?: string;
    };
  };

  return ((data.features ?? []) as PhotonFeature[])
    .filter((f) => (f.properties.countrycode ?? "DE").toUpperCase() === "DE")
    .map((f) => {
      const [lng, lat] = f.geometry.coordinates;
      const p = f.properties;
      const street = [p.street ?? p.name, p.housenumber]
        .filter(Boolean)
        .join(" ");
      const city = [p.postcode, p.city].filter(Boolean).join(" ");
      const label = [street, city].filter(Boolean).join(", ");
      return { lat, lng, label: label || query };
    });
}

async function searchOrs(
  query: string,
  key: string,
  [west, south, east, north]: BBox,
  limit: number
): Promise<AddressResult[]> {
  const url = new URL("https://api.openrouteservice.org/geocode/autocomplete");
  url.searchParams.set("api_key", key);
  url.searchParams.set("text", query);
  url.searchParams.set("size", String(limit));
  url.searchParams.set("boundary.country", "DE");
  url.searchParams.set("boundary.rect.min_lon", String(west));
  url.searchParams.set("boundary.rect.min_lat", String(south));
  url.searchParams.set("boundary.rect.max_lon", String(east));
  url.searchParams.set("boundary.rect.max_lat", String(north));

  const res = await fetch(url);
  if (!res.ok) throw new Error(`ORS search failed (${res.status})`);
  const data = await res.json();

  type OrsFeature = {
    geometry: { coordinates: [number, number] };
    properties: { label?: string };
  };

  return ((data.features ?? []) as OrsFeature[]).map((f) => {
    const [lng, lat] = f.geometry.coordinates;
    return { lat, lng, label: f.properties.label ?? query };
  });
}
