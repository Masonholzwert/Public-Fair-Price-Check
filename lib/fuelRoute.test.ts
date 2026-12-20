import { describe, expect, it } from "vitest";
import { detourKm, searchCircles } from "./fuelRoute";
import { timeOfTrip } from "./data/ride-apps";

const frankfurt = { lat: 50.1109, lng: 8.6821 };
const airport = { lat: 50.0379, lng: 8.5622 };
const kassel = { lat: 51.3127, lng: 9.4797 };

describe("searchCircles", () => {
  it("covers a city trip with one request", () => {
    expect(searchCircles(frankfurt, airport)).toHaveLength(1);
  });
  it("never uses more than 3 requests or 25 km", () => {
    const c = searchCircles(frankfurt, kassel);
    expect(c.length).toBeLessThanOrEqual(3);
    for (const x of c) expect(x.radiusKm).toBeLessThanOrEqual(25);
  });
});

describe("detourKm", () => {
  it("is 0 for a station on the line", () => {
    const mid = { lat: (frankfurt.lat + airport.lat) / 2, lng: (frankfurt.lng + airport.lng) / 2 };
    expect(detourKm(frankfurt, airport, mid)).toBeLessThan(0.05);
  });
});

describe("timeOfTrip", () => {
  it("knows weekend nights, nights and rush hour", () => {
    expect(timeOfTrip(new Date(2026, 11, 12, 1, 0))).toBe("weekendNight"); // Sat 1:00
    expect(timeOfTrip(new Date(2026, 11, 11, 23, 0))).toBe("weekendNight"); // Fri 23:00
    expect(timeOfTrip(new Date(2026, 11, 9, 23, 0))).toBe("night"); // Wed 23:00
    expect(timeOfTrip(new Date(2026, 11, 9, 8, 0))).toBe("rushHour"); // Wed 8:00
    expect(timeOfTrip(new Date(2026, 11, 13, 14, 0))).toBe("normal"); // Sun 14:00
  });
});
