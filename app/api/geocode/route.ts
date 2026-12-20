import { type NextRequest } from "next/server";
import { cacheLife } from "next/cache";
import { searchAddresses, GERMANY, type BBox } from "@/lib/geocoding";
import { ALL_CITIES } from "@/lib/cities";

// Addresses hardly ever change: the same search is answered from a shared
// cache for a day (Photon is free but asks for fair use).
async function cachedSearch(
  q: string,
  lang: "de" | "en",
  bbox: BBox | undefined,
  near: { lat: number; lng: number } | undefined,
  limit: number
) {
  "use cache: remote";
  cacheLife("days");
  return searchAddresses(q, lang, bbox, { near, limit });
}

/**
 * Address suggestions.
 *   city  = selected city id
 *   scope = "town" (default): only the city's area (the page then keeps only
 *           addresses inside the town's real border, see lib/townBorder.ts)
 *           "anywhere": all of Germany, nearest to the city first
 *   limit = how many results (1–15, default 6)
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const q = params.get("q")?.trim() ?? "";
  const lang = params.get("lang") === "en" ? "en" : "de";
  const city = ALL_CITIES.find((c) => c.id === params.get("city"));
  const anywhere = params.get("scope") === "anywhere";
  const limit = Math.min(Math.max(Number(params.get("limit")) || 6, 1), 15);

  if (q.length < 3 || q.length > 200) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  const bbox = anywhere ? GERMANY : city?.bbox;
  const near = anywhere && city ? city.center : undefined;

  try {
    const results = await cachedSearch(q.replace(/\s+/g, " "), lang, bbox, near, limit);
    // Browser keeps it 1 hour too, so typing the same text again is instant
    return Response.json(
      { results },
      { headers: { "Cache-Control": "private, max-age=3600" } }
    );
  } catch (error) {
    console.error("geocode search failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
