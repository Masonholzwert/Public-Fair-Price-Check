import { cacheLife } from "next/cache";

export type FuelStation = {
  id: string;
  name: string;
  brand: string;
  street: string;
  place: string;
  distKm: number;
  isOpen: boolean;
  lat: number;
  lng: number;
  e5: number | null;
  e10: number | null;
  diesel: number | null;
};

/**
 * Tankerkönig asks for low request rates: results are cached on the
 * server for a few minutes, keyed on coordinates rounded to ~1 km so
 * nearby users share one upstream call.
 */
export function hasFuelApiKey(): boolean {
  return Boolean(process.env.TANKERKOENIG_API_KEY);
}

export async function getNearbyStations(
  lat: number,
  lng: number
): Promise<FuelStation[]> {
  // Round BEFORE the cache so all users within ~1 km share one entry.
  // Tankerkönig already got the rounded values, so results are identical.
  return nearbyStationsCached(round2(lat), round2(lng));
}

const round2 = (n: number) => Math.round(n * 100) / 100;

async function nearbyStationsCached(
  lat: number,
  lng: number
): Promise<FuelStation[]> {
  // "remote": one cache shared by all Vercel servers, not one per server
  "use cache: remote";
  cacheLife("minutes");

  const key = process.env.TANKERKOENIG_API_KEY;
  // Checked by the caller via hasFuelApiKey(); errors thrown across the
  // "use cache" boundary lose their class, so don't rely on one here.
  if (!key) throw new Error("TANKERKOENIG_API_KEY is not set");

  const url = new URL("https://creativecommons.tankerkoenig.de/json/list.php");
  url.searchParams.set("lat", lat.toFixed(2));
  url.searchParams.set("lng", lng.toFixed(2));
  url.searchParams.set("rad", "5");
  url.searchParams.set("sort", "dist");
  url.searchParams.set("type", "all");
  url.searchParams.set("apikey", key);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Tankerkönig request failed (${res.status})`);
  const data = await res.json();
  if (!data.ok) throw new Error(`Tankerkönig error: ${data.message}`);

  type RawStation = {
    id: string;
    name: string;
    brand: string;
    street: string;
    houseNumber: string;
    place: string;
    dist: number;
    isOpen: boolean;
    lat: number;
    lng: number;
    e5: number | false;
    e10: number | false;
    diesel: number | false;
  };

  return (data.stations as RawStation[]).slice(0, 10).map((s) => ({
    id: s.id,
    name: s.name,
    brand: s.brand,
    street: [s.street, s.houseNumber].filter(Boolean).join(" "),
    place: s.place,
    distKm: s.dist,
    isOpen: s.isOpen,
    lat: s.lat,
    lng: s.lng,
    e5: s.e5 || null,
    e10: s.e10 || null,
    diesel: s.diesel || null,
  }));
}

export type StationPrices = Record<
  string,
  { open: boolean; e5: number | null; e10: number | null; diesel: number | null }
>;

/**
 * Current prices for up to 10 known stations in ONE Tankerkönig request
 * (used by price alerts). Cached a few minutes like the list above.
 */
export async function getStationPrices(ids: string[]): Promise<StationPrices> {
  "use cache: remote";
  cacheLife("minutes");

  const key = process.env.TANKERKOENIG_API_KEY;
  if (!key) throw new Error("TANKERKOENIG_API_KEY is not set");

  const url = new URL("https://creativecommons.tankerkoenig.de/json/prices.php");
  url.searchParams.set("ids", ids.join(","));
  url.searchParams.set("apikey", key);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Tankerkönig request failed (${res.status})`);
  const data = await res.json();
  if (!data.ok) throw new Error(`Tankerkönig error: ${data.message}`);

  type Raw = { status: string; e5?: number | false; e10?: number | false; diesel?: number | false };
  const out: StationPrices = {};
  for (const [id, p] of Object.entries(data.prices as Record<string, Raw>)) {
    out[id] = {
      open: p.status === "open",
      e5: p.e5 || null,
      e10: p.e10 || null,
      diesel: p.diesel || null,
    };
  }
  return out;
}

/**
 * All stations in a bigger circle (up to 25 km, Tankerkönig's maximum).
 * Used by "cheapest station along your route": one request covers a whole
 * city trip. Rounded to ~1 km and cached a few minutes like the list above.
 */
export async function getStationsInRadius(
  lat: number,
  lng: number,
  radiusKm: number
): Promise<FuelStation[]> {
  const rad = Math.min(25, Math.max(2, Math.ceil(radiusKm)));
  return stationsInRadiusCached(round2(lat), round2(lng), rad);
}

async function stationsInRadiusCached(
  lat: number,
  lng: number,
  rad: number
): Promise<FuelStation[]> {
  "use cache: remote";
  cacheLife("minutes");

  const key = process.env.TANKERKOENIG_API_KEY;
  if (!key) throw new Error("TANKERKOENIG_API_KEY is not set");

  const url = new URL("https://creativecommons.tankerkoenig.de/json/list.php");
  url.searchParams.set("lat", lat.toFixed(2));
  url.searchParams.set("lng", lng.toFixed(2));
  url.searchParams.set("rad", String(rad));
  url.searchParams.set("sort", "dist");
  url.searchParams.set("type", "all");
  url.searchParams.set("apikey", key);

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Tankerkönig request failed (${res.status})`);
  const data = await res.json();
  if (!data.ok) throw new Error(`Tankerkönig error: ${data.message}`);

  type RawStation = {
    id: string;
    name: string;
    brand: string;
    street: string;
    houseNumber: string;
    place: string;
    dist: number;
    isOpen: boolean;
    lat: number;
    lng: number;
    e5: number | false;
    e10: number | false;
    diesel: number | false;
  };

  return (data.stations as RawStation[]).map((s) => ({
    id: s.id,
    name: s.name,
    brand: s.brand,
    street: [s.street, s.houseNumber].filter(Boolean).join(" "),
    place: s.place,
    distKm: s.dist,
    isOpen: s.isOpen,
    lat: s.lat,
    lng: s.lng,
    e5: s.e5 || null,
    e10: s.e10 || null,
    diesel: s.diesel || null,
  }));
}
