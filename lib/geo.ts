/**
 * All external geo providers live in this one module so they can be
 * swapped without touching the rest of the app (plan: risk mitigation
 * for API changes/limits).
 *
 * Geocoding: OpenRouteService when ORS_API_KEY is set, otherwise Photon
 * (OSM-based, no key). Routing: ORS when the key is set, otherwise the
 * public OSRM demo server (fine for development, not for production load).
 */

export type Coord = { lat: number; lng: number };

export type GeocodeResult = Coord & { label: string };

export type RouteResult = { distanceKm: number; durationMin: number };

/** Straight-line distance between two coordinates in km (haversine). */
export function distanceKm(a: Coord, b: Coord): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Frankfurt region bounding box, keeps geocoding results local.
const BBOX = { minLng: 8.35, minLat: 49.95, maxLng: 8.95, maxLat: 50.25 };

const ORS_KEY = process.env.ORS_API_KEY;

export async function geocode(query: string): Promise<GeocodeResult | null> {
  return ORS_KEY ? geocodeOrs(query, ORS_KEY) : geocodePhoton(query);
}

/**
 * Driving route. Tries each routing service in turn (any of them can be down
 * or refuse the server), and as a last resort estimates the road distance
 * from the straight line, so the taxi check always gives an answer.
 * Order: OpenRouteService (if ORS_API_KEY), OSRM demo, FOSSGIS OSRM.
 */
export async function route(from: Coord, to: Coord): Promise<RouteResult> {
  try {
    return await routeOnline(from, to);
  } catch {
    return estimateRoute(from, to);
  }
}

/** Like route(), but throws when no routing service answers (nothing estimated). */
export async function routeOnline(from: Coord, to: Coord): Promise<RouteResult> {
  const tries: Array<() => Promise<RouteResult>> = [];
  const key = ORS_KEY;
  if (key) tries.push(() => routeOrs(from, to, key));
  tries.push(() => routeOsrm(from, to, OSRM_DEMO));
  tries.push(() => routeOsrm(from, to, OSRM_FOSSGIS));
  for (const attempt of tries) {
    try {
      return await attempt();
    } catch (error) {
      console.warn("routing service failed, trying the next one:", error);
    }
  }
  throw new Error("no routing service answered");
}

const OSRM_DEMO = "https://router.project-osrm.org/route/v1/driving";
// FOSSGIS (OpenStreetMap Germany) runs the same OSRM software
const OSRM_FOSSGIS = "https://routing.openstreetmap.de/routed-car/route/v1/driving";

/**
 * Rough route when no routing service answers: roads are about 1.3 times
 * the straight line; ~25 km/h in town, faster on longer trips.
 */
export function estimateRoute(from: Coord, to: Coord): RouteResult & { estimated: true } {
  const km = distanceKm(from, to) * 1.3;
  const kmh = km < 5 ? 25 : km < 20 ? 40 : 60;
  return { distanceKm: km, durationMin: (km / kmh) * 60, estimated: true };
}

function withTimeout(ms = 8000): AbortSignal {
  return AbortSignal.timeout(ms);
}

async function geocodeOrs(
  query: string,
  key: string
): Promise<GeocodeResult | null> {
  const url = new URL("https://api.openrouteservice.org/geocode/search");
  url.searchParams.set("api_key", key);
  url.searchParams.set("text", query);
  url.searchParams.set("size", "1");
  url.searchParams.set("boundary.rect.min_lon", String(BBOX.minLng));
  url.searchParams.set("boundary.rect.min_lat", String(BBOX.minLat));
  url.searchParams.set("boundary.rect.max_lon", String(BBOX.maxLng));
  url.searchParams.set("boundary.rect.max_lat", String(BBOX.maxLat));

  const res = await fetch(url);
  if (!res.ok) throw new Error(`ORS geocoding failed (${res.status})`);
  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature) return null;
  const [lng, lat] = feature.geometry.coordinates;
  return { lat, lng, label: feature.properties.label ?? query };
}

async function geocodePhoton(query: string): Promise<GeocodeResult | null> {
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", query);
  url.searchParams.set("limit", "1");
  url.searchParams.set("lang", "de");
  url.searchParams.set(
    "bbox",
    `${BBOX.minLng},${BBOX.minLat},${BBOX.maxLng},${BBOX.maxLat}`
  );

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Photon geocoding failed (${res.status})`);
  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature) return null;
  const [lng, lat] = feature.geometry.coordinates;
  const p = feature.properties;
  const label = [p.name, p.street, p.city].filter(Boolean).join(", ");
  return { lat, lng, label: label || query };
}

async function routeOrs(
  from: Coord,
  to: Coord,
  key: string
): Promise<RouteResult> {
  const res = await fetch(
    "https://api.openrouteservice.org/v2/directions/driving-car",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: key },
      body: JSON.stringify({
        coordinates: [
          [from.lng, from.lat],
          [to.lng, to.lat],
        ],
      }),
      signal: withTimeout(),
    }
  );
  if (!res.ok) throw new Error(`ORS routing failed (${res.status})`);
  const data = await res.json();
  const summary = data.routes?.[0]?.summary;
  if (!summary) throw new Error("ORS returned no route");
  return {
    distanceKm: summary.distance / 1000,
    durationMin: summary.duration / 60,
  };
}

async function routeOsrm(from: Coord, to: Coord, base: string): Promise<RouteResult> {
  const res = await fetch(
    `${base}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`,
    { signal: withTimeout() }
  );
  if (!res.ok) throw new Error(`OSRM routing failed (${res.status})`);
  const data = await res.json();
  const r = data.routes?.[0];
  if (!r) throw new Error("OSRM returned no route");
  return { distanceKm: r.distance / 1000, durationMin: r.duration / 60 };
}
