// Route search with public transport (server only: uses the Google key).
// Google Routes API, travelMode TRANSIT: connections, lines, times and,
// where Google knows it, the fare for the whole trip.

import type { Coord } from "./geo";

export type RouteLeg = {
  mode: "walk" | "transit";
  /** e.g. "RB 34", "Bus 31", "S6" */
  line?: string;
  vehicle?: string;
  /** Line color from the timetable ("#rrggbb"), if the operator sets one. */
  color?: string;
  textColor?: string;
  headsign?: string;
  agency?: string;
  fromStop?: string;
  toStop?: string;
  /** ISO times */
  dep?: string;
  arr?: string;
  minutes: number;
};

export type TransitRoute = {
  dep?: string;
  arr?: string;
  minutes: number;
  transfers: number;
  /** Fare in EUR if Google knows it for every part of the trip. */
  fare?: number;
  fareText?: string;
  legs: RouteLeg[];
};

export function routesApiKey(): string | undefined {
  return process.env.GOOGLE_ROUTES_API_KEY || process.env.GOOGLE_PLACES_API_KEY || undefined;
}

const FIELDS = [
  "routes.duration",
  "routes.legs.steps.travelMode",
  "routes.legs.steps.staticDuration",
  "routes.legs.steps.transitDetails",
  "routes.travelAdvisory.transitFare",
  "routes.localizedValues.transitFare",
].join(",");

/** Only plain "#rgb"/"#rrggbb" colors get into our page styles. */
function hexColor(c?: string): string | undefined {
  return c && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c) ? c.toLowerCase() : undefined;
}

const seconds = (d?: string) => (d ? Number.parseInt(d, 10) || 0 : 0);

type GStep = {
  travelMode?: string;
  staticDuration?: string;
  transitDetails?: {
    headsign?: string;
    stopDetails?: {
      departureStop?: { name?: string };
      arrivalStop?: { name?: string };
      departureTime?: string;
      arrivalTime?: string;
    };
    transitLine?: {
      name?: string;
      nameShort?: string;
      vehicle?: { type?: string };
      color?: string;
      textColor?: string;
      agencies?: { name?: string }[];
    };
  };
};
type GRoute = {
  duration?: string;
  legs?: { steps?: GStep[] }[];
  travelAdvisory?: { transitFare?: { currencyCode?: string; units?: string; nanos?: number } };
  localizedValues?: { transitFare?: { text?: string } };
};

/** Turn Google's answer into our small format (exported for tests). */
export function parseRoutes(json: { routes?: GRoute[] }): TransitRoute[] {
  return (json.routes ?? []).map((r) => {
    const legs: RouteLeg[] = [];
    for (const s of r.legs?.flatMap((l) => l.steps ?? []) ?? []) {
      const min = Math.round(seconds(s.staticDuration) / 60);
      const td = s.transitDetails;
      if (s.travelMode === "TRANSIT" && td) {
        const line = td.transitLine;
        legs.push({
          mode: "transit",
          line: line?.nameShort || line?.name,
          vehicle: line?.vehicle?.type,
          color: hexColor(line?.color),
          textColor: hexColor(line?.textColor),
          headsign: td.headsign,
          agency: line?.agencies?.[0]?.name,
          fromStop: td.stopDetails?.departureStop?.name,
          toStop: td.stopDetails?.arrivalStop?.name,
          dep: td.stopDetails?.departureTime,
          arr: td.stopDetails?.arrivalTime,
          minutes: min,
        });
      } else {
        // Join walking steps that follow each other
        const last = legs[legs.length - 1];
        if (last?.mode === "walk") last.minutes += min;
        else legs.push({ mode: "walk", minutes: min });
      }
    }
    const rides = legs.filter((l) => l.mode === "transit");
    const f = r.travelAdvisory?.transitFare;
    const fare =
      f && f.currencyCode === "EUR"
        ? Number(f.units ?? 0) + (f.nanos ?? 0) / 1e9
        : undefined;
    return {
      dep: rides[0]?.dep,
      arr: rides[rides.length - 1]?.arr,
      minutes: Math.round(seconds(r.duration) / 60),
      transfers: Math.max(0, rides.length - 1),
      fare: fare !== undefined && fare > 0 ? Math.round(fare * 100) / 100 : undefined,
      fareText: r.localizedValues?.transitFare?.text,
      legs: legs.filter((l) => l.mode === "transit" || l.minutes > 0),
    };
  });
}

export async function searchTransitRoutes(
  from: Coord,
  to: Coord,
  lang: "de" | "en",
  departure?: Date
): Promise<TransitRoute[]> {
  const key = routesApiKey();
  if (!key) throw new Error("no Google key");
  const res = await fetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": FIELDS,
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: from.lat, longitude: from.lng } } },
      destination: { location: { latLng: { latitude: to.lat, longitude: to.lng } } },
      travelMode: "TRANSIT",
      computeAlternativeRoutes: true,
      languageCode: lang,
      regionCode: "DE",
      ...(departure ? { departureTime: departure.toISOString() } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Routes API ${res.status}: ${text.slice(0, 300)}`);
  }
  return parseRoutes(await res.json()).slice(0, 4);
}
