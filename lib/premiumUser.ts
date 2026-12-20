// Who is Premium RIGHT NOW (for the phone app's Premium features and the
// alarm timer). Unlike getPlan() this does NOT depend on the Mac-app rollout:
// it only looks at the account.
//
// Premium = "Premium for everyone" switch on, OR profiles.premium_until in the future.
// Server only (uses the secret key).
import { getSettings, isPremiumUntil, supabaseAdmin } from "@/lib/plan";

/** The subset of userIds that have Premium. */
export async function premiumUserIds(userIds: string[]): Promise<Set<string>> {
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return new Set();
  const db = supabaseAdmin();
  if (!db) return new Set();
  const settings = await getSettings();
  if (settings.everyone_premium) return new Set(ids);

  const out = new Set<string>();
  // Small batches keep the URL short
  for (let i = 0; i < ids.length; i += 100) {
    const batch = ids.slice(i, i + 100);
    const res = await fetch(
      `${db.url}/rest/v1/profiles?id=in.(${batch.map(encodeURIComponent).join(",")})&select=id,premium_until`,
      { headers: db.headers, cache: "no-store" }
    );
    if (!res.ok) throw new Error(`profiles read failed (${res.status})`);
    const rows = (await res.json()) as { id: string; premium_until: string | null }[];
    for (const r of rows) if (isPremiumUntil(r.premium_until)) out.add(r.id);
  }
  return out;
}

export async function isPremiumUser(userId: string): Promise<boolean> {
  return (await premiumUserIds([userId])).has(userId);
}
