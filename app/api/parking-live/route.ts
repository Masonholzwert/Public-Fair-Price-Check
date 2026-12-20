import { type NextRequest } from "next/server";
import { ALL_CITIES } from "@/lib/cities";
import { getLiveParking } from "@/lib/liveParking";

/** Live free spaces in the car parks of a town (used by the phone app). */
export async function GET(request: NextRequest) {
  const cityId = request.nextUrl.searchParams.get("city") ?? "";
  const city = ALL_CITIES.find((c) => c.id === cityId);
  if (!city) return Response.json({ error: "invalid_input" }, { status: 400 });
  try {
    const data = await getLiveParking(city);
    return Response.json(data, {
      headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("parking-live failed:", cityId, error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
