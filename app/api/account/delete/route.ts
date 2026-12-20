// Deletes the logged-in user's account. Called by the app ("Delete account").
// Apple requires that people can delete their account inside the app.
//
// Needs the SECRET Supabase key in SUPABASE_SERVICE_ROLE_KEY (.env.local + Vercel).
// ⚠ Never give that key a NEXT_PUBLIC_ name and never put it in the app.
//
// Deleting the user also deletes their profile and favorites
// ("on delete cascade" in supabase/app.sql).

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const secretKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !publicKey || !secretKey) {
    return Response.json({ error: "not_configured" }, { status: 500 });
  }

  // The app sends the user's login token: "Authorization: Bearer <token>"
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  // 1) Ask Supabase who this token belongs to (it also checks the token is valid)
  const me = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: publicKey, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!me.ok) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const user = (await me.json()) as { id?: string };
  if (!user.id) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  // 2) Delete exactly this user, with the secret key
  const adminHeaders: Record<string, string> = { apikey: secretKey };
  // Old-style service_role keys are JWTs ("eyJ…") and also go in Authorization
  if (secretKey.startsWith("eyJ")) adminHeaders.Authorization = `Bearer ${secretKey}`;

  const del = await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(user.id)}`, {
    method: "DELETE",
    headers: adminHeaders,
    cache: "no-store",
  });
  if (!del.ok) {
    console.error("account delete failed:", del.status, await del.text());
    return Response.json({ error: "delete_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
