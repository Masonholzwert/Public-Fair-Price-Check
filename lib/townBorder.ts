// A town's real municipal border, built from OpenStreetMap by
// scripts/stops/build.py into public/borders/<cityId>.json (with ~100 m of
// slack, so houses right on the border still count). Used so the address
// fields only suggest streets in the selected town: "Tepler Straße" in
// Niddatal-Ilbenstadt yes, the one in Friedberg-Fauerbach no.

import type { City } from "@/lib/cities";

/** File format: rings of [lng, lat]; outer rings and holes, even-odd rule. */
export type TownBorder = { town: string; rings: [number, number][][] };

const cache = new Map<string, Promise<TownBorder | null>>();

/** Loads the border once per city; null if there is no border file. */
export function loadTownBorder(cityId: string): Promise<TownBorder | null> {
  let p = cache.get(cityId);
  if (!p) {
    p = fetch(`/borders/${encodeURIComponent(cityId)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<TownBorder>) : null))
      .catch(() => null);
    cache.set(cityId, p);
  }
  return p;
}

/** Point-in-polygon (ray casting, even-odd over all rings). */
export function insideBorder(border: TownBorder, lat: number, lng: number): boolean {
  let inside = false;
  for (const ring of border.rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];
      if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
  }
  return inside;
}

/** In the town: inside its border, or (no border file) inside its box. */
export function inTown(
  city: Pick<City, "bbox">,
  border: TownBorder | null,
  p: { lat: number; lng: number }
): boolean {
  if (border) return insideBorder(border, p.lat, p.lng);
  const [west, south, east, north] = city.bbox;
  return p.lng >= west && p.lng <= east && p.lat >= south && p.lat <= north;
}

export type AddressScope = "town" | "anywhere";

/**
 * Suggestions as shown: "town" keeps only addresses in the town;
 * "anywhere" keeps all, the town's own first (otherwise in the provider's order).
 */
export function arrangeSuggestions<T extends { lat: number; lng: number }>(
  results: T[],
  scope: AddressScope,
  city: Pick<City, "bbox">,
  border: TownBorder | null,
  max = 5
): T[] {
  const own = results.filter((r) => inTown(city, border, r));
  if (scope === "town") return own.slice(0, max);
  const others = results.filter((r) => !own.includes(r));
  return [...own, ...others].slice(0, max);
}
