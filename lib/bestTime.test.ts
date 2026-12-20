import { describe, expect, it } from "vitest";
import { computeBestTime, type PricePoint } from "./bestTime";

// Fake 7 days: expensive at 7 h (+8 ct), cheap at 19–21 h (+0), +4 ct otherwise.
function week(): PricePoint[] {
  const out: PricePoint[] = [];
  for (let d = 1; d <= 7; d++) {
    for (let h = 0; h < 24; h++) {
      const extra = h === 7 ? 0.08 : h >= 19 && h <= 21 ? 0 : 0.04;
      // 11:00 UTC in December = 12:00 Berlin, so use Berlin hour - 1
      const at = new Date(Date.UTC(2026, 11, d, h - 1, 10));
      out.push({ at, price: 1.7 + extra });
    }
  }
  return out;
}

describe("computeBestTime", () => {
  it("finds the evening window and the morning peak", () => {
    const r = computeBestTime(week(), new Date(Date.UTC(2026, 11, 8, 9, 0)))!; // 10 h Berlin
    expect(r.days).toBeGreaterThanOrEqual(6);
    expect(r.cheapFrom).toBe(19);
    expect(r.cheapTo).toBe(21);
    expect(r.priceyHour).toBe(7);
    expect(r.spreadCt).toBe(8);
    expect(r.advice).toBe("wait");
    expect(r.waitUntil).toBe(19);
    expect(r.waitSavesCt).toBe(4);
  });

  it("says now during the cheap window", () => {
    const r = computeBestTime(week(), new Date(Date.UTC(2026, 11, 8, 19, 30)))!; // 20 h Berlin
    expect(r.advice).toBe("now");
  });

  it("needs a few days of data", () => {
    expect(computeBestTime(week().slice(0, 30))).toBeNull();
  });
});
