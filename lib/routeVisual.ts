// Pure helpers for drawing a connection and pricing it (no React, testable).

import type { RouteLeg, TransitRoute } from "./transitRoutes";
import type { TripPriceHint } from "./data/transit";

export type VehicleKind = "bus" | "tram" | "subway" | "sbahn" | "regional" | "longDistance" | "ferry" | "other";

const LONG_LINE = /^(ICE|ICE ?L|IC|EC|ECE|EN|NJ|RJX?|TGV|FLX|WB)\b/i;

/** What kind of vehicle a leg is, from Google's vehicle type and the line name. */
export function vehicleKind(leg: Pick<RouteLeg, "vehicle" | "line" | "agency">): VehicleKind {
  const v = leg.vehicle ?? "";
  const line = (leg.line ?? "").trim();
  if (v === "HIGH_SPEED_TRAIN" || v === "LONG_DISTANCE_TRAIN" || LONG_LINE.test(line)) return "longDistance";
  if (/flixbus|blablabus/i.test(leg.agency ?? "")) return "longDistance";
  if (v === "SUBWAY" || v === "METRO_RAIL" || /^U\s?\d/i.test(line)) return "subway";
  if (v === "COMMUTER_TRAIN" || /^S\s?\d/i.test(line)) return "sbahn";
  if (v === "TRAM" || v === "MONORAIL" || v === "CABLE_CAR" || v === "FUNICULAR" || v === "GONDOLA_LIFT") return "tram";
  if (v === "BUS" || v === "INTERCITY_BUS" || v === "TROLLEYBUS" || v === "SHARE_TAXI") return "bus";
  if (v === "FERRY") return "ferry";
  if (v === "HEAVY_RAIL" || v === "RAIL" || /^(RE|RB|IRE|MEX)\s?\d/i.test(line)) return "regional";
  return "other";
}

/** Fallback colors when the operator has no line color (German map conventions). */
export const KIND_COLOR: Record<VehicleKind, string> = {
  bus: "#7c3aed",
  tram: "#dc2626",
  subway: "#2563eb",
  sbahn: "#16a34a",
  regional: "#0f766e",
  longDistance: "#111827",
  ferry: "#0284c7",
  other: "#475569",
};

/** Background and text color for a ride, readable in every case. */
export function legColors(leg: RouteLeg): { bg: string; fg: string } {
  const bg = leg.color ?? KIND_COLOR[vehicleKind(leg)];
  if (leg.color && leg.textColor && leg.textColor !== leg.color) return { bg, fg: leg.textColor };
  return { bg, fg: isLight(bg) ? "#111827" : "#ffffff" };
}

function isLight(hex: string): boolean {
  let h = hex.slice(1);
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

/**
 * Width of each leg in the route bar, in percent. Proportional to minutes,
 * but every leg gets at least a few percent so short walks stay visible.
 */
export function legShares(legs: RouteLeg[], minPct = 7): number[] {
  if (!legs.length) return [];
  const mins = legs.map((l) => Math.max(1, l.minutes));
  const total = mins.reduce((a, b) => a + b, 0);
  let shares = mins.map((m) => (m / total) * 100);
  const small = shares.filter((s) => s < minPct).length;
  if (small && small * minPct < 100) {
    const rest = shares.filter((s) => s >= minPct).reduce((a, b) => a + b, 0);
    const room = 100 - small * minPct;
    shares = shares.map((s) => (s < minPct ? minPct : (s / rest) * room));
  }
  return shares.map((s) => Math.round(s * 10) / 10);
}

export type RoutePrice =
  /** Google's own fare for the whole trip */
  | { kind: "fare"; amount: number }
  /** inside one town: that town's checked single ticket */
  | { kind: "single"; amount: number; network: string }
  /** inside one network: single tickets there cost min–max */
  | { kind: "range"; min: number; max: number; network: string }
  /** ICE / IC / Flixbus: the price depends on the day, see bahn.de */
  | { kind: "longDistance" }
  /** only local trains and buses, no fixed figure: Deutschlandticket covers it */
  | { kind: "dticketOnly" };

/** Best price we can honestly show for one connection. */
export function routePrice(route: TransitRoute, hint: TripPriceHint | null): RoutePrice {
  if (route.fare !== undefined) return { kind: "fare", amount: route.fare };
  if (!dticketCovers(route)) return { kind: "longDistance" };
  if (hint?.kind === "sameCity" && hint.single !== undefined)
    return { kind: "single", amount: hint.single, network: hint.network };
  if (hint?.kind === "sameNetwork" && hint.range) {
    const [min, max] = hint.range;
    return min === max
      ? { kind: "single", amount: min, network: hint.network }
      : { kind: "range", min, max, network: hint.network };
  }
  return { kind: "dticketOnly" };
}

/** True if every ride is local transport, so the Deutschlandticket is enough. */
export function dticketCovers(route: TransitRoute): boolean {
  const rides = route.legs.filter((l) => l.mode === "transit");
  return rides.length > 0 && rides.every((l) => vehicleKind(l) !== "longDistance");
}
