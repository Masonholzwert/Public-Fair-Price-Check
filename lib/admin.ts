// Admin check for /api/admin/* routes. Server only.
// The admin flag lives in profiles.is_admin and can only be set in the
// Supabase SQL editor (see supabase/premium.sql), never from the app.
import { getProfile, getUser, supabaseAdmin } from "@/lib/plan";

export async function requireAdmin(request: Request) {
  const db = supabaseAdmin();
  if (!db) {
    return { error: Response.json({ error: "not_configured" }, { status: 500 }) } as const;
  }
  const user = await getUser(request);
  if (!user) {
    return { error: Response.json({ error: "unauthorized" }, { status: 401 }) } as const;
  }
  const profile = await getProfile(user.id);
  if (!profile?.is_admin) {
    return { error: Response.json({ error: "forbidden" }, { status: 403 }) } as const;
  }
  return { db, user } as const;
}
