import { type NextRequest } from "next/server";
import { searchPlaces } from "@/lib/places";
import { getPlan } from "@/lib/plan";

// Room for the background city download after the answer was sent
export const maxDuration = 60;

const ALLOWED_RADII = [1, 2, 5];

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const radius = Number(params.get("radius") ?? 1);
  const lang = params.get("lang") === "en" ? "en" : "de";
  // Only these two values are allowed, anything else means restaurant
  const category = params.get("type") === "gym" ? "gym" : "restaurant";

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180 ||
    !ALLOWED_RADII.includes(radius)
  ) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  try {
    // Normal mode: free OpenStreetMap data. Premium: Google (paid) with photos.
    const plan = await getPlan(request);
    const result = await searchPlaces(
      lat,
      lng,
      radius,
      lang,
      category,
      plan === "premium" ? undefined : "osm"
    );
    return Response.json(result);
  } catch (error) {
    console.error("places search failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}