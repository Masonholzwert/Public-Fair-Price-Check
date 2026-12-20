import { describe, expect, it } from "vitest";
import { legColors, legShares, routePrice, vehicleKind } from "./routeVisual";
import type { TransitRoute } from "./transitRoutes";

const route = (legs: TransitRoute["legs"], fare?: number): TransitRoute => ({
  minutes: 60,
  transfers: 0,
  fare,
  legs,
});
const bus = { mode: "transit" as const, line: "FB-71", vehicle: "BUS", minutes: 20 };
const ice = { mode: "transit" as const, line: "ICE 571", vehicle: "HEAVY_RAIL", minutes: 40 };

describe("vehicleKind", () => {
  it("reads vehicle types and line names", () => {
    expect(vehicleKind(bus)).toBe("bus");
    expect(vehicleKind(ice)).toBe("longDistance");
    expect(vehicleKind({ line: "S6", vehicle: "HEAVY_RAIL" })).toBe("sbahn");
    expect(vehicleKind({ line: "RB 48", vehicle: "HEAVY_RAIL" })).toBe("regional");
    expect(vehicleKind({ line: "U4" })).toBe("subway");
    expect(vehicleKind({ line: "N", agency: "FlixBus" })).toBe("longDistance");
  });
});

describe("legColors", () => {
  it("uses the line color, else a color by vehicle, with readable text", () => {
    expect(legColors({ ...bus, color: "#ffd800" })).toEqual({ bg: "#ffd800", fg: "#111827" });
    expect(legColors(bus)).toEqual({ bg: "#7c3aed", fg: "#ffffff" });
  });
});

describe("legShares", () => {
  it("is proportional but keeps short legs visible", () => {
    const s = legShares([
      { mode: "walk", minutes: 1 },
      { ...bus, minutes: 50 },
      { mode: "walk", minutes: 2 },
    ]);
    expect(s[0]).toBe(7);
    expect(s[2]).toBe(7);
    expect(Math.round(s.reduce((a, b) => a + b, 0))).toBe(100);
  });
});

describe("routePrice", () => {
  it("prefers Google's fare, then checked network prices", () => {
    expect(routePrice(route([bus], 5.9), null)).toEqual({ kind: "fare", amount: 5.9 });
    expect(routePrice(route([bus]), { kind: "sameCity", network: "RMV", url: "", single: 3.8 })).toEqual({
      kind: "single",
      amount: 3.8,
      network: "RMV",
    });
    expect(
      routePrice(route([bus]), { kind: "sameNetwork", network: "RMV", url: "", range: [2.95, 4.1] }).kind,
    ).toBe("range");
    expect(routePrice(route([bus]), { kind: "crossNetwork" }).kind).toBe("dticketOnly");
    expect(routePrice(route([bus, ice]), { kind: "sameCity", network: "RMV", url: "", single: 3.8 }).kind).toBe(
      "longDistance",
    );
  });
});
