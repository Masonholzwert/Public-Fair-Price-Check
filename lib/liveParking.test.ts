import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: () => {} }));
const { matchCity, simpleName } = await import("./liveParking");

describe("live parking city matching", () => {
  it("normalizes names", () => {
    expect(simpleName("Frankfurt am Main")).toBe("frankfurt");
    expect(simpleName("Köln")).toBe("koln");
    expect(simpleName("Halle (Saale)")).toBe("halle");
    expect(simpleName("Hamburg")).toBe("hamburg");
  });

  it("matches by name, then by distance", () => {
    const list = [
      { id: "Frankfurt", name: "Frankfurt", lat: null, lng: null },
      { id: "Dresden", name: "Dresden", lat: 51.05, lng: 13.74 },
    ];
    const ffm = { name: { de: "Frankfurt am Main", en: "Frankfurt" }, center: { lat: 50.11, lng: 8.68 } };
    expect(matchCity(list, ffm)?.id).toBe("Frankfurt");
    const radebeul = { name: { de: "Radebeul", en: "Radebeul" }, center: { lat: 51.1, lng: 13.66 } };
    expect(matchCity(list, radebeul)?.id).toBe("Dresden");
    const far = { name: { de: "Ulm", en: "Ulm" }, center: { lat: 48.4, lng: 9.99 } };
    expect(matchCity(list, far)).toBeNull();
  });
});
