import { featureOn } from "@/lib/features";
import { ALL_CITIES } from "@/lib/cities";
import { routesApiKey, searchTransitRoutes } from "@/lib/transitRoutes";
import { GERMANY } from "@/lib/geocoding";
import type { Coord } from "@/lib/geo";

/** "frankfurt" (a city id) or "50.1072,8.6638" (an exact station). */
function placeOf(raw: string | null): { key: string; at: Coord } | null {
  if (!raw) return null;
  const city = ALL_CITIES.find((c) => c.id === raw);
  if (city) return { key: city.id, at: city.center };
  const m = /^(-?\d{1,2}\.\d{1,7}),(-?\d{1,3}\.\d{1,7})$/.exec(raw);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  const [west, south, east, north] = GERMANY;
  if (lng < west || lng > east || lat < south || lat > north) return null;
  return { key: `${lat},${lng}`, at: { lat, lng } };
}

// Small per-server-instance limit, so nobody can run up the Google bill.
const LIMIT_PER_HOUR = 40;
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT_PER_HOUR;
}

/**
 * Bus & train connections between two cities (Mac app first, FEATURES.routeSearch).
 * GET /api/transit-route?from=niddatal&to=frankfurt&lang=de[&time=ISO]
 * from/to can also be an exact station: from=50.1072,8.6638
 */
export async function GET(request: Request) {
  // Phone app gets it too (Mason: "everything on the phone"); it sends this header.
  const phoneApp = request.headers.get("x-fair-price-client") === "app";
  if (!featureOn("routeSearch", request) && !phoneApp) {
    return Response.json({ error: "not_available" }, { status: 404 });
  }
  const q = new URL(request.url).searchParams;
  const from = placeOf(q.get("from"));
  const to = placeOf(q.get("to"));
  const lang = q.get("lang") === "en" ? "en" : "de";
  const timeRaw = q.get("time");
  const time = timeRaw ? new Date(timeRaw) : undefined;

  if (!from || !to || from.key === to.key || (time && Number.isNaN(time.getTime()))) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  if (!routesApiKey()) {
    return Response.json({ error: "missing_api_key" }, { status: 503 });
  }
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (limited(ip)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  try {
    const routes = await searchTransitRoutes(from.at, to.at, lang, time);
    // Google content may not be stored, so no shared cache; browser only.
    return Response.json(
      { routes, source: "Google" },
      { headers: { "Cache-Control": "private, max-age=120" } }
    );
  } catch (error) {
    console.error("transit route search failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
