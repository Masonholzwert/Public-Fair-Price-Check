import { requireAdmin } from "@/lib/admin";
import { clearSettingsCache, getSettings } from "@/lib/plan";

// Global switches (admin only):
//   guest_plan       – mode for website visitors who are not logged in
//   everyone_premium – every logged-in user gets Premium

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;
  clearSettingsCache();
  return Response.json(await getSettings(), { headers: { "Cache-Control": "no-store" } });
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
  const { guest_plan, everyone_premium } = (body ?? {}) as {
    guest_plan?: unknown;
    everyone_premium?: unknown;
  };

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (guest_plan !== undefined) {
    if (guest_plan !== "normal" && guest_plan !== "premium") {
      return Response.json({ error: "invalid_input" }, { status: 400 });
    }
    update.guest_plan = guest_plan;
  }
  if (everyone_premium !== undefined) {
    if (typeof everyone_premium !== "boolean") {
      return Response.json({ error: "invalid_input" }, { status: 400 });
    }
    update.everyone_premium = everyone_premium;
  }

  const res = await fetch(`${auth.db.url}/rest/v1/app_settings?id=eq.1`, {
    method: "PATCH",
    headers: auth.db.headers,
    body: JSON.stringify(update),
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("settings update failed:", res.status, await res.text());
    return Response.json({ error: "update_failed" }, { status: 502 });
  }
  clearSettingsCache();
  return Response.json(await getSettings());
}
