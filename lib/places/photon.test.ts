import { describe, expect, it } from "vitest";
import { photonToPlace } from "./photon";

describe("photonToPlace", () => {
  it("turns a Photon restaurant into the same osm- place as Overpass", () => {
    const place = photonToPlace({
      geometry: { coordinates: [9.0801, 49.9995] },
      properties: {
        osm_id: 123,
        osm_type: "N",
        name: "Pizzeria Test",
        street: "Bergstraße",
        housenumber: "4",
        postcode: "63814",
        city: "Mainaschaff",
      },
    });
    expect(place).toMatchObject({
      id: "osm-node-123",
      name: "Pizzeria Test",
      address: "Bergstraße 4, 63814 Mainaschaff",
      lat: 49.9995,
      lng: 9.0801,
      source: "osm",
      sourceUrl: "https://www.openstreetmap.org/node/123",
    });
  });

  it("skips entries without a name or a known OSM type", () => {
    expect(
      photonToPlace({ geometry: { coordinates: [9, 50] }, properties: { osm_id: 1, osm_type: "N" } })
    ).toBeNull();
    expect(
      photonToPlace({ geometry: { coordinates: [9, 50] }, properties: { osm_id: 1, osm_type: "X", name: "A" } })
    ).toBeNull();
  });
});
