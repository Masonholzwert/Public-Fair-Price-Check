// Links that open a trip A → B in other apps. No API key, no cost.
// Google Maps URLs are documented: developers.google.com/maps/documentation/urls

/** A start or destination: a city or an exact station. */
export type RouteEnd = { label: string; lat: number; lng: number; exact: boolean };

/** Google Maps with public transport directions (opens the Maps app on phones). */
export function googleMapsTransitUrl(from: RouteEnd, to: RouteEnd): string {
  // Exact stations go by coordinates, so Maps doesn't pick another stop of the same name.
  const where = (e: RouteEnd) => (e.exact ? `${e.lat},${e.lng}` : `${e.label}, Deutschland`);
  const p = new URLSearchParams({
    api: "1",
    origin: where(from),
    destination: where(to),
    travelmode: "transit",
  });
  return `https://www.google.com/maps/dir/?${p.toString()}`;
}

/** bahn.de journey search with start and destination filled in. */
export function bahnUrl(from: RouteEnd, to: RouteEnd): string {
  const p = new URLSearchParams({ sts: "true", so: from.label, zo: to.label });
  return `https://www.bahn.de/buchung/fahrplan/suche#${p.toString()}`;
}
