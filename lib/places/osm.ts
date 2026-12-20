import { distanceKm } from "@/lib/geo";
import { after } from "next/server";
import { ALL_CITIES, type City } from "@/lib/cities";
import { supabaseAdmin } from "@/lib/plan";
import type { Place, PlaceSummary } from "./types";
import { ATTRIBUTION, PHOTON_TAGS, photonToPlace, type PhotonFeature } from "./photon";
import { SITE_URL } from "@/lib/site";

/**
 * OpenStreetMap provider via the Overpass API. Delivers name, address,
 * cuisine and opening hours — OSM has no photos, ratings or reviews.
 * Attribution is required by the ODbL.
 */

// Free public Overpass servers. If one is slow or busy, the next is tried.
const OVERPASS_URLS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const TIMEOUT_MS = 7000; // all servers together, so the page never waits forever
const MAX_RESULTS = 30;

type OverpassElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

const OVERPASS_HEADERS = {
  "Content-Type": "application/x-www-form-urlencoded",
  Accept: "application/json",
  "User-Agent": `Preisotter/0.5 (+${SITE_URL})`,
  Referer: `${SITE_URL}/`,
};

/**
 * Servers that turned us away rest for a while. The public Overpass servers
 * ban IPs that keep asking after a 429 ("too many requests") or 406
 * ("blocked"), and asking all of them at once from every search made that
 * worse (Dec 2026: every restaurant search on the site failed).
 */
const resting = new Map<string, number>(); // host -> time it may be asked again

function restFor(status: number | null): number {
  if (status === 429) return 60_000; // Overpass asks for at least 30 s
  if (status === 403 || status === 406) return 15 * 60_000; // blocked
  return 30_000; // busy, timeout or network trouble
}

function awake(url: string): boolean {
  const until = resting.get(new URL(url).host);
  return until === undefined || Date.now() >= until;
}

/** True when every Overpass server is resting: skip it, use the fallback. */
export function overpassResting(): boolean {
  return !OVERPASS_URLS.some(awake);
}

/**
 * Asks the servers ONE at a time (never all at once) and skips servers that
 * are resting. `totalMs` is shared by all servers together, so the page never
 * waits forever.
 */
async function runOverpassOneByOne(
  query: string,
  perServerMs: number,
  totalMs = perServerMs * OVERPASS_URLS.length
): Promise<OverpassElement[]> {
  const errors: string[] = [];
  const deadline = Date.now() + totalMs;
  for (const url of OVERPASS_URLS) {
    const host = new URL(url).host;
    if (!awake(url)) {
      errors.push(`${host}: resting`);
      continue;
    }
    const left = Math.min(perServerMs, deadline - Date.now());
    if (left < 500) {
      errors.push(`${host}: no time left`);
      continue;
    }
    let status: number | null = null;
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: OVERPASS_HEADERS,
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(left),
        cache: "no-store",
      });
      status = res.status;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.elements)) throw new Error("bad answer");
      resting.delete(host);
      return data.elements as OverpassElement[];
    } catch (error) {
      resting.set(host, Date.now() + restFor(status));
      errors.push(`${host}: ${error instanceof Error ? error.message : error}`);
    }
  }
  throw new Error(`All Overpass servers failed – ${errors.join(" | ")}`);
}

/** Small searches and single places: one server after the other, 7 s in total. */
function runOverpass(query: string): Promise<OverpassElement[]> {
  return runOverpassOneByOne(query, 4000, TIMEOUT_MS);
}

// ---------------------------------------------------------------------
// Cache, 2 levels:
//   1) memory of this server instance (instant)
//   2) Supabase table osm_cache (shared by all instances, survives
//      restarts; see supabase/osm-cache.sql). OSM data may be stored (ODbL).
// The map is split into ~500 m squares. Each square is fetched once with
// a slightly bigger radius, then filtered for the exact address.
// ---------------------------------------------------------------------
const MEMORY_MS = 6 * 60 * 60 * 1000; // 6 hours
const DB_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const GRID = 0.005; // degrees ≈ 550 m north-south, 350 m east-west
const memory = new Map<string, { at: number; places: Place[] }>();

async function readDb<T = Place[]>(key: string, maxAgeMs = DB_MS): Promise<T | null> {
  const db = supabaseAdmin();
  if (!db) return null;
  try {
    const res = await fetch(
      `${db.url}/rest/v1/osm_cache?key=eq.${encodeURIComponent(key)}&select=data,created_at`,
      { headers: db.headers, cache: "no-store", signal: AbortSignal.timeout(2000) }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as { data: T; created_at: string }[];
    const row = rows[0];
    if (!row || Date.now() - new Date(row.created_at).getTime() > maxAgeMs) return null;
    return row.data;
  } catch {
    return null;
  }
}

async function writeDb(key: string, places: unknown) {
  const db = supabaseAdmin();
  if (!db) return;
  try {
    await fetch(`${db.url}/rest/v1/osm_cache`, {
      method: "POST",
      headers: { ...db.headers, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ key, data: places, created_at: new Date().toISOString() }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    // Cache is optional
  }
}

function toPlace(el: OverpassElement): Place | null {
  const tags = el.tags ?? {};
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (!tags.name || lat === undefined || lng === undefined) return null;

  const street = [tags["addr:street"], tags["addr:housenumber"]]
    .filter(Boolean)
    .join(" ");
  const city = [tags["addr:postcode"], tags["addr:city"]]
    .filter(Boolean)
    .join(" ");

  return {
    id: `osm-${el.type}-${el.id}`,
    name: tags.name,
    address: [street, city].filter(Boolean).join(", "),
    lat,
    lng,
    // OSM cuisine values look like "italian;pizza".
    cuisine: (tags.cuisine ?? "")
      .split(";")
      .map((c) => c.trim().replace(/_/g, " "))
      .filter(Boolean),
    openingHours: tags.opening_hours ? [tags.opening_hours] : undefined,
    photos: [],
    reviews: [],
    source: "osm",
    sourceUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    attribution: ATTRIBUTION,
  };
}

// ---------------------------------------------------------------------
// Whole-city data: ONE Overpass request per city and category, stored in
// Supabase for 30 days. Then every search in that city is answered from
// the stored list in milliseconds – no Overpass wait at all.
// Loaded in the background on the first search, or for all cities at once
// with the button on the admin page.
// ---------------------------------------------------------------------
const CITY_MS = 30 * 24 * 60 * 60 * 1000;
// Compact form to keep the stored rows small:
// [id, name, address, lat, lng, cuisine "a;b", opening hours]
type Compact = [string, string, string, number, number, string, string];
const cityMemory = new Map<string, { at: number; places: Place[] }>();
const loading = new Set<string>();

function toCompact(p: Place): Compact {
  return [
    p.id,
    p.name,
    p.address,
    Math.round(p.lat * 1e5) / 1e5,
    Math.round(p.lng * 1e5) / 1e5,
    p.cuisine.join(";"),
    p.openingHours?.[0] ?? "",
  ];
}

function fromCompact([id, name, address, lat, lng, cuisine, hours]: Compact): Place {
  const [, type, num] = id.split("-");
  return {
    id,
    name,
    address,
    lat,
    lng,
    cuisine: cuisine ? cuisine.split(";") : [],
    openingHours: hours ? [hours] : undefined,
    photos: [],
    reviews: [],
    source: "osm",
    sourceUrl: `https://www.openstreetmap.org/${type}/${num}`,
    attribution: ATTRIBUTION,
  };
}

function cityFor(lat: number, lng: number): City | undefined {
  return ALL_CITIES.find(
    (c) => lng >= c.bbox[0] && lat >= c.bbox[1] && lng <= c.bbox[2] && lat <= c.bbox[3]
  );
}

const cityKey = (cityId: string, category: "restaurant" | "gym") => `city:${category}:${cityId}`;

/** Stored city list, or null if not loaded yet. */
async function getCityPlaces(
  city: City,
  category: "restaurant" | "gym",
  maxAgeMs = CITY_MS
): Promise<Place[] | null> {
  const key = cityKey(city.id, category);
  const hit = cityMemory.get(key);
  if (hit && Date.now() - hit.at < MEMORY_MS) return hit.places;
  const compact = await readDb<Compact[]>(key, maxAgeMs);
  if (!compact) return null;
  const places = compact.map(fromCompact);
  cityMemory.set(key, { at: Date.now(), places });
  return places;
}

/** Downloads a whole city from Overpass and stores it. Returns the count. */
export async function loadCity(cityId: string, category: "restaurant" | "gym"): Promise<number> {
  const city = ALL_CITIES.find((c) => c.id === cityId);
  if (!city) throw new Error("unknown city");
  const key = cityKey(city.id, category);
  const [w, s, e, n] = city.bbox;
  const box = `(${s},${w},${n},${e})`;
  const filter =
    category === "gym"
      ? `(nwr["leisure"="fitness_centre"]${box};nwr["leisure"="sports_centre"]["sport"~"fitness"]${box};);`
      : `nwr["amenity"="restaurant"]["name"]${box};`;
  const elements = await runOverpassOneByOne(
    `[out:json][timeout:25];\n${filter}\nout tags center qt;`,
    27000
  );
  const places = elements.map(toPlace).filter((p): p is Place => p !== null);
  await writeDb(key, places.map(toCompact));
  cityMemory.set(key, { at: Date.now(), places });
  return places.length;
}

/** Starts loadCity after the response was sent (once per instance). */
function loadCityInBackground(cityId: string, category: "restaurant" | "gym") {
  const key = cityKey(cityId, category);
  if (loading.size > 0) return; // one at a time, keeps the free servers free
  if (overpassResting()) return; // they turned us away recently: don't push
  loading.add(key);
  try {
    after(async () => {
      try {
        await loadCity(cityId, category);
      } catch (error) {
        console.error("city prefetch failed:", cityId, category, error);
      } finally {
        loading.delete(key);
      }
    });
  } catch {
    loading.delete(key); // not inside a request (e.g. tests)
  }
}

function nearest(places: Place[], lat: number, lng: number, radiusKm: number): PlaceSummary[] {
  return places
    .map((p) => ({ ...p, distanceKm: distanceKm({ lat, lng }, { lat: p.lat, lng: p.lng }) }))
    .filter((p) => p.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, MAX_RESULTS);
}

/**
 * Free OpenStreetMap search (used by "normal" mode). Usually answered from
 * the cache; only the first search in an area asks Overpass.
 */
export async function searchOsm(
  lat: number,
  lng: number,
  radiusKm: number,
  category: "restaurant" | "gym" = "restaurant"
): Promise<{ places: PlaceSummary[]; attribution: string }> {
  // 1) Whole city already stored → instant answer
  const city = cityFor(lat, lng);
  if (city) {
    const cityPlaces = await getCityPlaces(city, category);
    if (cityPlaces) return answer(nearest(cityPlaces, lat, lng, radiusKm));
    loadCityInBackground(city.id, category); // ready for the next search
  }

  // 2) Not stored yet: small area search (cached per ~500 m square)
  const gLat = Math.round(lat / GRID) * GRID;
  const gLng = Math.round(lng / GRID) * GRID;
  // +0.5 km so the whole square is covered for the exact address
  const fetchRadius = radiusKm + 0.5;
  const key = `${category}:${gLat.toFixed(3)},${gLng.toFixed(3)},${fetchRadius}`;

  let places: Place[] | null = null;
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < MEMORY_MS) places = hit.places;
  if (!places) places = await readDb(key);
  if (!places) {
    try {
      places = await fetchArea(gLat, gLng, fetchRadius, category);
      await writeDb(key, places);
    } catch (error) {
      // Overpass busy or blocking us. Better a slightly older or simpler list
      // than an error message (Dec 2026: every search failed this way).
      console.warn("Overpass failed, using fallback:", error instanceof Error ? error.message : error);
      return searchFallback(lat, lng, radiusKm, category, key, city);
    }
  }
  if (memory.size > 500) memory.clear(); // keep memory small
  memory.set(key, { at: hit?.at ?? Date.now(), places });

  return answer(nearest(places, lat, lng, radiusKm));
}

const STALE_MS = 365 * 24 * 60 * 60 * 1000; // an old list beats no list

/** Used when Overpass fails: old stored lists first, then Photon. */
async function searchFallback(
  lat: number,
  lng: number,
  radiusKm: number,
  category: "restaurant" | "gym",
  areaKey: string,
  city: City | undefined
): Promise<{ places: PlaceSummary[]; attribution: string }> {
  const stale =
    (city ? await getCityPlaces(city, category, STALE_MS) : null) ??
    (await readDb(areaKey, STALE_MS));
  if (stale) return answer(nearest(stale, lat, lng, radiusKm));

  const places = await searchPhoton(lat, lng, radiusKm, category);
  return answer(nearest(places, lat, lng, radiusKm));
}

// ---------------------------------------------------------------------
// Photon (komoot, built from OpenStreetMap, no key; the address search uses
// it too). Only name and address, no cuisine or opening hours, so it is
// only the fallback. The ids are the same osm-<type>-<id> as Overpass.
// ---------------------------------------------------------------------
async function searchPhoton(
  lat: number,
  lng: number,
  radiusKm: number,
  category: "restaurant" | "gym"
): Promise<Place[]> {
  const url = new URL("https://photon.komoot.io/reverse");
  url.searchParams.set("lat", lat.toFixed(5));
  url.searchParams.set("lon", lng.toFixed(5));
  url.searchParams.set("radius", String(radiusKm));
  url.searchParams.set("limit", "50");
  for (const tag of PHOTON_TAGS[category]) url.searchParams.append("osm_tag", tag);

  const res = await fetch(url, {
    headers: { "User-Agent": OVERPASS_HEADERS["User-Agent"], Accept: "application/json" },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Photon failed (HTTP ${res.status})`);
  const data = (await res.json()) as { features?: PhotonFeature[] };
  const seen = new Set<string>();
  return (data.features ?? [])
    .map(photonToPlace)
    .filter((p): p is Place => p !== null && !seen.has(p.id) && Boolean(seen.add(p.id)));
}

/**
 * Every place a search showed is kept, so its details page still opens
 * while Overpass is down (in this server's memory, and in Supabase for the
 * other servers). Only new places are written.
 */
const shownPlaces = new Map<string, Place>();

function answer(places: PlaceSummary[]): { places: PlaceSummary[]; attribution: string } {
  rememberPlaces(places);
  return { places, attribution: ATTRIBUTION };
}

function rememberPlaces(places: PlaceSummary[]) {
  const fresh = places.filter((p) => !shownPlaces.has(p.id));
  if (fresh.length === 0) return;
  if (shownPlaces.size > 5000) shownPlaces.clear();
  for (const p of fresh) shownPlaces.set(p.id, fromCompact(toCompact(p))); // without distanceKm
  const rows = fresh.map((p) => ({ key: `place:${p.id}`, data: toCompact(p) }));
  try {
    after(() => writeDbRows(rows));
  } catch {
    // not inside a request (e.g. tests)
  }
}

async function writeDbRows(rows: { key: string; data: unknown }[]) {
  const db = supabaseAdmin();
  if (!db) return;
  const created_at = new Date().toISOString();
  try {
    await fetch(`${db.url}/rest/v1/osm_cache`, {
      method: "POST",
      headers: { ...db.headers, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows.map((r) => ({ ...r, created_at }))),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    // Cache is optional
  }
}

async function fetchArea(
  lat: number,
  lng: number,
  radiusKm: number,
  category: "restaurant" | "gym"
): Promise<Place[]> {
  const around = `(around:${Math.round(radiusKm * 1000)},${lat.toFixed(4)},${lng.toFixed(4)})`;
  const filter =
    category === "gym"
      ? `(nwr["leisure"="fitness_centre"]${around};nwr["leisure"="sports_centre"]["sport"~"fitness"]${around};);`
      : `nwr["amenity"="restaurant"]["name"]${around};`;
  // "qt" = fastest output order; we sort by distance ourselves
  const query = `[out:json][timeout:7];
${filter}
out tags center qt 1500;`;

  const elements = await runOverpass(query);
  return elements.map(toPlace).filter((p): p is Place => p !== null);
}

export async function getOsmPlace(id: string): Promise<Place | null> {
  // id format: osm-<type>-<numeric id>, validated here before querying.
  const match = id.match(/^osm-(node|way|relation)-(\d+)$/);
  if (!match) return null;
  const [, type, osmId] = match;

  const query = `[out:json][timeout:8];
${type}(${osmId});
out center;`;

  try {
    const elements = await runOverpass(query);
    const el = elements[0];
    return el ? toPlace(el) : null;
  } catch (error) {
    // Overpass down: answer with what a search showed earlier
    const known = shownPlaces.get(id);
    if (known) return known;
    const stored = await readDb<Compact>(`place:${id}`, STALE_MS);
    if (stored) return fromCompact(stored);
    throw error;
  }
}

// ---------------------------------------------------------------------
// Sights for towns without a hand-made list (wave 7, 12 Dec 2026).
// One Overpass request per town, stored 30 days like restaurants.
// Only real OSM data: name, type, website, "fee=no" → free. No invented prices.
// ---------------------------------------------------------------------
export type OsmSightKind =
  | "museum" | "castle" | "landmark" | "view" | "zoo" | "park" | "theatre" | "pool" | "church" | "fun";

export type OsmSight = {
  id: string;
  name: string;
  kind: OsmSightKind;
  lat: number;
  lng: number;
  free: boolean; // OSM says fee=no
  website?: string;
  hours?: string; // OSM opening_hours text
  wiki: boolean; // has a Wikipedia/Wikidata link (= better known)
};

// [id, name, kind, lat, lng, free 0/1, website, hours, wiki 0/1]
type CompactSight = [string, string, OsmSightKind, number, number, 0 | 1, string, string, 0 | 1];
const SIGHTS_MAX = 30;
const sightsMemory = new Map<string, { at: number; sights: OsmSight[] }>();

function sightKind(t: Record<string, string>): OsmSightKind | null {
  if (t.tourism === "museum" || t.tourism === "gallery") return "museum";
  if (t.tourism === "zoo" || t.tourism === "aquarium") return "zoo";
  if (t.tourism === "theme_park" || t.leisure === "miniature_golf") return "fun";
  if (t.tourism === "viewpoint" || t.man_made === "tower") return "view";
  if (t.leisure === "water_park") return "pool";
  if (t.amenity === "theatre") return "theatre";
  if (["castle", "palace", "fort", "manor", "ruins"].includes(t.historic)) return "castle";
  if (t.historic === "church" || t.historic === "monastery") return "church";
  if (t.leisure === "park" || t.leisure === "garden" || t.leisure === "nature_reserve") return "park";
  if (t.historic || t.tourism === "attraction") return "landmark";
  return null;
}

function toSight(el: OverpassElement): OsmSight | null {
  const t = el.tags ?? {};
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (!t.name || lat === undefined || lng === undefined) return null;
  if (t.access === "private" || t.access === "no") return null;
  const kind = sightKind(t);
  if (!kind) return null;
  const wiki = Boolean(t.wikipedia || t.wikidata);
  // Small memorials, parks and churches only when they are well known
  if ((kind === "park" || kind === "church" || t.historic === "memorial") && !wiki) return null;
  const website = t.website || t["contact:website"] || "";
  return {
    id: `osm-${el.type}-${el.id}`,
    name: t.name,
    kind,
    lat: Math.round(lat * 1e5) / 1e5,
    lng: Math.round(lng * 1e5) / 1e5,
    free: t.fee === "no",
    website: /^https?:\/\//.test(website) ? website : undefined,
    hours: t.opening_hours || undefined,
    wiki,
  };
}

const KIND_ORDER: OsmSightKind[] = ["castle", "museum", "landmark", "view", "zoo", "fun", "park", "church", "pool", "theatre"];

/** Sights of a town from OpenStreetMap (cached 30 days). */
export async function getSights(cityId: string): Promise<{ sights: OsmSight[]; attribution: string }> {
  const city = ALL_CITIES.find((c) => c.id === cityId);
  if (!city) throw new Error("unknown city");
  const key = `city:sights:${city.id}`;
  const hit = sightsMemory.get(key);
  if (hit && Date.now() - hit.at < MEMORY_MS) return { sights: hit.sights, attribution: ATTRIBUTION };

  const stored = await readDb<CompactSight[]>(key, CITY_MS);
  let sights: OsmSight[];
  if (stored) {
    sights = stored.map(([id, name, kind, lat, lng, free, website, hours, wiki]) => ({
      id, name, kind, lat, lng, free: free === 1, website: website || undefined, hours: hours || undefined, wiki: wiki === 1,
    }));
  } else {
    const [w, s, e, n] = city.bbox;
    const box = `(${s},${w},${n},${e})`;
    const query = `[out:json][timeout:25];
(
  nwr["tourism"~"^(museum|gallery|attraction|viewpoint|zoo|aquarium|theme_park)$"]["name"]${box};
  nwr["historic"~"^(castle|palace|fort|manor|ruins|city_gate|monument|tower|archaeological_site|church|monastery|memorial)$"]["name"]${box};
  nwr["leisure"~"^(water_park|park|garden|nature_reserve)$"]["name"]["wikidata"]${box};
  nwr["amenity"="theatre"]["name"]${box};
  nwr["man_made"="tower"]["tower:type"="observation"]["name"]${box};
);
out tags center qt;`;
    const elements = await runOverpassOneByOne(query, 20000);
    const seen = new Set<string>();
    sights = elements
      .map(toSight)
      .filter((x): x is OsmSight => x !== null)
      .filter((x) => (seen.has(x.name) ? false : (seen.add(x.name), true)))
      .sort(
        (a, b) =>
          Number(b.wiki) - Number(a.wiki) ||
          KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
          a.name.localeCompare(b.name, "de")
      )
      .slice(0, SIGHTS_MAX);
    await writeDb(
      key,
      sights.map((x): CompactSight => [x.id, x.name, x.kind, x.lat, x.lng, x.free ? 1 : 0, x.website ?? "", x.hours ?? "", x.wiki ? 1 : 0])
    );
  }
  sightsMemory.set(key, { at: Date.now(), sights });
  return { sights, attribution: ATTRIBUTION };
}
