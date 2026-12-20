// Ride apps (Uber, Bolt) vs. taxi.
// There is NO free price data for Uber or Bolt, so we never show a made-up
// app price. We only show the rules we know and a link to check in the app.

type Text = { de: string; en: string };

/**
 * Cities where ride-app cars (Mietwagen) must not be much cheaper than the
 * taxi tariff (Mindestbeförderungsentgelt). Checked 10 Dec 2026 – these rules
 * change often and are fought in court (Munich and Cologne were stopped).
 */
export const RIDE_APP_MIN_PRICE: Record<string, { maxBelowTaxi: number; note: Text }> = {
  heidelberg: {
    maxBelowTaxi: 0.075,
    note: {
      de: "In Heidelberg dürfen Uber, Bolt & Co. höchstens 7,5 % günstiger sein als das Taxi (seit 1.8.2025).",
      en: "In Heidelberg, Uber, Bolt & co. may be at most 7.5% cheaper than a taxi (since 1 Aug 2025).",
    },
  },
  essen: {
    maxBelowTaxi: 0.07,
    note: {
      de: "In Essen dürfen Uber, Bolt & Co. bei Fahrten innerhalb der Stadt höchstens 7 % günstiger sein als das Taxi (seit 2026).",
      en: "In Essen, Uber, Bolt & co. may be at most 7% cheaper than a taxi for trips inside the city (since 2026).",
    },
  },
};

export type Coord = { lat: number; lng: number };

/** Opens the Uber app (or m.uber.com) with start and destination filled in. */
export function uberLink(from: Coord, to: Coord, fromLabel: string, toLabel: string): string {
  const p = new URLSearchParams({
    action: "setPickup",
    "pickup[latitude]": String(from.lat),
    "pickup[longitude]": String(from.lng),
    "pickup[nickname]": fromLabel.slice(0, 60),
    "dropoff[latitude]": String(to.lat),
    "dropoff[longitude]": String(to.lng),
    "dropoff[nickname]": toLabel.slice(0, 60),
  });
  return `https://m.uber.com/ul/?${p.toString()}`;
}

/** Bolt has no public link with addresses, so this opens its ride page. */
export const BOLT_URL = "https://bolt.eu/de-de/rides/";

export type TimeOfTrip = "weekendNight" | "night" | "rushHour" | "normal";

/** What time is it for a trip right now? (local time of the browser) */
export function timeOfTrip(d: Date): TimeOfTrip {
  const h = d.getHours();
  const day = d.getDay(); // 0 = Sunday, 5 = Friday, 6 = Saturday
  const night = h >= 22 || h < 6;
  // Friday 22:00 – Sunday 06:00
  if (night && ((day === 5 && h >= 22) || day === 6 || (day === 0 && h < 6))) return "weekendNight";
  if (night) return "night";
  const weekday = day >= 1 && day <= 5;
  if (weekday && ((h >= 7 && h < 9) || (h >= 16 && h < 19))) return "rushHour";
  return "normal";
}
