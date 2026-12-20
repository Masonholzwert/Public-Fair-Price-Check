import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { getNearbyStations, getStationPrices, hasFuelApiKey, type StationPrices } from "@/lib/fuel";
import { supabaseAdmin } from "@/lib/plan";
import { premiumUserIds } from "@/lib/premiumUser";

// The 15-minute timer (Premium alarms + "best time to fuel").
// Called by Supabase pg_cron (supabase/premium-alarms.sql) with
// "Authorization: Bearer <CRON_SECRET>". Nobody else can run it.
//
// Every run:
//   1) collect the watched stations: all fuel alerts + all saved stations
//   2) ask Tankerkönig for their prices (10 stations per request)
//   3) store the prices (fuel_price_history, kept 30 days)
//   4) alerts whose price is reached → push to the user's phones (Premium only)
//
// Two kinds of alerts:
//   - station alert: station_id is a Tankerkönig station id
//   - area alert ("anywhere near me"): station_id = "area:<lat>,<lng>" (2 decimals,
//     about 1 km). We look at the stations within 5 km and take the cheapest open one.

export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_STATIONS = 400; // = 40 Tankerkönig requests per run at most
/** After a push, wait this long before the same alert may push again … */
const QUIET_HOURS = 12;
/** … unless the price dropped this much more (in euros) */
const NEW_DROP = 0.03;
/** At most this many different areas per run (one Tankerkönig request each, cached) */
const MAX_AREAS = 60;
const AREA = /^area:(-?\d{1,2}\.\d{1,2}),(-?\d{1,3}\.\d{1,2})$/;

type Alert = {
  id: string;
  user_id: string;
  station_id: string;
  station_label: string | null;
  fuel_type: "e5" | "e10" | "diesel";
  target_price: number;
  last_notified_at: string | null;
  notified_price: number | null;
};

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const got = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function POST(request: Request) {
  await connection();
  if (!authorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const db = supabaseAdmin();
  if (!db || !hasFuelApiKey()) return Response.json({ error: "not_configured" }, { status: 500 });

  const get = async <T,>(path: string): Promise<T> => {
    const res = await fetch(`${db.url}/rest/v1/${path}`, { headers: db.headers, cache: "no-store" });
    if (!res.ok) throw new Error(`${path.split("?")[0]} read failed (${res.status})`);
    return (await res.json()) as T;
  };

  try {
    // 1) Watched stations
    const [alerts, favs] = await Promise.all([
      get<Alert[]>(
        "fuel_alerts?select=id,user_id,station_id,station_label,fuel_type,target_price,last_notified_at,notified_price&limit=5000"
      ),
      get<{ ref_id: string }[]>("favorites?kind=eq.fuel_station&select=ref_id&limit=5000"),
    ]);
    const ids = [
      ...new Set([...alerts.map((a) => a.station_id), ...favs.map((f) => f.ref_id)].map((s) => s.toLowerCase())),
    ]
      .filter((id) => UUID.test(id))
      .sort()
      .slice(0, MAX_STATIONS);

    // 2) Prices, 10 per request, 4 requests at a time
    const prices: StationPrices = {};
    const chunks: string[][] = [];
    for (let i = 0; i < ids.length; i += 10) chunks.push(ids.slice(i, i + 10));
    for (let i = 0; i < chunks.length; i += 4) {
      const results = await Promise.allSettled(chunks.slice(i, i + 4).map((c) => getStationPrices(c)));
      for (const r of results) {
        if (r.status === "fulfilled") Object.assign(prices, r.value);
        else console.error("fuel-check prices failed:", r.reason);
      }
    }

    // 3) History (only open stations with a price)
    const at = new Date();
    at.setSeconds(0, 0);
    const rows = Object.entries(prices)
      .filter(([, p]) => p.open && (p.e5 || p.e10 || p.diesel))
      .map(([station_id, p]) => ({ station_id, at: at.toISOString(), e5: p.e5, e10: p.e10, diesel: p.diesel }));
    if (rows.length > 0) {
      const res = await fetch(`${db.url}/rest/v1/fuel_price_history`, {
        method: "POST",
        headers: { ...db.headers, Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify(rows),
      });
      if (!res.ok) console.error("history insert failed:", res.status, await res.text());
    }
    // Keep 30 days (cheap thanks to the primary key index)
    if (at.getUTCMinutes() < 15 && at.getUTCHours() === 3) {
      const cutoff = new Date(Date.now() - 30 * 86400_000).toISOString();
      await fetch(`${db.url}/rest/v1/fuel_price_history?at=lt.${cutoff}`, {
        method: "DELETE",
        headers: { ...db.headers, Prefer: "return=minimal" },
      });
    }

    // 4) Alerts
    const areas = await areaPrices(alerts);
    const now = Date.now();
    const hits: { alert: Alert; price: number; where?: string }[] = [];
    const seen: { id: string; price: number }[] = [];
    for (const a of alerts) {
      let price: number | null = null;
      let where: string | undefined;
      if (a.station_id.startsWith("area:")) {
        const best = areas.get(a.station_id)?.[a.fuel_type];
        if (best) ({ price, name: where } = best);
      } else {
        const p = prices[a.station_id.toLowerCase()];
        price = p?.open ? p[a.fuel_type] : null;
      }
      if (!price) continue;
      seen.push({ id: a.id, price });
      if (price > Number(a.target_price)) continue;
      const last = a.last_notified_at ? new Date(a.last_notified_at).getTime() : 0;
      const quiet = now - last < QUIET_HOURS * 3600_000;
      const droppedMore = a.notified_price !== null && price <= Number(a.notified_price) - NEW_DROP;
      if (!quiet || droppedMore) hits.push({ alert: a, price, where });
    }

    // Latest price for every alert (the app shows it)
    await Promise.allSettled(
      seen.map((s) =>
        fetch(`${db.url}/rest/v1/fuel_alerts?id=eq.${s.id}`, {
          method: "PATCH",
          headers: { ...db.headers, Prefer: "return=minimal" },
          body: JSON.stringify({ last_price: s.price, last_checked_at: new Date().toISOString() }),
        })
      )
    );

    let pushed = 0;
    if (hits.length > 0) {
      const premium = await premiumUserIds(hits.map((h) => h.alert.user_id));
      const ready = hits.filter((h) => premium.has(h.alert.user_id));
      const users = [...new Set(ready.map((h) => h.alert.user_id))];
      const tokens = users.length
        ? await get<{ token: string; user_id: string; lang: string }[]>(
            `push_tokens?user_id=in.(${users.join(",")})&select=token,user_id,lang`
          )
        : [];
      const messages = ready.flatMap(({ alert, price, where }) =>
        tokens
          .filter((t) => t.user_id === alert.user_id)
          .map((t) => pushMessage(t.token, t.lang === "en" ? "en" : "de", alert, price, where))
      );
      pushed = await sendPushes(messages, db);
      // Mark as notified (also when the user has no phone yet: the app shows it)
      await Promise.allSettled(
        ready.map(({ alert, price }) =>
          fetch(`${db.url}/rest/v1/fuel_alerts?id=eq.${alert.id}`, {
            method: "PATCH",
            headers: { ...db.headers, Prefer: "return=minimal" },
            body: JSON.stringify({ last_notified_at: new Date().toISOString(), notified_price: price }),
          })
        )
      );
    }

    return Response.json({ stations: ids.length, prices: Object.keys(prices).length, stored: rows.length, hits: hits.length, pushed });
  } catch (error) {
    console.error("fuel-check failed:", error);
    return Response.json({ error: "failed" }, { status: 500 });
  }
}

const FUEL_NAME = { e5: "Super E5", e10: "Super E10", diesel: "Diesel" };

/** Area alerts: cheapest open station per fuel type around each watched area. */
async function areaPrices(alerts: Alert[]) {
  type Best = { price: number; name: string };
  const out = new Map<string, Partial<Record<Alert["fuel_type"], Best>>>();
  const keys = [...new Set(alerts.map((a) => a.station_id).filter((id) => AREA.test(id)))].slice(0, MAX_AREAS);
  for (let i = 0; i < keys.length; i += 4) {
    const batch = keys.slice(i, i + 4);
    const results = await Promise.allSettled(
      batch.map((k) => {
        const [, lat, lng] = AREA.exec(k)!;
        return getNearbyStations(Number(lat), Number(lng));
      })
    );
    results.forEach((r, j) => {
      if (r.status !== "fulfilled") {
        console.error("fuel-check area failed:", r.reason);
        return;
      }
      const best: Partial<Record<Alert["fuel_type"], Best>> = {};
      for (const s of r.value) {
        if (!s.isOpen) continue;
        for (const type of ["e5", "e10", "diesel"] as const) {
          const p = s[type];
          if (p && (!best[type] || p < best[type]!.price)) {
            best[type] = { price: p, name: [s.brand || s.name, s.street].filter(Boolean).join(", ") };
          }
        }
      }
      out.set(batch[j], best);
    });
  }
  return out;
}

function pushMessage(to: string, lang: "de" | "en", a: Alert, price: number, station?: string) {
  const euro = price.toFixed(3).replace(".", lang === "de" ? "," : ".");
  const where = station?.trim() || a.station_label?.trim() || (lang === "de" ? "deiner Tankstelle" : "your station");
  return {
    to,
    sound: "default",
    title: lang === "de" ? `⛽ ${FUEL_NAME[a.fuel_type]} jetzt ${euro} €` : `⛽ ${FUEL_NAME[a.fuel_type]} now €${euro}`,
    body:
      lang === "de"
        ? `Bei ${where} ist dein Wunschpreis erreicht. Jetzt tanken lohnt sich!`
        : `Your target price is reached at ${where}. Good time to fuel up!`,
    data: { url: "/fuel", alertId: a.id },
    channelId: "price-alerts",
  };
}

/** Sends via Expo's push service (works for iPhone + Android). Returns how many were accepted. */
async function sendPushes(
  messages: ReturnType<typeof pushMessage>[],
  db: { url: string; headers: Record<string, string> }
) {
  let ok = 0;
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
  // Only needed if you turn on "Enhanced push security" at expo.dev
  if (process.env.EXPO_ACCESS_TOKEN) headers.Authorization = `Bearer ${process.env.EXPO_ACCESS_TOKEN}`;
  for (let i = 0; i < messages.length; i += 100) {
    const batch = messages.slice(i, i + 100);
    try {
      const res = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers,
        body: JSON.stringify(batch),
      });
      if (!res.ok) {
        console.error("expo push failed:", res.status, await res.text());
        continue;
      }
      const { data } = (await res.json()) as {
        data: { status: "ok" | "error"; details?: { error?: string } }[];
      };
      const dead: string[] = [];
      data.forEach((r, j) => {
        if (r.status === "ok") ok++;
        else if (r.details?.error === "DeviceNotRegistered") dead.push(batch[j].to);
      });
      // App deleted from the phone → forget the token
      if (dead.length > 0) {
        await fetch(
          `${db.url}/rest/v1/push_tokens?token=in.(${encodeURIComponent(dead.map((t) => `"${t.replace(/"/g, "")}"`).join(","))})`,
          { method: "DELETE", headers: { ...db.headers, Prefer: "return=minimal" } }
        );
      }
    } catch (error) {
      console.error("expo push error:", error);
    }
  }
  return ok;
}
