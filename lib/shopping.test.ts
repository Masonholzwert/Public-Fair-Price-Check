import { describe, expect, it } from "vitest";
import { OSM_SHOP_KINDS, SHOP_CHAINS, chainForName, sectionOf } from "./data/shopping";

describe("shopping data", () => {
  it("finds chains in OSM brand and shop names", () => {
    expect(chainForName("ALDI SÜD")?.id).toBe("aldi");
    expect(chainForName("Netto Marken-Discount")?.id).toBe("netto");
    expect(chainForName("E center")?.id).toBe("edeka");
    expect(chainForName("dm-drogerie markt")?.id).toBe("dm");
    expect(chainForName("H&M")?.id).toBe("hm");
    expect(chainForName("C&A")?.id).toBe("ca");
    expect(chainForName("Ernsting's family")?.id).toBe("ernstings");
    expect(chainForName("Globus Baumarkt")?.id).not.toBe("globus");
    expect(chainForName("Bäckerei Müller-Lang")?.id).toBeUndefined();
    expect(chainForName("Modehaus Schmidt")).toBeUndefined();
  });

  it("keeps food and other shops apart", () => {
    expect(sectionOf("discount")).toBe("food");
    expect(sectionOf("bakery")).toBe("food");
    expect(sectionOf("clothes")).toBe("other");
    expect(sectionOf(OSM_SHOP_KINDS.second_hand)).toBe("other");
  });

  it("has unique chain ids", () => {
    const ids = SHOP_CHAINS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
