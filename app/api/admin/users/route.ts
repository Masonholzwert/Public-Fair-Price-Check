import { requireAdmin } from "@/lib/admin";
import { isPremiumUntil } from "@/lib/plan";

// Admin only: list users and switch Premium on/off per user.
// Premium "on" = premium_until far in the future (RevenueCat will set real
// dates later), "off" = null.

const PREMIUM_FOREVER = "2099-12-31T23:59:59Z";

type AuthUser = { id: string; email?: string; created_at?: string; last_sign_in_at?: string };
type ProfileRow = { id: string; premium_until: string | null; is_admin: boolean };

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;
  const { url, headers } = auth.db;

  const [usersRes, profilesRes] = await Promise.all([
    fetch(`${url}/auth/v1/admin/users?page=1&per_page=500`, { headers, cache: "no-store" }),
    fetch(`${url}/rest/v1/profiles?select=id,premium_until,is_admin`, { headers, cache: "no-store" }),
  ]);
  if (!usersRes.ok || !profilesRes.ok) {
    console.error("admin users failed:", usersRes.status, profilesRes.status);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }

  const { users } = (await usersRes.json()) as { users: AuthUser[] };
  const profiles = new Map(
    ((await profilesRes.json()) as ProfileRow[]).map((p) => [p.id, p])
  );

  const list = (users ?? [])
    .map((u) => {
      const p = profiles.get(u.id);
      return {
        id: u.id,
        email: u.email ?? "",
        createdAt: u.created_at ?? null,
        lastSignInAt: u.last_sign_in_at ?? null,
        premium: isPremiumUntil(p?.premium_until),
        premiumUntil: p?.premium_until ?? null,
        isAdmin: p?.is_admin === true,
      };
    })
    .sort((a, b) => a.email.localeCompare(b.email));

  return Response.json({ users: list }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  const { userId, premium } = (body ?? {}) as { userId?: unknown; premium?: unknown };
  if (
    typeof userId !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(userId) ||
    typeof premium !== "boolean"
  ) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }

  const res = await fetch(`${auth.db.url}/rest/v1/profiles?id=eq.${userId}`, {
    method: "PATCH",
    headers: { ...auth.db.headers, Prefer: "return=representation" },
    body: JSON.stringify({ premium_until: premium ? PREMIUM_FOREVER : null }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("premium update failed:", res.status, await res.text());
    return Response.json({ error: "update_failed" }, { status: 502 });
  }
  const rows = (await res.json()) as unknown[];
  if (rows.length === 0) return Response.json({ error: "not_found" }, { status: 404 });
  return Response.json({ ok: true, premium });
}
