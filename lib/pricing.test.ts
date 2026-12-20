import { describe, expect, it } from "vitest";
import { getReferencePrice, ratePrice } from "./pricing";
import { items } from "./data/items";
import { zones } from "./data/zones";

// Kaffee base: min 2.0, typical 2.6, max 3.2 (normal zone, factor 1.0).
const ITEM = "kaffee";
const NORMAL_ZONE = "wohnviertel";

describe("ratePrice", () => {
  it("rates at or below typical as fair", () => {
    expect(ratePrice(ITEM, NORMAL_ZONE, 2.6)?.rating).toBe("fair");
    expect(ratePrice(ITEM, NORMAL_ZONE, 1.0)?.rating).toBe("fair");
  });

  it("rates between typical and max as a bit high", () => {
    expect(ratePrice(ITEM, NORMAL_ZONE, 2.61)?.rating).toBe("bit_high");
    expect(ratePrice(ITEM, NORMAL_ZONE, 3.2)?.rating).toBe("bit_high");
  });

  it("rates above max as above normal", () => {
    expect(ratePrice(ITEM, NORMAL_ZONE, 3.21)?.rating).toBe("above_normal");
  });

  it("returns null for unknown item or zone", () => {
    expect(ratePrice("no-such-item", NORMAL_ZONE, 2)).toBeNull();
    expect(ratePrice(ITEM, "no-such-zone", 2)).toBeNull();
  });

  it("flags seed data as limited", () => {
    expect(ratePrice(ITEM, NORMAL_ZONE, 2)?.limitedData).toBe(true);
  });
});

describe("getReferencePrice", () => {
  it("applies the zone price factor (airport = 1.6)", () => {
    const normal = getReferencePrice(ITEM, NORMAL_ZONE);
    const airport = getReferencePrice(ITEM, "airport");
    expect(normal?.typical).toBe(2.6);
    expect(airport?.typical).toBeCloseTo(2.6 * 1.6, 1);
  });

  it("keeps min ≤ typical ≤ max for every item and zone", () => {
    for (const item of items) {
      for (const zone of zones) {
        const r = getReferencePrice(item.id, zone.id);
        expect(r, `${item.id}/${zone.id}`).not.toBeNull();
        expect(r!.min).toBeLessThanOrEqual(r!.typical);
        expect(r!.typical).toBeLessThanOrEqual(r!.max);
        expect(r!.min).toBeGreaterThan(0);
      }
    }
  });
});
