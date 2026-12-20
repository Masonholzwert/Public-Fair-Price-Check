import { type NextRequest } from "next/server";
import { getNearbyStations, hasFuelApiKey } from "@/lib/fuel";

// Tankerkönig covers all fuel stations in Germany.
const BOUNDS = { minLat: 47.27, maxLat: 55.06, minLng: 5.87, maxLng: 15.04 };

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get("lat"));
  const lng = Number(request.nextUrl.searchParams.get("lng"));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  if (
    lat < BOUNDS.minLat ||
    lat > BOUNDS.maxLat ||
    lng < BOUNDS.minLng ||
    lng > BOUNDS.maxLng
  ) {
    return Response.json({ error: "outside_area" }, { status: 422 });
  }

  if (!hasFuelApiKey()) {
    return Response.json({ error: "missing_api_key" }, { status: 503 });
  }

  try {
    const stations = await getNearbyStations(lat, lng);
    return Response.json({ stations });
  } catch (error) {
    console.error("fuel check failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
