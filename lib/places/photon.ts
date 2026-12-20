import type { Place } from "./types";

/**
 * Photon (komoot, built from OpenStreetMap, no key; the address search uses
 * it too). Fallback for restaurant/gym search when Overpass is down.
 */

export const ATTRIBUTION = "© OpenStreetMap contributors (ODbL)";

const PHOTON_TYPES: Record<string, "node" | "way" | "relation"> = { N: "node", W: "way", R: "relation" };
export const PHOTON_TAGS = {
  restaurant: ["amenity:restaurant"],
  gym: ["leisure:fitness_centre", "leisure:sports_centre"],
};

export type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id?: number;
    osm_type?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    city?: string;
  };
};

export function photonToPlace(f: PhotonFeature): Place | null {
  const p = f.properties;
  const type = PHOTON_TYPES[p.osm_type ?? ""];
  const [lng, lat] = f.geometry?.coordinates ?? [];
  if (!type || !p.osm_id || !p.name || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const street = [p.street, p.housenumber].filter(Boolean).join(" ");
  const town = [p.postcode, p.city].filter(Boolean).join(" ");
  return {
    id: `osm-${type}-${p.osm_id}`,
    name: p.name,
    address: [street, town].filter(Boolean).join(", "),
    lat,
    lng,
    cuisine: [],
    photos: [],
    reviews: [],
    source: "osm",
    sourceUrl: `https://www.openstreetmap.org/${type}/${p.osm_id}`,
    attribution: ATTRIBUTION,
  };
}

