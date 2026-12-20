export type ZoneType = "tourist" | "transit" | "normal";

export type Zone = {
  id: string;
  cityId: string;
  nameDe: string;
  nameEn: string;
  type: ZoneType;
  /**
   * How much pricier this zone typically is compared to a normal
   * neighborhood. Applied to the seed base ranges until enough user
   * submissions exist to replace them (see the nightly-job plan).
   */
  priceFactor: number;
};

export const FRANKFURT = {
  id: "frankfurt",
  name: "Frankfurt am Main",
  state: "Hessen",
  lat: 50.1109,
  lng: 8.6821,
  active: true,
};

export const zones: Zone[] = [
  {
    id: "airport",
    cityId: FRANKFURT.id,
    nameDe: "Flughafen (FRA)",
    nameEn: "Airport (FRA)",
    type: "transit",
    priceFactor: 1.6,
  },
  {
    id: "hauptbahnhof",
    cityId: FRANKFURT.id,
    nameDe: "Hauptbahnhof",
    nameEn: "Central station",
    type: "transit",
    priceFactor: 1.25,
  },
  {
    id: "roemer",
    cityId: FRANKFURT.id,
    nameDe: "Römer / Altstadt",
    nameEn: "Römer / old town",
    type: "tourist",
    priceFactor: 1.4,
  },
  {
    id: "zeil",
    cityId: FRANKFURT.id,
    nameDe: "Zeil / Innenstadt",
    nameEn: "Zeil / city center",
    type: "tourist",
    priceFactor: 1.15,
  },
  {
    id: "wohnviertel",
    cityId: FRANKFURT.id,
    nameDe: "Normales Wohnviertel",
    nameEn: "Normal neighborhood",
    type: "normal",
    priceFactor: 1.0,
  },
];

export function getZone(zoneId: string): Zone | undefined {
  return zones.find((z) => z.id === zoneId);
}

/**
 * Rough centers for the named zones, used to map a coordinate (e.g. a
 * restaurant) to the zone whose reference prices apply. Anything outside
 * the circles counts as a normal neighborhood.
 */
const zoneCenters: { zoneId: string; lat: number; lng: number; radiusKm: number }[] = [
  { zoneId: "airport", lat: 50.0379, lng: 8.5622, radiusKm: 3 },
  { zoneId: "roemer", lat: 50.1106, lng: 8.682, radiusKm: 0.5 },
  { zoneId: "hauptbahnhof", lat: 50.1071, lng: 8.6638, radiusKm: 0.8 },
  { zoneId: "zeil", lat: 50.115, lng: 8.6847, radiusKm: 0.8 },
];

export function zoneForCoord(lat: number, lng: number): Zone {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  for (const c of zoneCenters) {
    const dLat = toRad(c.lat - lat);
    const dLng = toRad(c.lng - lng);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat)) * Math.cos(toRad(c.lat)) * Math.sin(dLng / 2) ** 2;
    const km = 2 * 6371 * Math.asin(Math.sqrt(h));
    if (km <= c.radiusKm) return getZone(c.zoneId)!;
  }
  return getZone("wohnviertel")!;
}
