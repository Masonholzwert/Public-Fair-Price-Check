import { connection } from "next/server";
import { getPlanInfo } from "@/lib/plan";

// Tells the website / app which mode the caller has: "normal" or "premium".
// Send the login token as "Authorization: Bearer <token>" (optional).
export async function GET(request: Request) {
  await connection(); // always per request, never prerendered
  const info = await getPlanInfo(request);
  return Response.json(info, { headers: { "Cache-Control": "no-store" } });
}
