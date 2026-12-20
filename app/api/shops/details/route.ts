import { type NextRequest } from "next/server";
import { findGoogleShop } from "@/lib/places/google";
import { getPlan } from "@/lib/plan";

/**
 * Premium details for one shop on the shopping page: Google rating, opening
 * hours and a photo. Google is paid, so only Premium gets an answer; the
 * page shows a locked preview to everyone else (Premium is sold in the app).
 * GET /api/shops/details?name=…&lat=…&lng=…&lang=de
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const name = (params.get("name") ?? "").trim();
  const lat = Number(params.get("lat"));
  const lng = Number(params.get("lng"));
  const lang = params.get("lang") === "en" ? "en" : "de";

  if (
    !name ||
    name.length > 120 ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    // Germany only (every Preisotter town)
    lat < 47 ||
    lat > 55.2 ||
    lng < 5.8 ||
    lng > 15.1
  ) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  if ((await getPlan(request)) !== "premium") {
    return Response.json({ error: "premium_required" }, { status: 403 });
  }
  if (!process.env.GOOGLE_PLACES_API_KEY) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }

  try {
    const details = await findGoogleShop(name, lat, lng, lang);
    return Response.json(
      { details },
      // Per user (Premium check), so only the browser may keep it
      { headers: { "Cache-Control": "private, max-age=3600" } }
    );
  } catch (error) {
    console.error("shop details failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
