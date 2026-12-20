import { distanceKm } from "@/lib/geo";
import type { Place, PlaceReview, PlaceSummary } from "./types";

/**
 * Google Places API (New). Only used when GOOGLE_PLACES_API_KEY is set.
 *
 * Cost control: field masks request only the fields the UI shows.
 * Terms: photos go through our own /api/places/photo proxy (key stays on
 * the server), place content is never stored (only IDs appear in URLs),
 * results carry Google attribution, and restaurant markers are not drawn
 * on the Leaflet map when this provider is active.
 */

const ATTRIBUTION = "Powered by Google";
const MAX_RESULTS = 20;

const LIST_FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.types",
  "places.priceLevel",
  "places.rating",
  "places.userRatingCount",
  "places.currentOpeningHours.openNow",
  "places.photos",
  "places.googleMapsUri",
].join(",");

const DETAIL_FIELD_MASK = [
  "id",
  "displayName",
  "formattedAddress",
  "location",
  "types",
  "priceLevel",
  "rating",
  "userRatingCount",
  "currentOpeningHours.openNow",
  "regularOpeningHours.weekdayDescriptions",
  "editorialSummary",
  "reviews",
  "photos",
  "googleMapsUri",
].join(",");

const PRICE_LEVELS: Record<string, 1 | 2 | 3 | 4> = {
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

type GooglePlace = {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  types?: string[];
  priceLevel?: string;
  rating?: number;
  userRatingCount?: number;
  currentOpeningHours?: { openNow?: boolean };
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  editorialSummary?: { text?: string };
  photos?: { name: string; authorAttributions?: { displayName?: string }[] }[];
  reviews?: {
    rating?: number;
    text?: { text?: string };
    relativePublishTimeDescription?: string;
    authorAttribution?: { displayName?: string };
  }[];
  googleMapsUri?: string;
};

function requireKey(): string {
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key) throw new Error("GOOGLE_PLACES_API_KEY is not set");
  return key;
}

function toPlace(p: GooglePlace): Place | null {
  if (!p.id || !p.displayName?.text || !p.location) return null;

  const reviews: PlaceReview[] = (p.reviews ?? [])
    .filter((r) => r.rating !== undefined && r.text?.text)
    .map((r) => ({
      author: r.authorAttribution?.displayName ?? "Google user",
      rating: r.rating as number,
      text: r.text?.text as string,
      relativeTime: r.relativePublishTimeDescription,
      source: "Google",
    }));

  return {
    id: `google-${p.id}`,
    name: p.displayName.text,
    address: p.formattedAddress ?? "",
    lat: p.location.latitude,
    lng: p.location.longitude,
    cuisine: (p.types ?? [])
      .filter((t) => t.endsWith("_restaurant"))
      .map((t) => t.replace(/_restaurant$/, "").replace(/_/g, " ")),
    priceLevel: p.priceLevel ? PRICE_LEVELS[p.priceLevel] : undefined,
    rating: p.rating,
    ratingCount: p.userRatingCount,
    openNow: p.currentOpeningHours?.openNow,
    openingHours: p.regularOpeningHours?.weekdayDescriptions,
    description: p.editorialSummary?.text,
    // The photo proxy keeps the API key server-side.
    photos: (p.photos ?? []).slice(0, 6).map((photo) => ({
      url: `/api/places/photo?name=${encodeURIComponent(photo.name)}`,
      attribution: photo.authorAttributions?.[0]?.displayName,
    })),
    reviews,
    source: "google",
    sourceUrl:
      p.googleMapsUri ?? `https://www.google.com/maps/place/?q=place_id:${p.id}`,
    attribution: ATTRIBUTION,
  };
}

export async function searchGoogle(
  lat: number,
  lng: number,
  radiusKm: number,
  lang: "de" | "en",
  category: "restaurant" | "gym" = "restaurant"
): Promise<{ places: PlaceSummary[]; attribution: string }> {
  const key = requireKey();

  const res = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": LIST_FIELD_MASK,
    },
    body: JSON.stringify({
    includedTypes: category === "gym" ? ["gym", "fitness_center"] : ["restaurant"],
      maxResultCount: MAX_RESULTS,
      languageCode: lang,
      locationRestriction: {
        circle: {
          center: { latitude: lat, longitude: lng },
          radius: radiusKm * 1000,
        },
      },
    }),
  });
  if (!res.ok) throw new Error(`Google nearby search failed (${res.status})`);
  const data = await res.json();

  const places = ((data.places ?? []) as GooglePlace[])
    .map(toPlace)
    .filter((p): p is Place => p !== null)
    .map((p) => ({
      ...p,
      distanceKm: distanceKm({ lat, lng }, { lat: p.lat, lng: p.lng }),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    // Lists show small pictures: ask for 400 px instead of 800 px (faster)
    .map((p) => ({
      ...p,
      photos: p.photos.map((ph) => ({ ...ph, url: `${ph.url}&w=400` })),
    }));

  return { places, attribution: ATTRIBUTION };
}

export async function getGooglePlace(
  id: string,
  lang: "de" | "en"
): Promise<Place | null> {
  const key = requireKey();
  const placeId = id.replace(/^google-/, "");
  // Place IDs are alphanumeric with - and _; reject anything else.
  if (!/^[\w-]+$/.test(placeId)) return null;

  const url = new URL(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`
  );
  url.searchParams.set("languageCode", lang);

  const res = await fetch(url, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": DETAIL_FIELD_MASK },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Google place details failed (${res.status})`);
  return toPlace((await res.json()) as GooglePlace);
}

/**
 * Only the name of a place (for the favorites strip). Uses a tiny field
 * mask, which Google bills in a much cheaper group than the full details.
 */
export async function getGooglePlaceName(
  id: string,
  lang: "de" | "en"
): Promise<string | null> {
  const key = requireKey();
  const placeId = id.replace(/^google-/, "");
  if (!/^[\w-]+$/.test(placeId)) return null;

  const url = new URL(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`
  );
  url.searchParams.set("languageCode", lang);

  const res = await fetch(url, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "id,displayName" },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Google place name failed (${res.status})`);
  const data = (await res.json()) as GooglePlace;
  return data.displayName?.text ?? null;
}

/** Streams one photo through the server so the key is never exposed. */
export async function fetchGooglePhoto(
  name: string,
  /** 400 for small list pictures (loads ~4x faster), 800 for details */
  width: 400 | 800 = 800
): Promise<Response | null> {
  const key = requireKey();
  if (!/^places\/[\w-]+\/photos\/[\w-]+$/.test(name)) return null;

  const res = await fetch(
    `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${width}&key=${key}`
  );
  if (!res.ok) return null;

  return new Response(res.body, {
    headers: {
      "Content-Type": res.headers.get("Content-Type") ?? "image/jpeg",
      // Serving the same bytes twice is fine; the content barely changes.
      "Cache-Control": "public, max-age=86400",
    },
  });
}

/** Premium details of one shop from the shopping page (OpenStreetMap shop → Google). */
export type ShopDetails = {
  rating?: number;
  ratingCount?: number;
  openNow?: boolean;
  openingHours?: string[];
  photo?: { url: string; attribution?: string };
  mapsUrl?: string;
  attribution: string;
};

const SHOP_FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.currentOpeningHours.openNow",
  "places.regularOpeningHours.weekdayDescriptions",
  "places.photos",
  "places.googleMapsUri",
].join(",");

/** How far Google's match may be from the mapped shop and still count as the same shop. */
const SHOP_MATCH_KM = 0.25;

/**
 * Finds a shop we know from OpenStreetMap (name + position) on Google and
 * returns its rating, opening hours and one photo. null = no match nearby.
 */
export async function findGoogleShop(
  name: string,
  lat: number,
  lng: number,
  lang: "de" | "en"
): Promise<ShopDetails | null> {
  const key = requireKey();
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": SHOP_FIELD_MASK,
    },
    body: JSON.stringify({
      textQuery: name,
      languageCode: lang,
      pageSize: 3,
      locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: 300 } },
    }),
  });
  if (!res.ok) throw new Error(`Google shop search failed (${res.status})`);
  const data = (await res.json()) as { places?: GooglePlace[] };
  const match = (data.places ?? [])
    .filter((p) => p.location)
    .map((p) => ({ p, km: distanceKm({ lat, lng }, { lat: p.location!.latitude, lng: p.location!.longitude }) }))
    .filter((x) => x.km <= SHOP_MATCH_KM)
    .sort((a, b) => a.km - b.km)[0]?.p;
  if (!match) return null;
  const photo = match.photos?.[0];
  return {
    rating: match.rating,
    ratingCount: match.userRatingCount,
    openNow: match.currentOpeningHours?.openNow,
    openingHours: match.regularOpeningHours?.weekdayDescriptions,
    photo: photo
      ? {
          url: `/api/places/photo?name=${encodeURIComponent(photo.name)}&w=400`,
          attribution: photo.authorAttributions?.[0]?.displayName,
        }
      : undefined,
    mapsUrl: match.googleMapsUri,
    attribution: ATTRIBUTION,
  };
}
