import { describe, expect, it } from "vitest";
import {
  GYM_CHAINS,
  chainForName,
  costPerVisit,
  monthlyProteinCost,
  planFor,
  PROTEIN_FOODS,
} from "./data/fitness";

const byId = (id: string) => GYM_CHAINS.find((g) => g.id === id)!;

describe("fitness data", () => {
  it("finds chains in gym names from the map", () => {
    expect(chainForName("FitX Frankfurt-Bockenheim")?.id).toBe("fitx");
    expect(chainForName("McFit Gießen")?.id).toBe("mcfit");
    expect(chainForName("clever fit Friedberg")?.id).toBe("cleverfit");
    expect(chainForName("EASYFITNESS Bad Vilbel")?.id).toBe("easyfit");
    expect(chainForName("Sportpark Niddatal")).toBeUndefined();
  });

  it("uses the flex plan only when asked", () => {
    expect(planFor(byId("mcfit"), false)?.monthly).toBe(29.9);
    expect(planFor(byId("mcfit"), true)?.monthly).toBe(49.9);
    expect(planFor(byId("fitx"), true)?.monthly).toBe(29); // already monthly
    expect(planFor(byId("cleverfit"), true)).toBeNull();
  });

  it("spreads fees over the year", () => {
    // McFit: 29.90 + (39 + 30) / 12 = 35.65 a month, 8 visits
    expect(costPerVisit(byId("mcfit"), 8)).toBe(4.46);
  });

  it("prices a daily protein goal", () => {
    const quark = PROTEIN_FOODS.find((f) => f.id === "quark")!;
    // 60 g protein for 0.89 €, 120 g a day for 30 days
    expect(monthlyProteinCost(quark, 120)).toBe(53.4);
  });
});

describe("local gym prices", () => {
  it("matches hand-checked gyms by name and town", async () => {
    const { localGymPrice } = await import("./data/fitness");
    expect(localGymPrice("Fitness Studio M", "woellstadt")?.monthly).toBe(39.9);
    expect(localGymPrice("Fitness Studio M", "frankfurt")).toBeUndefined();
    expect(localGymPrice("San-Fit", "friedberg-wetteraukreis")?.id).toBe("sanfit");
    expect(localGymPrice("OptiMum Training", "karben")?.id).toBe("optimum");
    expect(localGymPrice("Fitmaxx", "friedberg-wetteraukreis")).toBeUndefined();
  });
});
