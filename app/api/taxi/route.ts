import { estimateFare, taxiTariffFor } from "@/lib/data/taxi-tariff";
import { cacheLife } from "next/cache";
import { estimateRoute, routeOnline, type Coord } from "@/lib/geo";
import { searchAddresses, GERMANY, type BBox } from "@/lib/geocoding";
import { ALL_CITIES } from "@/lib/cities";

// Box a bit larger than the city (~20–30 km), so places like Munich Airport
// are found, but not stations in other cities.
function widen([west, south, east, north]: BBox, deg = 0.3): BBox {
  return [west - deg, south - deg, east + deg, north + deg];
}

// Best match for an address: first inside the selected city, then in the
// wider surroundings, then anywhere in Germany (the destination may be far
// away, e.g. a taxi to the airport or another city). Without a city:
// anywhere in Germany.
async function findAddress(query: string, bbox?: BBox, near?: Coord) {
  // Same address text = same answer: remembered for a day on all servers
  "use cache: remote";
  cacheLife("days");
  if (!bbox) {
    const anywhere = await searchAddresses(query, "de");
    return anywhere[0] ?? null;
  }
  const inCity = await searchAddresses(query, "de", bbox);
  if (inCity.length > 0) return inCity[0];
  const nearby = await searchAddresses(query, "de", widen(bbox));
  if (nearby.length > 0) return nearby[0];
  const anywhere = await searchAddresses(query, "de", GERMANY, { near });
  return anywhere[0] ?? null;
}

// Coordinates the page sent along (a picked suggestion): use them as they are.
function validCoord(c: unknown): Coord | null {
  if (!c || typeof c !== "object") return null;
  const { lat, lng } = c as { lat?: unknown; lng?: unknown };
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  const [west, south, east, north] = GERMANY;
  return lng >= west && lng <= east && lat >= south && lat <= north ? { lat, lng } : null;
}

// Same trip = same route: cache it for a day (coordinates rounded to ~10 m)
// so repeated checks don't use the routing API again.
// Only real routes are cached; if every routing service fails, the caller
// falls back to an estimate (not cached, so the next check tries again).
async function cachedRoute(from: Coord, to: Coord) {
  "use cache: remote";
  cacheLife("days");
  return routeOnline(from, to);
}

// "Hauptbahnhof  " and "Hauptbahnhof" are the same search (one cache entry)
const normalize = (text: string) => text.trim().replace(/\s+/g, " ");

const round = (c: Coord): Coord => ({
  lat: Math.round(c.lat * 10000) / 10000,
  lng: Math.round(c.lng * 10000) / 10000,
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const { from, to, cityId, fromCoord: fromPicked, toCoord: toPicked } = (body ?? {}) as {
    from?: string;
    to?: string;
    cityId?: string;
    fromCoord?: unknown;
    toCoord?: unknown;
  };
  if (
    typeof from !== "string" ||
    typeof to !== "string" ||
    !from.trim() ||
    !to.trim() ||
    from.length > 200 ||
    to.length > 200
  ) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  const city = ALL_CITIES.find((c) => c.id === cityId);

  // Look up each address (unless the page sent the picked suggestion's place)
  async function locate(text: string, picked: unknown, label: string) {
    const c = validCoord(picked);
    if (c) return { ...c, label: text.trim() || label };
    return findAddress(normalize(text), city?.bbox, city?.center);
  }

  let fromCoord, toCoord;
  try {
    [fromCoord, toCoord] = await Promise.all([
      locate(from, fromPicked, "from"),
      locate(to, toPicked, "to"),
    ]);
  } catch (error) {
    console.error("taxi check: address lookup failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
  if (!fromCoord) {
    return Response.json({ error: "from_not_found" }, { status: 404 });
  }
  if (!toCoord) {
    return Response.json({ error: "to_not_found" }, { status: 404 });
  }

  const a = round(fromCoord);
  const b = round(toCoord);
  let r: { distanceKm: number; durationMin: number };
  let estimated = false;
  try {
    r = await cachedRoute(a, b);
  } catch (error) {
    // No routing service answered: estimate from the straight line
    console.error("taxi check: routing failed, using an estimate:", error);
    r = estimateRoute(a, b);
    estimated = true;
  }

  const estimate = estimateFare(r.distanceKm, r.durationMin, cityId);
  return Response.json({
    from: fromCoord.label,
    to: toCoord.label,
    // Coordinates (rounded to ~10 m) for the "open in ride app" links
    fromCoord: a,
    toCoord: b,
    ...estimate,
    // True when the route is a straight-line estimate (routing was down)
    routeEstimated: estimated,
    // Set when this town has no own tariff and a nearby city's tariff is used
    nearby: taxiTariffFor(cityId).nearby ?? null,
  });
}
