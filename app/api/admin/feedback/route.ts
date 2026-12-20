// Admin only: list feedback, mark as done, delete.
//   GET                         → { entries: [...] } (newest 500)
//   PATCH  { id, done }         → mark done / not done
//   DELETE ?id=123              → delete (e.g. spam)
import { requireAdmin } from "@/lib/admin";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;
  const res = await fetch(
    `${auth.db.url}/rest/v1/feedback?select=id,created_at,kind,city,message,email,source,locale,done&order=created_at.desc&limit=500`,
    { headers: auth.db.headers, cache: "no-store" }
  );
  if (!res.ok) {
    console.error("feedback list failed:", res.status, await res.text());
    return Response.json({ error: "load_failed" }, { status: 502 });
  }
  return Response.json({ entries: await res.json() }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;
  let body: { id?: unknown; done?: unknown };
  try {
    body = (await request.json()) ?? {};
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }
  if (!Number.isInteger(body.id) || typeof body.done !== "boolean") {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  const res = await fetch(`${auth.db.url}/rest/v1/feedback?id=eq.${body.id}`, {
    method: "PATCH",
    headers: { ...auth.db.headers, Prefer: "return=minimal" },
    body: JSON.stringify({ done: body.done }),
    cache: "no-store",
  });
  if (!res.ok) return Response.json({ error: "update_failed" }, { status: 502 });
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return auth.error;
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  const res = await fetch(`${auth.db.url}/rest/v1/feedback?id=eq.${id}`, {
    method: "DELETE",
    headers: { ...auth.db.headers, Prefer: "return=minimal" },
    cache: "no-store",
  });
  if (!res.ok) return Response.json({ error: "delete_failed" }, { status: 502 });
  return Response.json({ ok: true });
}
