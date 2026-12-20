// Parking: what parking costs in a town, the car parks it has, and the fines.
// The car parks come from OpenStreetMap (scripts/parking/build.py →
// public/parking/<cityId>.json, only car parks inside the town's real border).
// Same idea as the other data files: code once, data here.

/** Kinds of car park, in the order the page shows them. */
export const PARK_KINDS = ["garage", "lot", "free", "pr"] as const;
export type ParkKind = (typeof PARK_KINDS)[number];

/** A euro range, e.g. 1–2 € per hour. */
export type Range = [number, number];

export type ParkingPrices = {
  /** Street parking with a ticket, per hour. 0 = often free with a parking disc. */
  street: Range;
  /** Parking garage, per hour. */
  garage: Range;
  /** Parking garage, whole day (day maximum). */
  garageDay: Range;
  /** Where the numbers come from. */
  source: "study" | "size";
  /** Size class of the town (for the "typical for a town of this size" line). */
  size: SizeClass;
};

export type SizeClass = "metro" | "large" | "medium" | "small" | "village";

/**
 * Typical parking prices by town size. Rough ranges from the published price
 * lists of German cities and towns (Dec 2026), not measured per town.
 * Small towns often have free parking with a parking disc (Parkscheibe).
 */
export const SIZE_PRICES: Record<SizeClass, Omit<ParkingPrices, "source" | "size">> = {
  metro: { street: [2, 4], garage: [2.5, 4.5], garageDay: [18, 30] }, // ≥ 500,000
  large: { street: [1.5, 3], garage: [1.5, 3], garageDay: [12, 20] }, // 200,000–500,000
  medium: { street: [1, 2], garage: [1, 2], garageDay: [8, 14] }, // 50,000–200,000
  small: { street: [0.5, 1.5], garage: [0.8, 1.5], garageDay: [5, 10] }, // 20,000–50,000
  village: { street: [0, 1], garage: [0.5, 1.2], garageDay: [3, 7] }, // < 20,000
};

export function sizeClass(population?: number): SizeClass {
  const p = population ?? 0;
  if (p >= 500_000) return "metro";
  if (p >= 200_000) return "large";
  if (p >= 50_000) return "medium";
  if (p >= 20_000) return "small";
  return "village";
}

/**
 * Average city-centre parking price per hour in the 30 largest cities,
 * billiger-mietwagen.de price comparison, 8 Dec 2025
 * (billiger-mietwagen.de/presse/20251208-preise-parken-innenstaedte.html).
 */
export const CITY_CENTRE_HOURLY: Record<string, number> = {
  munich: 5.44,
  berlin: 4.36,
  hamburg: 4.32,
  duesseldorf: 3.98,
  cologne: 3.95,
  dresden: 3.3,
  hanover: 3.29,
  stuttgart: 3.22,
  leipzig: 3.12,
  frankfurt: 2.99,
  mannheim: 2.25,
  aachen: 2.21,
  bremen: 2.18,
  nuremberg: 2.16,
  bonn: 2.11,
  muenster: 2.07,
  karlsruhe: 1.97,
  braunschweig: 1.65,
  augsburg: 1.64,
  essen: 1.63,
  bielefeld: 1.63,
  wiesbaden: 1.6,
  dortmund: 1.45,
  kiel: 1.42,
  bochum: 1.38,
  moenchengladbach: 1.13,
  duisburg: 1.01,
  wuppertal: 0.94,
  chemnitz: 0.74,
  gelsenkirchen: 0.52,
};
export const CITY_CENTRE_SOURCE_URL =
  "https://www.billiger-mietwagen.de/presse/20251208-preise-parken-innenstaedte.html";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Typical parking prices for a town: the study's number for big cities, else by size. */
export function parkingPrices(cityId: string, population?: number): ParkingPrices {
  const size = sizeClass(population);
  const base = SIZE_PRICES[size];
  const study = CITY_CENTRE_HOURLY[cityId];
  if (study === undefined) return { ...base, source: "size", size };
  // The study gives one average; garages and street spots sit around it.
  return {
    street: [r2(Math.max(0.5, study * 0.7)), r2(study * 1.2)],
    garage: [r2(Math.max(0.5, study * 0.8)), r2(study * 1.3)],
    garageDay: base.garageDay,
    source: "study",
    size,
  };
}

// ---------------------------------------------------------------------
// Does parking cost money here at all? (Mason, 19 Dec 2026: Niddatal has no
// car park and no paid parking, so no made-up street/garage prices.)
// ---------------------------------------------------------------------

/** Signs of paid parking inside the town border, from scripts/parking/build.py. */
export type PaidSigns = { parks?: number; machines?: number; streets?: number };

export type ParkingFacts = {
  /** Paid street parking (ticket machines, paid street sections, or a big-city study price). */
  streetPaid: boolean;
  /** Parking garages (multi-storey / underground) inside the town. */
  garages: number;
  /** At least one of them costs money (or its fee is unknown). */
  garagesPaid: boolean;
  /** Anything in town costs money: paid street, paid car park or paid garage. */
  anyPaid: boolean;
};

/**
 * What the town's OpenStreetMap data says about paid parking. Without data
 * (no file for the town) we can't tell, so the page keeps the typical prices.
 *
 * Ticket machines are often missing in OpenStreetMap, so bigger towns count as
 * paid on the street without them: every town from 50,000 people, and towns
 * from 20,000 that have at least one paid car park (checked 19 Dec 2026:
 * Ratingen, Bottrop, Bad Oeynhausen have paid car parks but no mapped machines).
 */
export const STREET_PAID_FROM = 50_000;
export const STREET_PAID_WITH_LOTS_FROM = 20_000;

export function parkingFacts(
  cityId: string,
  population: number | undefined,
  data: { counts: Partial<Record<ParkKind, number>>; paid?: PaidSigns; parks: { kind: ParkKind; fee: string; charge: string }[] } | null | undefined
): ParkingFacts | null {
  if (!data) return null;
  const paid = data.paid ?? {};
  const isPaid = (p: { fee: string; charge: string }) => p.fee === "yes" || (p.fee !== "no" && !!p.charge);
  const pop = population ?? 0;
  const garages = data.counts.garage ?? 0;
  const garageRows = data.parks.filter((p) => p.kind === "garage");
  // A garage with an unknown fee is almost always paid; only all-"fee=no" garages are free
  const garagesPaid = garages > 0 && (garageRows.length === 0 || garageRows.some((p) => p.fee !== "no"));
  const lotsPaid = (paid.parks ?? 0) > 0 || data.parks.some((p) => p.kind === "lot" && isPaid(p));
  const streetPaid =
    CITY_CENTRE_HOURLY[cityId] !== undefined ||
    (paid.machines ?? 0) > 0 ||
    (paid.streets ?? 0) > 0 ||
    pop >= STREET_PAID_FROM ||
    (pop >= STREET_PAID_WITH_LOTS_FROM && (lotsPaid || garagesPaid));
  return { streetPaid, garages, garagesPaid, anyPaid: streetPaid || garagesPaid || lotsPaid };
}

export const mid = (r: Range) => r2((r[0] + r[1]) / 2);

// ---------------------------------------------------------------------
// OSM "charge" tag, e.g. "1.50 EUR/hour", "2 €/Tag", "0,50 EUR/30 min"
// ---------------------------------------------------------------------

export type ParsedCharge = { perHour?: number; perDay?: number };

/** Reads the first hourly and daily price out of an OSM charge text. */
export function parseCharge(text: string): ParsedCharge {
  const out: ParsedCharge = {};
  if (!text) return out;
  const re =
    /(\d+(?:[.,]\d+)?)\s*(?:eur|€|euro)?\s*(?:\/|per|pro|je)\s*(\d+)?\s*(hours?|h|std\.?|stunden?|min(?:utes?|uten)?|days?|d|tag|tage|24\s*h)\b/gi;
  for (const m of text.matchAll(re)) {
    const price = parseFloat(m[1].replace(",", "."));
    const n = m[2] ? parseInt(m[2], 10) : 1;
    const unit = m[3].toLowerCase();
    if (!isFinite(price) || n <= 0) continue;
    if (/^(day|days|d|tag|tage|24\s*h)$/.test(unit)) {
      if (out.perDay === undefined) out.perDay = r2(price / n);
    } else if (unit.startsWith("min")) {
      if (out.perHour === undefined) out.perHour = r2((price * 60) / n);
    } else if (out.perHour === undefined) {
      out.perHour = r2(price / n);
    }
  }
  return out;
}

/** Hourly price of a car park from its tags: 0 if free, undefined if unknown. */
export function hourlyOf(p: { fee: string; charge: string }): number | undefined {
  if (p.fee === "no") return 0;
  return parseCharge(p.charge).perHour;
}

// ---------------------------------------------------------------------
// Calculator
// ---------------------------------------------------------------------

export type CostInput = {
  hours: number; // how long you park
  prices: ParkingPrices;
  /** Real hourly price of a garage the person picked (from OSM), if any. */
  garageHourly?: number;
  /** Single ticket price for Park & Ride, if known. */
  singleTicket?: number;
  people: number;
  /** Pay with a parking app: adds its service fee. */
  appFee?: AppFee;
  /** What the town really has; without it every option is priced. */
  facts?: ParkingFacts | null;
};

export type CostOption = {
  id: "street" | "garage" | "pr" | "noTicket";
  total: number;
  /** Street parking: most towns limit it to 1–3 hours. */
  overLimit?: boolean;
  /** The app's service fee inside total. */
  fee?: number;
};

/** Typical maximum stay on the street with a ticket. */
export const STREET_MAX_HOURS = 3;

export function appFeeFor(app: AppFee, price: number): number {
  if (price <= 0) return 0;
  return r2(Math.max(app.min, price * app.percent + app.fixed));
}

/** What parking for `hours` costs on the street, in a garage and with Park & Ride. */
export function parkingCosts(input: CostInput): CostOption[] {
  const { hours, prices, people } = input;
  const h = Math.max(0.25, hours);
  const started = Math.ceil(h * 2) / 2; // most machines bill per started half hour
  const withFee = (id: CostOption["id"], base: number, extra: Partial<CostOption> = {}): CostOption => {
    const fee = input.appFee ? appFeeFor(input.appFee, base) : 0;
    return { id, total: r2(base + fee), ...(fee ? { fee } : {}), ...extra };
  };
  const out: CostOption[] = [];

  const facts = input.facts;
  if (facts && !facts.streetPaid) {
    out.push({ id: "street", total: 0 }); // free, often with a parking disc
  } else {
    out.push(withFee("street", mid(prices.street) * started, { overLimit: h > STREET_MAX_HOURS }));
  }

  if (!facts || facts.garages > 0) {
    if (facts && !facts.garagesPaid) {
      out.push({ id: "garage", total: 0 });
    } else {
      const hourly = input.garageHourly ?? mid(prices.garage);
      const dayCap = mid(prices.garageDay);
      out.push(withFee("garage", Math.min(hourly * Math.ceil(h), dayCap)));
    }
  }

  if (input.singleTicket) {
    // P+R car parks are usually free; you pay the ride there and back
    out.push({ id: "pr", total: r2(input.singleTicket * 2 * Math.max(1, people)) });
  }

  out.push({ id: "noTicket", total: fineWithoutTicket(h) });
  return out;
}

// ---------------------------------------------------------------------
// Fines (Bußgeldkatalog, as of 2026; bussgeldkatalog.org, Tatbestandskatalog Parken)
// ---------------------------------------------------------------------

/** Parking without a ticket / parking disc, or longer than paid. */
export function fineWithoutTicket(hours: number): number {
  if (hours > 3) return 40;
  if (hours > 2) return 35;
  if (hours > 1) return 30;
  if (hours > 0.5) return 25;
  return 20;
}

export type Fine = {
  id: string;
  /** Euro amounts: basic, and the most it gets (hindrance, longer than 1 h, ...). */
  from: number;
  to?: number;
  points?: number; // Flensburg points at the top end
};

export const FINES: Fine[] = [
  { id: "noTicket", from: 20, to: 40 },
  { id: "noParking", from: 25, to: 50 }, // eingeschränktes / absolutes Halteverbot
  { id: "driveway", from: 10, to: 30 },
  { id: "pavement", from: 55, to: 100, points: 1 },
  { id: "bikeLane", from: 55, to: 100, points: 1 },
  { id: "secondRow", from: 55, to: 110, points: 1 },
  { id: "busStop", from: 55, to: 100 },
  { id: "disabled", from: 55 },
  { id: "charging", from: 55 },
  { id: "fireLane", from: 55, to: 100, points: 1 },
];
export const FINES_SOURCE_URL = "https://www.bussgeldkatalog.org/tatbestandskatalog-parken/";

// ---------------------------------------------------------------------
// Parking apps (ADAC park app comparison, 11 Dec 2026)
// ---------------------------------------------------------------------

export type AppFee = {
  id: string;
  name: string;
  percent: number; // share of the parking fee
  fixed: number; // euros per parking
  min: number; // minimum fee per parking
};

export const PARKING_APPS: (AppFee & { note: string })[] = [
  { id: "parkster", name: "Parkster", percent: 0, fixed: 0, min: 0, note: "neutral" },
  { id: "mobilet", name: "mobilet", percent: 0, fixed: 0.1, min: 0.1, note: "mobilet" },
  { id: "parco", name: "Parco", percent: 0.05, fixed: 0.15, min: 0.15, note: "parco" },
  { id: "easypark", name: "EasyPark", percent: 0.15, fixed: 0, min: 0.55, note: "easypark" },
  { id: "paybyphone", name: "PayByPhone", percent: 0.15, fixed: 0, min: 0.49, note: "paybyphone" },
];
export const APPS_SOURCE_URL = "https://www.adac.de/news/parkapps/";
