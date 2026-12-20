import { type NextRequest } from "next/server";
import { getStationPrices, hasFuelApiKey } from "@/lib/fuel";

// Prices for up to 10 stations by id (Tankerkönig ids are UUIDs).
// Used by the price alerts. Tankerkönig is free, results are cached.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (ids.length === 0 || ids.length > 10 || !ids.every((id) => UUID.test(id))) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  if (!hasFuelApiKey()) {
    return Response.json({ error: "missing_api_key" }, { status: 503 });
  }
  try {
    const prices = await getStationPrices([...new Set(ids)].sort());
    return Response.json({ prices });
  } catch (error) {
    console.error("fuel prices failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
