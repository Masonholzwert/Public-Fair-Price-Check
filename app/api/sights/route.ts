import { type NextRequest } from "next/server";
import { getSights } from "@/lib/places/osm";
import { ALL_CITIES } from "@/lib/cities";

export const maxDuration = 60;

/** Sights of a town from OpenStreetMap, for towns without a hand-made list. */
export async function GET(request: NextRequest) {
  const cityId = request.nextUrl.searchParams.get("city") ?? "";
  if (!ALL_CITIES.some((c) => c.id === cityId)) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  try {
    const data = await getSights(cityId);
    return Response.json(data, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" },
    });
  } catch (error) {
    console.error("sights failed:", cityId, error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
