import { featureOn } from "@/lib/features";
import { getStationsInRadius, hasFuelApiKey, type FuelStation } from "@/lib/fuel";
import { detourKm, MAX_DETOUR_KM, MAX_ROUTE_KM, searchCircles, type FuelType } from "@/lib/fuelRoute";
import { distanceKm } from "@/lib/geo";

// Tankerkönig covers all fuel stations in Germany.
const BOUNDS = { minLat: 47.27, maxLat: 55.06, minLng: 5.87, maxLng: 15.04 };
const inGermany = (lat: number, lng: number) =>
  lat >= BOUNDS.minLat && lat <= BOUNDS.maxLat && lng >= BOUNDS.minLng && lng <= BOUNDS.maxLng;

/**
 * Cheapest open stations along a trip (Mac app first, FEATURES.fuelExtras).
 * GET /api/fuel/route-search?fromLat=..&fromLng=..&toLat=..&toLng=..&fuel=e10
 * Max. 3 Tankerkönig requests, each cached a few minutes.
 */
export async function GET(request: Request) {
  if (!featureOn("fuelExtras", request)) {
    return Response.json({ error: "not_available" }, { status: 404 });
  }
  const q = new URL(request.url).searchParams;
  const from = { lat: Number(q.get("fromLat")), lng: Number(q.get("fromLng")) };
  const to = { lat: Number(q.get("toLat")), lng: Number(q.get("toLng")) };
  const fuel = (q.get("fuel") ?? "e10") as FuelType;

  if (
    ![from.lat, from.lng, to.lat, to.lng].every(Number.isFinite) ||
    !["e5", "e10", "diesel"].includes(fuel)
  ) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  if (!inGermany(from.lat, from.lng) || !inGermany(to.lat, to.lng)) {
    return Response.json({ error: "outside_area" }, { status: 422 });
  }
  if (distanceKm(from, to) > MAX_ROUTE_KM) {
    return Response.json({ error: "too_far" }, { status: 422 });
  }
  if (!hasFuelApiKey()) {
    return Response.json({ error: "missing_api_key" }, { status: 503 });
  }

  try {
    const lists = await Promise.all(
      searchCircles(from, to).map((c) => getStationsInRadius(c.center.lat, c.center.lng, c.radiusKm))
    );
    // Same station in two circles: keep it once
    const byId = new Map<string, FuelStation>();
    for (const s of lists.flat()) byId.set(s.id, s);

    const stations = [...byId.values()]
      .filter((s) => s.isOpen && s[fuel] !== null)
      .map((s) => ({ ...s, detourKm: Math.round(detourKm(from, to, s) * 10) / 10 }))
      .filter((s) => s.detourKm <= MAX_DETOUR_KM)
      .sort((a, b) => (a[fuel] as number) - (b[fuel] as number) || a.detourKm - b.detourKm)
      .slice(0, 5);

    return Response.json({ stations, fuel });
  } catch (error) {
    console.error("fuel route search failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
