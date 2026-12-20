import { connection, type NextRequest } from "next/server";
import { computeBestTime } from "@/lib/bestTime";
import { getUser, supabaseAdmin } from "@/lib/plan";
import { isPremiumUser } from "@/lib/premiumUser";

// "Best time to fuel" for one station, from the real prices our 15-minute
// timer recorded (Premium). GET ?station=<Tankerkönig id>&type=e5|e10|diesel
// with "Authorization: Bearer <login token>".
//
// Answers { bestTime: null, days } while there are fewer than 3 days of data
// (a station starts recording as soon as someone saves it or sets an alarm).
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TYPES = ["e5", "e10", "diesel"] as const;

export async function GET(request: NextRequest) {
  await connection();
  const station = (request.nextUrl.searchParams.get("station") ?? "").toLowerCase();
  const type = request.nextUrl.searchParams.get("type") as (typeof TYPES)[number];
  if (!UUID.test(station) || !TYPES.includes(type)) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  const db = supabaseAdmin();
  if (!db) return Response.json({ error: "not_configured" }, { status: 500 });

  const user = await getUser(request);
  if (!user) return Response.json({ error: "login_required" }, { status: 401 });
  if (!(await isPremiumUser(user.id))) return Response.json({ error: "premium_required" }, { status: 403 });

  const since = new Date(Date.now() - 14 * 86400_000).toISOString();
  const res = await fetch(
    `${db.url}/rest/v1/fuel_price_history?station_id=eq.${station}&at=gte.${since}&${type}=not.is.null&select=at,${type}&order=at.asc&limit=2000`,
    { headers: db.headers, cache: "no-store" }
  );
  if (!res.ok) {
    console.error("best-time read failed:", res.status);
    return Response.json({ error: "failed" }, { status: 502 });
  }
  const rows = (await res.json()) as Record<string, string | number>[];
  const points = rows.map((r) => ({ at: String(r.at), price: Number(r[type]) }));
  const bestTime = computeBestTime(points);
  const days = new Set(points.map((p) => p.at.slice(0, 10))).size;
  return Response.json({ bestTime, days }, { headers: { "Cache-Control": "private, max-age=600" } });
}
