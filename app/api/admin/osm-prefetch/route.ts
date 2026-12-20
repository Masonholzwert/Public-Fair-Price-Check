import { requireAdmin } from "@/lib/admin";
import { loadCity } from "@/lib/places/osm";

// Admin only: download one city's OpenStreetMap restaurants or gyms and
// store them, so Normal-mode searches there are instant.
export const maxDuration = 60;

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  const { cityId, category } = ((await request.json().catch(() => null)) ?? {}) as {
    cityId?: unknown;
    category?: unknown;
  };
  if (typeof cityId !== "string" || (category !== "restaurant" && category !== "gym")) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  try {
    const count = await loadCity(cityId, category);
    return Response.json({ ok: true, count });
  } catch (error) {
    console.error("osm prefetch failed:", cityId, category, error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
