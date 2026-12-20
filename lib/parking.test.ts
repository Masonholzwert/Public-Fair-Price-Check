import { describe, expect, it } from "vitest";
import {
  appFeeFor,
  fineWithoutTicket,
  hourlyOf,
  parkingCosts,
  parkingFacts,
  parkingPrices,
  parseCharge,
  sizeClass,
  PARKING_APPS,
} from "./data/parking";
import { rowToPark } from "./client/townParking";

describe("parseCharge", () => {
  it("reads hourly prices in common OSM spellings", () => {
    expect(parseCharge("1.50 EUR/hour")).toEqual({ perHour: 1.5 });
    expect(parseCharge("1,50 €/h")).toEqual({ perHour: 1.5 });
    expect(parseCharge("0.50 EUR/30 minutes")).toEqual({ perHour: 1 });
    expect(parseCharge("2 EUR/Stunde; 10 EUR/Tag")).toEqual({ perHour: 2, perDay: 10 });
    expect(parseCharge("8 EUR/day")).toEqual({ perDay: 8 });
  });
  it("gives nothing for text it can't read", () => {
    expect(parseCharge("")).toEqual({});
    expect(parseCharge("siehe Aushang")).toEqual({});
  });
});

describe("hourlyOf", () => {
  it("is 0 for free car parks and undefined when unknown", () => {
    expect(hourlyOf({ fee: "no", charge: "" })).toBe(0);
    expect(hourlyOf({ fee: "yes", charge: "" })).toBeUndefined();
    expect(hourlyOf({ fee: "yes", charge: "1 EUR/hour" })).toBe(1);
  });
});

describe("parking prices", () => {
  it("sorts towns into size classes", () => {
    expect(sizeClass(1_500_000)).toBe("metro");
    expect(sizeClass(97_000)).toBe("medium");
    expect(sizeClass(4_000)).toBe("village");
    expect(sizeClass(undefined)).toBe("village");
  });
  it("uses the study for big cities and the size class elsewhere", () => {
    const ffm = parkingPrices("frankfurt", 764_104);
    expect(ffm.source).toBe("study");
    expect(ffm.garage[0]).toBeLessThan(2.99);
    expect(ffm.garage[1]).toBeGreaterThan(2.99);
    expect(parkingPrices("woellstadt", 6_000).source).toBe("size");
  });
});

describe("fines", () => {
  it("follow the Bußgeldkatalog steps", () => {
    expect(fineWithoutTicket(0.5)).toBe(20);
    expect(fineWithoutTicket(1)).toBe(25);
    expect(fineWithoutTicket(2)).toBe(30);
    expect(fineWithoutTicket(3)).toBe(35);
    expect(fineWithoutTicket(9)).toBe(40);
  });
});

describe("parkingCosts", () => {
  const prices = parkingPrices("x", 100_000); // street 1–2, garage 1–2, day 8–14
  it("caps the garage at the day price and flags long street parking", () => {
    const all = parkingCosts({ hours: 9, prices, people: 1 });
    expect(all.find((c) => c.id === "garage")!.total).toBe(11);
    expect(all.find((c) => c.id === "street")!.overLimit).toBe(true);
    expect(all.find((c) => c.id === "pr")).toBeUndefined();
  });
  it("adds Park & Ride with a return ticket per person", () => {
    const all = parkingCosts({ hours: 2, prices, people: 2, singleTicket: 3 });
    expect(all.find((c) => c.id === "pr")!.total).toBe(12);
  });
  it("adds the app fee", () => {
    const easy = PARKING_APPS.find((a) => a.id === "easypark")!;
    expect(appFeeFor(easy, 2)).toBe(0.55); // minimum
    expect(appFeeFor(easy, 10)).toBe(1.5);
    const street = parkingCosts({ hours: 2, prices, people: 1, appFee: easy }).find((c) => c.id === "street")!;
    expect(street.total).toBe(3.55);
    expect(street.fee).toBe(0.55);
  });
});

describe("rowToPark", () => {
  it("drops unsafe links", () => {
    const p = rowToPark(["A", "garage", 50, 8, "", 10, "yes", "", "", "", "", "javascript:alert(1)", 0, 0, "", "m"]);
    expect(p.website).toBe("");
    expect(p.type).toBe("m");
  });
});

describe("parkingFacts", () => {
  const park = (kind: "garage" | "lot" | "free" | "pr", fee = "", charge = "") => ({ kind, fee, charge });
  it("says parking is free in a town without paid signs (Niddatal)", () => {
    const f = parkingFacts("niddatal", 9_800, { counts: { free: 1 }, paid: {}, parks: [park("free", "no")] })!;
    expect(f).toEqual({ streetPaid: false, garages: 0, garagesPaid: false, anyPaid: false });
    const costs = parkingCosts({ hours: 2, prices: parkingPrices("niddatal", 9_800), people: 1, facts: f });
    expect(costs.find((c) => c.id === "street")!.total).toBe(0);
    expect(costs.find((c) => c.id === "garage")).toBeUndefined();
  });
  it("sees paid street parking from ticket machines and garages from the car park list", () => {
    const f = parkingFacts("x", 8_000, { counts: { garage: 1 }, paid: { machines: 3 }, parks: [park("garage")] })!;
    expect(f.streetPaid).toBe(true);
    expect(f.garagesPaid).toBe(true);
    expect(f.anyPaid).toBe(true);
  });
  it("treats the big study cities as paid and keeps old behaviour without data", () => {
    expect(parkingFacts("frankfurt", 764_104, { counts: {}, parks: [] })!.streetPaid).toBe(true);
    expect(parkingFacts("x", 5_000, null)).toBeNull();
  });
  it("counts bigger towns as paid on the street even without mapped machines", () => {
    expect(parkingFacts("ratingen", 86_899, { counts: {}, paid: {}, parks: [] })!.streetPaid).toBe(true);
    expect(parkingFacts("y", 30_000, { counts: {}, paid: { parks: 2 }, parks: [] })!.streetPaid).toBe(true);
    expect(parkingFacts("falkensee", 44_236, { counts: {}, paid: {}, parks: [] })!.streetPaid).toBe(false);
  });
});
