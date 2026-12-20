// Live free spaces in car parks (Premium feature of the phone app).
//
// Source: ParkenDD / ParkAPI (api.parkendd.de), an open project that collects
// the car park guidance systems ("Parkleitsysteme") many German cities publish.
// Only towns that publish live numbers are covered; elsewhere we say so.
import { cacheLife } from "next/cache";
import { distanceKm } from "./geo";
import type { City } from "./cities";

const BASE = "https://api.parkendd.de";
/** Numbers older than this are not shown (the source stopped updating) */
const STALE_MS = 24 * 3600_000;

export type LiveLot = {
  id: string;
  name: string;
  /** Free spaces right now, null when the car park sends no live number */
  free: number | null;
  total: number | null;
  state: "open" | "closed" | "nodata" | "unknown";
  lat: number | null;
  lng: number | null;
  address: string | null;
  type: string | null;
  /** Distance from the town center in km */
  distKm: number | null;
};

export type LiveParking = {
  supported: boolean;
  source: string;
  sourceUrl: string;
  updated: string | null;
  lots: LiveLot[];
};

type CityEntry = { id: string; name: string; lat: number | null; lng: number | null };

/** Normalized for matching: "Frankfurt am Main" → "frankfurt", "Köln" → "koln". */
export function simpleName(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\(.*\)/g, "")
    .replace(/\b(am|an der|im|in der|ob der) .*/, "")
    .replace(/[^a-z]/g, "");
}

async function cityList(): Promise<CityEntry[]> {
  "use cache: remote";
  cacheLife("days");
  const res = await fetch(`${BASE}/`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`parkendd cities failed (${res.status})`);
  const data = (await res.json()) as { cities?: Record<string, unknown> };
  // Old format: { "Name": "Id" }. Newer format: { "Id": { name, coords: { lat, lng } } }
  return Object.entries(data.cities ?? {}).map(([key, v]) => {
    if (typeof v === "string") return { id: v, name: key, lat: null, lng: null };
    const o = (v ?? {}) as { name?: string; coords?: { lat?: number; lng?: number } };
    return { id: key, name: o.name ?? key, lat: o.coords?.lat ?? null, lng: o.coords?.lng ?? null };
  });
}

/** The ParkenDD city for one of our towns: same name, or the center within 15 km. */
export function matchCity(list: CityEntry[], city: Pick<City, "name" | "center">): CityEntry | null {
  const names = new Set([simpleName(city.name.de), simpleName(city.name.en)]);
  const byName = list.find((c) => names.has(simpleName(c.name)) || names.has(simpleName(c.id)));
  if (byName) return byName;
  let best: CityEntry | null = null;
  let bestKm = 15;
  for (const c of list) {
    if (c.lat === null || c.lng === null) continue;
    const d = distanceKm(city.center, { lat: c.lat, lng: c.lng });
    if (d < bestKm) {
      best = c;
      bestKm = d;
    }
  }
  return best;
}

async function lotsOf(id: string) {
  "use cache: remote";
  cacheLife("minutes"); // the systems update every few minutes
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`parkendd lots failed (${res.status})`);
  return (await res.json()) as {
    last_updated?: string;
    data_source?: string;
    lots?: {
      id?: string;
      name?: string;
      free?: number;
      total?: number;
      state?: string;
      coords?: { lat?: number; lng?: number };
      address?: string;
      lot_type?: string;
    }[];
  };
}

export async function getLiveParking(city: Pick<City, "name" | "center">): Promise<LiveParking> {
  const empty: LiveParking = { supported: false, source: "ParkenDD", sourceUrl: "https://parkendd.de", updated: null, lots: [] };
  const match = matchCity(await cityList(), city);
  if (!match) return empty;
  const data = await lotsOf(match.id);
  const states = new Set(["open", "closed", "nodata", "unknown"]);
  const lots: LiveLot[] = (data.lots ?? [])
    .filter((l) => l.name)
    .map((l, i) => {
      const lat = typeof l.coords?.lat === "number" ? l.coords.lat : null;
      const lng = typeof l.coords?.lng === "number" ? l.coords.lng : null;
      const state = (states.has(l.state ?? "") ? l.state : "unknown") as LiveLot["state"];
      return {
        id: String(l.id ?? `${match.id}-${i}`),
        name: String(l.name),
        free: typeof l.free === "number" && state !== "nodata" ? Math.max(0, l.free) : null,
        total: typeof l.total === "number" && l.total > 0 ? l.total : null,
        state,
        lat,
        lng,
        address: l.address ?? null,
        type: l.lot_type ?? null,
        distKm: lat !== null && lng !== null ? Math.round(distanceKm(city.center, { lat, lng }) * 10) / 10 : null,
      };
    })
    .sort((a, b) => (a.distKm ?? 99) - (b.distKm ?? 99));
  // Some cities stopped sending data years ago: old numbers are worse than none
  const age = data.last_updated ? Date.now() - new Date(data.last_updated).getTime() : NaN;
  if (!(age < STALE_MS)) return empty;
  return {
    supported: lots.length > 0,
    source: "ParkenDD",
    sourceUrl: data.data_source || "https://parkendd.de",
    updated: data.last_updated ?? null,
    lots,
  };
}
