// "Cheapest station along your route" – the math, without any API calls.
// Uses straight lines (no road geometry), so it needs no routing API.

import { distanceKm, type Coord } from "./geo";

export type FuelType = "e5" | "e10" | "diesel";

/** Longest trip we search along (straight line). Keeps API calls low. */
export const MAX_ROUTE_KM = 150;

/** Max. extra distance for a station (there and back to the line), in km. */
export const MAX_DETOUR_KM = 2;

/**
 * Circles that cover the straight line from A to B: at most 3 Tankerkönig
 * requests (radius max. 25 km). A city trip needs only one.
 */
export function searchCircles(from: Coord, to: Coord): { center: Coord; radiusKm: number }[] {
  const total = distanceKm(from, to);
  const count = Math.min(3, Math.max(1, Math.ceil(total / 45)));
  const piece = total / count;
  const circles = [];
  for (let i = 0; i < count; i++) {
    const f = (i + 0.5) / count; // middle of each piece
    circles.push({
      center: { lat: from.lat + (to.lat - from.lat) * f, lng: from.lng + (to.lng - from.lng) * f },
      radiusKm: Math.min(25, piece / 2 + MAX_DETOUR_KM + 1),
    });
  }
  return circles;
}

/** Extra km for driving A → station → B instead of A → B (straight lines). */
export function detourKm(from: Coord, to: Coord, station: Coord): number {
  return distanceKm(from, station) + distanceKm(station, to) - distanceKm(from, to);
}
