export type PlaceReview = {
  author: string;
  rating: number; // 1–5
  text: string;
  relativeTime?: string;
  source: string; // e.g. "Google"
};

export type Place = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  cuisine: string[];
  priceLevel?: 1 | 2 | 3 | 4;
  rating?: number;
  ratingCount?: number;
  openNow?: boolean;
  openingHours?: string[];
  description?: string;
  photos: { url: string; attribution?: string }[];
  reviews: PlaceReview[];
  source: "demo" | "osm" | "google";
  sourceUrl?: string;
  attribution?: string;
};

/** List entry returned by /api/places/search. */
export type PlaceSummary = Place & { distanceKm: number };

export type PlacesSearchResponse = {
  places: PlaceSummary[];
  source: Place["source"];
  /** Attribution line the UI must show next to the results. */
  attribution: string;
};

/** A bus stop or station of one town (route search). */
export type TownStop = {
  /** Timetable-style name, e.g. "Niddatal-Assenheim Friedhof" */
  name: string;
  /** Part of town (Ortsteil), e.g. "Assenheim" */
  part?: string;
  kind: "train" | "tram" | "bus";
  lat: number;
  lng: number;
};
