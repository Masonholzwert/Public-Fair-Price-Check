import { describe, expect, it } from "vitest";
import { parseRoutes } from "./transitRoutes";
import { tripPriceHint } from "./data/transit";

describe("parseRoutes", () => {
  it("reads lines, times, transfers and the fare", () => {
    const [r] = parseRoutes({
      routes: [
        {
          duration: "2400s",
          legs: [
            {
              steps: [
                { travelMode: "WALK", staticDuration: "120s" },
                { travelMode: "WALK", staticDuration: "60s" },
                {
                  travelMode: "TRANSIT",
                  staticDuration: "900s",
                  transitDetails: {
                    headsign: "Friedberg",
                    stopDetails: {
                      departureStop: { name: "Niddatal Bf" },
                      arrivalStop: { name: "Friedberg Bf" },
                      departureTime: "2026-12-12T08:00:00Z",
                      arrivalTime: "2026-12-12T08:15:00Z",
                    },
                    transitLine: { nameShort: "RB 48", agencies: [{ name: "HLB" }] },
                  },
                },
                {
                  travelMode: "TRANSIT",
                  staticDuration: "1200s",
                  transitDetails: {
                    stopDetails: { arrivalTime: "2026-12-12T08:40:00Z" },
                    transitLine: { name: "S6" },
                  },
                },
              ],
            },
          ],
          travelAdvisory: { transitFare: { currencyCode: "EUR", units: "5", nanos: 900000000 } },
        },
      ],
    });
    expect(r.minutes).toBe(40);
    expect(r.transfers).toBe(1);
    expect(r.fare).toBe(5.9);
    expect(r.dep).toBe("2026-12-12T08:00:00Z");
    expect(r.arr).toBe("2026-12-12T08:40:00Z");
    expect(r.legs.map((l) => l.line ?? l.mode)).toEqual(["walk", "RB 48", "S6"]);
    expect(r.legs[0].minutes).toBe(3);
  });

  it("leaves the fare out when Google has none", () => {
    expect(parseRoutes({ routes: [{ duration: "60s", legs: [] }] })[0].fare).toBeUndefined();
    expect(parseRoutes({})).toEqual([]);
  });
});

describe("tripPriceHint", () => {
  it("knows when both towns are in RMV", () => {
    const h = tripPriceHint("niddatal", "frankfurt");
    expect(h.kind).toBe("sameNetwork");
    if (h.kind === "sameNetwork") expect(h.network).toBe("RMV");
  });
  it("sees a trip across networks", () => {
    expect(tripPriceHint("frankfurt", "berlin").kind).toBe("crossNetwork");
  });
});

describe("line colors", () => {
  it("keeps only safe hex colors", () => {
    const step = (color: string) => ({
      travelMode: "TRANSIT",
      staticDuration: "60s",
      transitDetails: { transitLine: { name: "S6", color, textColor: "#FFFFFF", vehicle: { type: "COMMUTER_TRAIN" } } },
    });
    const [r] = parseRoutes({
      routes: [{ duration: "120s", legs: [{ steps: [step("#E2001A"), step("red;background:url(x)")] }] }],
    });
    expect(r.legs[0].color).toBe("#e2001a");
    expect(r.legs[0].textColor).toBe("#ffffff");
    expect(r.legs[1].color).toBeUndefined();
  });
});
