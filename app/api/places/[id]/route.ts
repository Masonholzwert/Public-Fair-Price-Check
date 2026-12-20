import { type NextRequest } from "next/server";
import { getPlace, getPlaceName } from "@/lib/places";
import { getPlan } from "@/lib/plan";

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/places/[id]">
) {
  const { id } = await ctx.params;
  const lang = request.nextUrl.searchParams.get("lang") === "en" ? "en" : "de";

  if (!id || id.length > 300) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  // Google details are paid: only for Premium (normal mode only gets osm- ids)
  if (id.startsWith("google-") && (await getPlan(request)) !== "premium") {
    return Response.json({ error: "premium_required" }, { status: 403 });
  }

  try {
    // ?fields=name: only the name (favorites strip), much cheaper for Google
    if (request.nextUrl.searchParams.get("fields") === "name") {
      const name = await getPlaceName(id, lang);
      if (!name) return Response.json({ error: "not_found" }, { status: 404 });
      return Response.json({ place: { id, name } });
    }

    const place = await getPlace(id, lang);
    if (!place) {
      return Response.json({ error: "not_found" }, { status: 404 });
    }
    return Response.json({ place });
  } catch (error) {
    console.error("place details failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
