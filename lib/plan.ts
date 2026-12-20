// Premium / Normal mode – decided ON THE SERVER only.
//
// Normal  = as few paid API calls as possible (OpenStreetMap instead of
//           Google for restaurants, gyms and maps).
// Premium = the full live features (Google Places with photos, ratings,
//           reviews and the Google map).
//
// Who gets what:
//   1) "Premium for everyone" switch on (admin page)  → Premium
//   2) Logged in and profiles.premium_until in the future → Premium
//   3) Logged in otherwise                             → Normal
//   4) Not logged in (website visitor)                 → guest_plan switch
//
// Only active where FEATURES.premiumModes allows it (lib/features.ts).
// Everywhere else everyone gets "premium" = the old full behavior.
//
// Uses the SECRET key (SUPABASE_SERVICE_ROLE_KEY). Never import this file
// in a "use client" component.

import { featureOn } from "@/lib/features";

export type Plan = "normal" | "premium";

export type AppSettings = {
  guest_plan: Plan;
  everyone_premium: boolean;
};

export type PlanInfo = {
  plan: Plan;
  /** false = modes are not active here (e.g. not the Mac app): always premium */
  modesActive: boolean;
  loggedIn: boolean;
  isAdmin: boolean;
  premiumUntil: string | null;
};

const DEFAULT_SETTINGS: AppSettings = { guest_plan: "normal", everyone_premium: false };

function env() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !publicKey || !secretKey) return null;
  return { url, publicKey, secretKey };
}

/** Headers for Supabase calls with the secret key (server only). */
export function adminHeaders(secretKey: string): Record<string, string> {
  const h: Record<string, string> = { apikey: secretKey, "Content-Type": "application/json" };
  // Old-style service_role keys are JWTs ("eyJ…") and also go in Authorization
  if (secretKey.startsWith("eyJ")) h.Authorization = `Bearer ${secretKey}`;
  return h;
}

/** Supabase URL + secret key, or null when not configured. */
export function supabaseAdmin() {
  const e = env();
  return e ? { url: e.url, headers: adminHeaders(e.secretKey) } : null;
}

/** The logged-in user from "Authorization: Bearer <token>", or null. */
export async function getUser(request: Request): Promise<{ id: string; email?: string } | null> {
  const e = env();
  if (!e) return null;
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;

  try {
    const res = await fetch(`${e.url}/auth/v1/user`, {
      headers: { apikey: e.publicKey, Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string; email?: string };
    return user.id ? { id: user.id, email: user.email } : null;
  } catch {
    return null;
  }
}

// The global switches change rarely: keep them 30 s in memory so not every
// request asks the database.
let settingsCache: { value: AppSettings; at: number } | null = null;

export function clearSettingsCache() {
  settingsCache = null;
}

export async function getSettings(): Promise<AppSettings> {
  if (settingsCache && Date.now() - settingsCache.at < 30_000) return settingsCache.value;
  const db = supabaseAdmin();
  if (!db) return DEFAULT_SETTINGS;
  try {
    const res = await fetch(
      `${db.url}/rest/v1/app_settings?id=eq.1&select=guest_plan,everyone_premium`,
      { headers: db.headers, cache: "no-store" }
    );
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as AppSettings[];
    const value = rows[0] ?? DEFAULT_SETTINGS;
    settingsCache = { value, at: Date.now() };
    return value;
  } catch (error) {
    console.error("app_settings read failed:", error);
    return DEFAULT_SETTINGS; // fail cheap: Normal
  }
}

export async function getProfile(
  userId: string
): Promise<{ premium_until: string | null; is_admin: boolean } | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  try {
    const res = await fetch(
      `${db.url}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=premium_until,is_admin`,
      { headers: db.headers, cache: "no-store" }
    );
    if (!res.ok) throw new Error(String(res.status));
    const rows = (await res.json()) as { premium_until: string | null; is_admin: boolean }[];
    return rows[0] ?? null;
  } catch (error) {
    console.error("profile read failed:", error);
    return null;
  }
}

export function isPremiumUntil(premiumUntil: string | null | undefined): boolean {
  return Boolean(premiumUntil && new Date(premiumUntil).getTime() > Date.now());
}

/** Full plan info for a request (used by /api/plan and the admin routes). */
export async function getPlanInfo(request: Request): Promise<PlanInfo> {
  const modesActive = featureOn("premiumModes", request);
  const [settings, user] = await Promise.all([
    modesActive ? getSettings() : DEFAULT_SETTINGS,
    getUser(request),
  ]);
  if (!user) {
    return {
      plan: modesActive ? settings.guest_plan : "premium",
      modesActive,
      loggedIn: false,
      isAdmin: false,
      premiumUntil: null,
    };
  }
  const profile = await getProfile(user.id);
  const premiumUntil = profile?.premium_until ?? null;
  const premium = !modesActive || settings.everyone_premium || isPremiumUntil(premiumUntil);
  return {
    plan: premium ? "premium" : "normal",
    modesActive,
    loggedIn: true,
    isAdmin: profile?.is_admin === true,
    premiumUntil,
  };
}

/** Just "normal" or "premium" for a request. */
export async function getPlan(request: Request): Promise<Plan> {
  // Not active here → old behavior, without asking the database
  if (!featureOn("premiumModes", request)) return "premium";
  return (await getPlanInfo(request)).plan;
}
