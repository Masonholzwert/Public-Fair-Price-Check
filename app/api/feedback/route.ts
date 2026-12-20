// POST /api/feedback – saves one feedback message (website, Mac app, phone app).
// Anyone may send (no login needed). Spam guard:
//   • hidden "website" field (bots fill it in) → silently ignored
//   • max. 5 per hour and 20 per day from the same internet connection
//   • length limits (see lib/feedback.ts)
// The IP address itself is never stored, only a salted hash of it.
import { createHash } from "node:crypto";
import { isMacApp } from "@/lib/features";
import { FEEDBACK_KINDS, FEEDBACK_LIMITS, normalizeCity, type FeedbackKind } from "@/lib/feedback";
import { getUser, supabaseAdmin } from "@/lib/plan";

function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for") ?? "";
  return fwd.split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string): string {
  const salt = process.env.FEEDBACK_SALT ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "fair-price";
  return createHash("sha256").update(salt + "|" + ip).digest("hex").slice(0, 32);
}

function text(value: unknown, max: number): string | null | "too_long" {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  return v.length > max ? "too_long" : v;
}

async function countSince(db: { url: string; headers: Record<string, string> }, ipHash: string, ms: number) {
  const since = new Date(Date.now() - ms).toISOString();
  const res = await fetch(
    `${db.url}/rest/v1/feedback?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}`,
    { headers: { ...db.headers, Prefer: "count=exact", Range: "0-0" }, cache: "no-store" }
  );
  if (!res.ok) throw new Error(`count ${res.status}`);
  const range = res.headers.get("content-range") ?? "*/0"; // e.g. "0-0/3"
  return Number(range.split("/")[1]) || 0;
}

export async function POST(request: Request) {
  const db = supabaseAdmin();
  if (!db) return Response.json({ error: "not_configured" }, { status: 500 });

  let body: Record<string, unknown>;
  try {
    body = ((await request.json()) ?? {}) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  // Honeypot: real people never see this field
  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ ok: true });
  }

  const kind = (FEEDBACK_KINDS as readonly string[]).includes(String(body.kind))
    ? (body.kind as FeedbackKind)
    : "other";
  const cityRaw = text(body.city, FEEDBACK_LIMITS.city);
  const message = text(body.message, FEEDBACK_LIMITS.message);
  const email = text(body.email, FEEDBACK_LIMITS.email);
  if (cityRaw === "too_long" || message === "too_long" || email === "too_long") {
    return Response.json({ error: "too_long" }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "invalid_email" }, { status: 400 });
  }
  const city = cityRaw ? normalizeCity(cityRaw) : null;
  if (kind === "city" ? !city : !message) {
    return Response.json({ error: "empty" }, { status: 400 });
  }
  // Links are the typical spam; real feedback rarely needs more than 1
  if (message && (message.match(/https?:\/\//gi) ?? []).length > 1) {
    return Response.json({ error: "too_many_links" }, { status: 400 });
  }

  const ipHash = hashIp(clientIp(request));
  try {
    const [hour, day] = await Promise.all([
      countSince(db, ipHash, 60 * 60 * 1000),
      countSince(db, ipHash, 24 * 60 * 60 * 1000),
    ]);
    if (hour >= FEEDBACK_LIMITS.perHour || day >= FEEDBACK_LIMITS.perDay) {
      return Response.json({ error: "rate_limited" }, { status: 429 });
    }
  } catch (e) {
    console.error("feedback count failed (did you run supabase/feedback.sql?):", e);
    return Response.json({ error: "save_failed" }, { status: 502 });
  }

  const user = await getUser(request);
  const source = isMacApp(request)
    ? "mac"
    : request.headers.get("x-fair-price-client") === "app"
      ? "app"
      : "web";
  const locale = body.locale === "de" || body.locale === "en" ? body.locale : null;

  const res = await fetch(`${db.url}/rest/v1/feedback`, {
    method: "POST",
    headers: { ...db.headers, Prefer: "return=minimal" },
    body: JSON.stringify({
      kind,
      city,
      message,
      email,
      user_id: user?.id ?? null,
      source,
      locale,
      ip_hash: ipHash,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("feedback insert failed:", res.status, await res.text());
    return Response.json({ error: "save_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
