import { describe, expect, it } from "vitest";
import { estimateFare, frankfurtTaxiTariff } from "./taxi-tariff";

describe("estimateFare", () => {
  it("computes base fare + distance at the official rates", () => {
    // 10 km in 20 min: free-flow at 30 km/h is exactly 20 min → no waiting.
    const e = estimateFare(10, 20);
    expect(e.baseEstimate).toBe(4.0 + 10 * 2.4);
    expect(e.withWaiting).toBe(e.baseEstimate);
  });

  it("adds waiting time for traffic beyond free-flow driving", () => {
    // 10 km in 50 min → 30 min stuck → 30/60 × 38 € = 19 €.
    const e = estimateFare(10, 50);
    expect(e.withWaiting).toBeCloseTo(e.baseEstimate + 19, 2);
  });

  it("never estimates below the base fare", () => {
    const e = estimateFare(0, 0);
    expect(e.baseEstimate).toBe(frankfurtTaxiTariff.baseFare);
    expect(e.withWaiting).toBeGreaterThanOrEqual(e.baseEstimate);
  });

  it("adds explicitly requested extra waiting minutes", () => {
    const withExtra = estimateFare(10, 20, "frankfurt", 15);
    const without = estimateFare(10, 20);
    expect(withExtra.withWaiting).toBeCloseTo(
      without.withWaiting + (15 / 60) * frankfurtTaxiTariff.perHourWaiting,
      2
    );
  });

  it("rounds distance and money to 2 decimals and duration to whole minutes", () => {
    const e = estimateFare(7.4567, 17.4);
    expect(e.distanceKm).toBe(7.46);
    expect(e.durationMin).toBe(17);
    expect(e.baseEstimate).toBe(Math.round((4 + 7.4567 * 2.4) * 100) / 100);
  });
});
