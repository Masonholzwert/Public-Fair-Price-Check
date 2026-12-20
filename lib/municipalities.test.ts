import { describe, expect, it } from "vitest";
import { ALL_CITIES, getCity, isTown, searchCities, searchCitiesNear, stateNameOf } from "./cities";
import { MUNICIPALITY_NETWORKS, getTransit, networkKeyOf } from "./data/transit";
import { taxiTariffFor } from "./data/taxi-tariff";

describe("wave 10 municipalities", () => {
  it("has unique city ids", () => {
    const ids = ALL_CITIES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(3200);
  });

  it("finds big municipalities without town status", () => {
    for (const [query, id] of [["seevetal", "seevetal"], ["unterhaching", "unterhaching"], ["kleinmachnow", "kleinmachnow"]]) {
      expect(searchCities(ALL_CITIES, query)[0].id).toBe(id);
    }
    expect(isTown("seevetal")).toBe(true);
    expect(stateNameOf("unterhaching", "de")).toBe("Bayern");
    expect(getCity("kirchheimbeimuenchen").name.de).toBe("Kirchheim bei München");
  });

  it("keeps every centre inside Germany", () => {
    for (const c of ALL_CITIES) {
      expect(c.center.lat).toBeGreaterThan(47.2);
      expect(c.center.lat).toBeLessThan(55.1);
      expect(c.center.lng).toBeGreaterThan(5.8);
      expect(c.center.lng).toBeLessThan(15.1);
    }
  });

  it("only maps networks of known places", () => {
    const known = new Set(ALL_CITIES.map((c) => c.id));
    for (const list of Object.values(MUNICIPALITY_NETWORKS)) {
      for (const id of list.split(" ")) expect(known.has(id), id).toBe(true);
    }
  });

  it("assigns the district's network", () => {
    expect(networkKeyOf("seevetal")?.key).toBe("HVV");
    expect(getTransit("unterhaching")?.network).toBe("MVV");
    expect(networkKeyOf("mering")?.name).toBe("AVV (Augsburg)");
    expect(getTransit("mering")).toBeUndefined();
    expect(getTransit("simmerath")?.networkUrl).toBe("https://www.avv.de");
    expect(networkKeyOf("kleinmachnow")?.key).toBe("VBB");
  });

  it("gives a nearby taxi tariff", () => {
    const t = taxiTariffFor("seevetal");
    expect(t.nearby).toBeDefined();
    expect(t.nearby!.km).toBeLessThan(30);
  });
});

describe("city picker groups", () => {
  it("lets every place be browsed under its state without searching", async () => {
    const { pickerGroups } = await import("./cities");
    const { groups, hiddenTowns } = pickerGroups(ALL_CITIES, "", "de");
    const browsable = groups.reduce((n, g) => n + (g.all?.length ?? 0), 0);
    expect(browsable).toBe(ALL_CITIES.length);
    expect(hiddenTowns).toBe(ALL_CITIES.length - groups.reduce((n, g) => n + g.cities.length, 0));
    const by = groups.find((g) => g.id === "BY")!;
    expect(by.all!.some((c) => c.id === "unterhaching")).toBe(true);
    expect(by.cities.some((c) => c.id === "unterhaching")).toBe(false);
  });
});



describe("searchCitiesNear", () => {
  const niddatal = ALL_CITIES.find((c) => c.id === "niddatal")!;
  it("puts places near the selected city first", () => {
    const list = searchCitiesNear(ALL_CITIES, "fri", niddatal.center, 4);
    const km = (c: (typeof list)[number]) =>
      Math.hypot(c.center.lat - niddatal.center.lat, (c.center.lng - niddatal.center.lng) * 0.64) * 111;
    expect(list.length).toBeGreaterThan(0);
    expect(km(list[0])).toBeLessThan(80);
  });
  it("still puts an exact name first, wherever it is", () => {
    expect(searchCitiesNear(ALL_CITIES, "berlin", niddatal.center, 4)[0].id).toBe("berlin");
  });
});
