import { describe, expect, it } from "vitest";
import { arrangeSuggestions, insideBorder, type TownBorder } from "./townBorder";
import { dedupe } from "./geocoding";
import { estimateRoute } from "./geo";

// Rough Niddatal-like square with a hole, plus a separate exclave
const border: TownBorder = {
  town: "Niddatal",
  rings: [
    [[8.78, 50.24], [8.87, 50.24], [8.87, 50.32], [8.78, 50.32], [8.78, 50.24]],
    [[8.82, 50.28], [8.83, 50.28], [8.83, 50.29], [8.82, 50.29], [8.82, 50.28]],
    [[9.0, 50.0], [9.01, 50.0], [9.01, 50.01], [9.0, 50.01], [9.0, 50.0]],
  ],
};
const city = { bbox: [8.75, 50.25, 8.88, 50.34] as [number, number, number, number] };

const ilbenstadt = { label: "Tepler Straße, 61194 Ilbenstadt", lat: 50.2764, lng: 8.8014 };
const fauerbach = { label: "Tepler Straße, 61169 Friedberg", lat: 50.3274, lng: 8.7578 };

describe("insideBorder", () => {
  it("knows inside, outside, holes and exclaves", () => {
    expect(insideBorder(border, ilbenstadt.lat, ilbenstadt.lng)).toBe(true);
    expect(insideBorder(border, fauerbach.lat, fauerbach.lng)).toBe(false);
    expect(insideBorder(border, 50.285, 8.825)).toBe(false); // hole
    expect(insideBorder(border, 50.005, 9.005)).toBe(true); // exclave
  });
});

describe("arrangeSuggestions", () => {
  it("town: drops streets of the neighbouring town", () => {
    expect(arrangeSuggestions([fauerbach, ilbenstadt], "town", city, border)).toEqual([ilbenstadt]);
  });
  it("anywhere: keeps all, own town first", () => {
    expect(arrangeSuggestions([fauerbach, ilbenstadt], "anywhere", city, border)).toEqual([
      ilbenstadt,
      fauerbach,
    ]);
  });
  it("without a border file it falls back to the city box", () => {
    // Fauerbach lies inside the box, so only the box is not enough (hence the border files)
    expect(arrangeSuggestions([fauerbach], "town", city, null)).toEqual([fauerbach]);
    expect(arrangeSuggestions([{ label: "x", lat: 52.5, lng: 13.4 }], "town", city, null)).toEqual([]);
  });
});

describe("dedupe", () => {
  it("keeps one of each street piece", () => {
    expect(dedupe([ilbenstadt, { ...ilbenstadt, lat: 50.277 }, fauerbach])).toEqual([ilbenstadt, fauerbach]);
  });
});

describe("estimateRoute", () => {
  it("gives a plausible road distance and time", () => {
    // Ilbenstadt → Frankfurt Hbf: straight ~21 km, by road ~25 km
    const r = estimateRoute(ilbenstadt, { lat: 50.107, lng: 8.6632 });
    expect(r.distanceKm).toBeGreaterThan(24);
    expect(r.distanceKm).toBeLessThan(32);
    expect(r.durationMin).toBeGreaterThan(20);
    expect(r.durationMin).toBeLessThan(60);
  });
});
