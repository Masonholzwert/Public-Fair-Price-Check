import { getDemoPlace, searchDemo } from "./demo";
import { getOsmPlace, searchOsm } from "./osm";
import { getGooglePlace, getGooglePlaceName, searchGoogle } from "./google";
import type { Place, PlacesSearchResponse } from "./types";

type Lang = "de" | "en";

/**
 * Provider chosen by PLACES_PROVIDER (demo | osm | google), default demo.
 * "google" without GOOGLE_PLACES_API_KEY falls back to demo so the app
 * keeps working with no keys configured.
 */
export function activeProvider(): Place["source"] {
  const configured = process.env.PLACES_PROVIDER;
  if (configured === "osm") return "osm";
  if (configured === "google" && process.env.GOOGLE_PLACES_API_KEY) {
    return "google";
  }
  return "demo";
}

export type PlaceCategory = "restaurant" | "gym";

export async function searchPlaces(
  lat: number,
  lng: number,
  radiusKm: number,
  lang: Lang,
  category: PlaceCategory = "restaurant",
  /** "normal" mode passes "osm" here so no paid Google call is made. */
  providerOverride?: Place["source"]
): Promise<PlacesSearchResponse> {
  const provider = providerOverride ?? activeProvider();

  // Gyms: Google or OpenStreetMap (the demo data only contains restaurants)
  if (category === "gym" && provider === "demo") {
    return { places: [], attribution: "", source: provider };
  }

  const result =
    provider === "osm"
      ? await searchOsm(lat, lng, radiusKm, category)
      : provider === "google"
        ? await searchGoogle(lat, lng, radiusKm, lang, category)
        : searchDemo(lat, lng, radiusKm, lang);

  return { ...result, source: provider };

}

/** The id prefix (demo-/osm-/google-) decides which provider resolves it. */
export async function getPlace(id: string, lang: Lang): Promise<Place | null> {
  if (id.startsWith("demo-")) return getDemoPlace(id, lang);
  if (id.startsWith("osm-")) return getOsmPlace(id);
  if (id.startsWith("google-") && process.env.GOOGLE_PLACES_API_KEY) {
    return getGooglePlace(id, lang);
  }
  return null;
}

/** Only the name of a place: cheap for Google, same as getPlace otherwise. */
export async function getPlaceName(id: string, lang: Lang): Promise<string | null> {
  if (id.startsWith("google-")) {
    return process.env.GOOGLE_PLACES_API_KEY ? getGooglePlaceName(id, lang) : null;
  }
  return (await getPlace(id, lang))?.name ?? null;
}
