import { type NextRequest } from "next/server";
import { fetchGooglePhoto } from "@/lib/places/google";

/** Proxies Google place photos so the API key never reaches the browser. */
export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get("name");

  if (!name || !process.env.GOOGLE_PLACES_API_KEY) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  try {
    const width = request.nextUrl.searchParams.get("w") === "400" ? 400 : 800;
    const photo = await fetchGooglePhoto(name, width);
    if (!photo) {
      return Response.json({ error: "not_found" }, { status: 404 });
    }
    return photo;
  } catch (error) {
    console.error("place photo failed:", error);
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
