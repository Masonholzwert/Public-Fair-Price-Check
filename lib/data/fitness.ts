// Gym memberships and protein foods.
// Same idea as the other data files: code once, data here.

type Text = { de: string; en: string };

export const FITNESS_CHECKED = "2026-12-18"; // when the gym prices were checked

/** One way to pay for a gym: a fixed-term contract or a monthly-cancellable one. */
export type GymPlan = {
  monthly: number;        // monthly price
  signUp: number;         // one-time sign-up fee
  yearlyFees: number;     // extra fees per year (e.g. service fee)
  contractMonths: number; // minimum contract length, 1 = cancel any month
};

export type GymChain = GymPlan & {
  id: string;
  name: string;
  flex?: GymPlan;   // monthly-cancellable plan, if the main plan has a term
  dayPass?: number; // price of one day pass, where the chain publishes it
  match?: RegExp;   // finds this chain in gym names from the map search
  note?: Text;
  url?: string;
};

// Sources (checked 18 Dec 2026): fitx.de, mcfit.com, urbansportsclub.com/de/preise,
// fitnessfirst.de, johnreed.fitness; franchise chains via fragfitty.de price overviews.
export const GYM_CHAINS: GymChain[] = [
  { id: "fitx", name: "FitX", monthly: 29.0, signUp: 29, yearlyFees: 0, contractMonths: 1,
    dayPass: 10, match: /\bfit\s?x\b/i,
    note: { de: "Seit 16.11.2026 monatlich kündbar (1 Monat Frist)", en: "Cancel any month since 16 Nov 2026 (1 month notice)" },
    url: "https://www.fitx.de" },
  { id: "mcfit", name: "McFit", monthly: 29.9, signUp: 39, yearlyFees: 30, contractMonths: 12,
    flex: { monthly: 49.9, signUp: 39, yearlyFees: 0, contractMonths: 1 },
    dayPass: 10, match: /\bmc\s?fit\b/i,
    note: { de: "inkl. 15 € Servicepauschale alle 6 Monate. 24 Monate: 24,90 € pro Monat. Aktionen oft ohne Anmeldegebühr.", en: "incl. €15 service fee every 6 months. 24 months: €24.90 per month. Deals often skip the sign-up fee." },
    url: "https://www.mcfit.com" },
  { id: "easyfit", name: "EASYFITNESS", monthly: 24.99, signUp: 0, yearlyFees: 0, contractMonths: 12,
    flex: { monthly: 29.99, signUp: 0, yearlyFees: 0, contractMonths: 1 },
    match: /\beasy\s?fitness\b/i,
    note: { de: "Ab-Preis, jedes Studio legt eigene Preise fest. Anmeldegebühr je Studio 0–29 €.", en: "Starting price, each studio sets its own. Sign-up fee 0–29 € depending on the studio." },
    url: "https://easyfitness.club" },
  { id: "cleverfit", name: "clever fit", monthly: 37.74, signUp: 0, yearlyFees: 0, contractMonths: 12,
    match: /\bclever\s?fit\b/i,
    note: { de: "Durchschnitt, jedes Studio legt eigene Preise fest. Oft Anmeldegebühr und Schlüsselkarte (10–25 €).", en: "Average, each studio sets its own prices. Often a sign-up fee and a key card (€10–25)." },
    url: "https://www.clever-fit.com" },
  { id: "johnreed", name: "John Reed", monthly: 40.0, signUp: 0, yearlyFees: 80, contractMonths: 12,
    match: /\bjohn\s?reed\b/i,
    note: { de: "40–60 € je nach Studio, plus Anmelde- und Servicepauschale. Im Dezember-Angebot entfallen die Gebühren.", en: "€40–60 depending on the studio, plus sign-up and service fees. The December deal waives the fees." },
    url: "https://johnreed.fitness" },
  { id: "urbansports", name: "Urban Sports Club", monthly: 34.0, signUp: 0, yearlyFees: 0, contractMonths: 12,
    flex: { monthly: 39.0, signUp: 0, yearlyFees: 0, contractMonths: 1 },
    note: { de: "Essential-Plan: viele Studios und Kurse in der Stadt. Größere Pläne 62–149 €.", en: "Essential plan: many gyms and classes in town. Bigger plans €62–149." },
    url: "https://urbansportsclub.com/de/preise" },
  { id: "fitnessfirst", name: "Fitness First", monthly: 69.32, signUp: 0, yearlyFees: 0, contractMonths: 24,
    match: /\bfitness\s?first\b/i,
    note: { de: "Preis je Club verschieden. 24 Monate, die ersten 8 Wochen gratis, Startgebühr entfällt.", en: "Price differs per club. 24 months, first 8 weeks free, no start fee." },
    url: "https://www.fitnessfirst.de" },
];

/**
 * Independent gyms with prices we checked by hand. The town files
 * (public/gyms) list every gym from OpenStreetMap; a gym found there whose
 * name matches `match` (and, if set, is in one of `cities`) is compared with
 * the chains. Everyone else shows "Preis unbekannt" plus a "Preis melden" link.
 */
export type LocalGym = GymChain & { cities?: string[] };

export const LOCAL_GYMS: LocalGym[] = [
  { id: "fitness-studio-m", name: "Fitness Studio M", match: /^fitness\s?studio\s?m$/i, cities: ["woellstadt"],
    monthly: 39.9, signUp: 39.9, yearlyFees: 0, contractMonths: 12,
    flex: { monthly: 49.9, signUp: 39.9, yearlyFees: 0, contractMonths: 1 }, dayPass: 10,
    note: { de: "24 Monate: 34,90 € pro Monat. 10er-Karte 79 €.", en: "24 months: €34.90 per month. 10-visit card €79." },
    url: "https://fitness-studio-m.de/" },
  { id: "sanfit", name: "Sanfit", match: /^san-?\s?fit\b/i,
    monthly: 64.9, signUp: 0, yearlyFees: 0, contractMonths: 12,
    note: { de: "Online-Tarif: die ersten 3 Monate 39 €, danach 64,90 €. Training in allen Sanfit-Studios. Servicepauschale nicht veröffentlicht.", en: "Online plan: first 3 months €39, then €64.90. Train in every Sanfit studio. Service fee not published." },
    url: "https://san-fit.com/mitgliedwerden" },
  { id: "optimum", name: "OptiMum", match: /^opti\s?mum\b/i,
    monthly: 69, signUp: 10, yearlyFees: 0, contractMonths: 12,
    flex: { monthly: 79, signUp: 10, yearlyFees: 0, contractMonths: 1 },
    note: { de: "24 Monate: 59 € pro Monat. Studierende bis 27: 10 € weniger. Startpakete ab 119 € optional.", en: "24 months: €59 per month. Students up to 27: €10 less. Optional starter packs from €119." },
    url: "https://opti-mum.de/" },
];

/** A hand-checked price for a gym from the town file, if we have one. */
export function localGymPrice(name: string, cityId: string): LocalGym | undefined {
  return LOCAL_GYMS.find((g) => g.match?.test(name.trim()) && (!g.cities || g.cities.includes(cityId)));
}

/** The plan to compare: the main plan, or only monthly-cancellable ones (null = none). */
export function planFor(gym: GymChain, flexOnly: boolean): GymPlan | null {
  if (!flexOnly || gym.contractMonths <= 1) return gym;
  return gym.flex ?? null;
}

/** Urban Sports Club isn't one studio, so OpenStreetMap can't place it: offer it in big cities only. */
export const USC_MIN_POPULATION = 100_000;

/** Which chain a gym from the map search belongs to, if any. */
export function chainForName(name: string): GymChain | undefined {
  return GYM_CHAINS.find((g) => g.match?.test(name));
}

// What one workout really costs, with all fees spread over the year
export function costPerVisit(gym: GymPlan, visitsPerMonth: number): number {
  const perMonth = gym.monthly + (gym.yearlyFees + gym.signUp) / 12;
  return Math.round((perMonth / visitsPerMonth) * 100) / 100;
}

export type ProteinFood = {
  id: string;
  name: Text;
  pack: Text;            // package description
  packG: number;         // grams in the package
  price: number;         // typical price in euros
  proteinPer100: number; // grams of protein per 100 g
};

export const PROTEIN_FOODS: ProteinFood[] = [
  { id: "quark", name: { de: "Magerquark", en: "Low-fat quark" }, pack: { de: "500 g", en: "500 g" },
    packG: 500, price: 0.89, proteinPer100: 12 },
  { id: "skyr", name: { de: "Skyr", en: "Skyr" }, pack: { de: "450 g", en: "450 g" },
    packG: 450, price: 1.29, proteinPer100: 11 }, // TODO: verify price
  { id: "chicken", name: { de: "Hähnchenbrust", en: "Chicken breast" }, pack: { de: "1 kg", en: "1 kg" },
    packG: 1000, price: 11.0, proteinPer100: 23 },
  { id: "eggs", name: { de: "Eier", en: "Eggs" }, pack: { de: "10 Stück", en: "10 eggs" },
    packG: 600, price: 2.49, proteinPer100: 12.5 },
  { id: "lentils", name: { de: "Rote Linsen (trocken)", en: "Red lentils (dry)" }, pack: { de: "500 g", en: "500 g" },
    packG: 500, price: 1.49, proteinPer100: 24 }, // TODO: verify price
  { id: "tofu", name: { de: "Tofu natur", en: "Plain tofu" }, pack: { de: "200 g", en: "200 g" },
    packG: 200, price: 1.79, proteinPer100: 15 }, // TODO: verify price
  { id: "oats", name: { de: "Haferflocken", en: "Rolled oats" }, pack: { de: "500 g", en: "500 g" },
    packG: 500, price: 0.79, proteinPer100: 13 }, // TODO: verify price
  { id: "tuna", name: { de: "Thunfisch (Dose)", en: "Tuna (can)" }, pack: { de: "150 g abgetropft", en: "150 g drained" },
    packG: 150, price: 1.49, proteinPer100: 25 }, // TODO: verify price
  { id: "whey", name: { de: "Whey-Proteinpulver", en: "Whey protein powder" }, pack: { de: "1 kg", en: "1 kg" },
    packG: 1000, price: 30.0, proteinPer100: 75 },
];

// Grams of protein you get for €1
export function proteinPerEuro(food: ProteinFood): number {
  const protein = (food.packG * food.proteinPer100) / 100;
  return Math.round(protein / food.price);
}

/** Grams of protein per kg of body weight a day for people who train (DGE: 0.8 without sport). */
export const PROTEIN_PER_KG = 1.6;

/** What it costs per month to cover a daily protein goal with one food only. */
export function monthlyProteinCost(food: ProteinFood, gramsPerDay: number): number {
  const euroPerGram = food.price / ((food.packG * food.proteinPer100) / 100);
  return Math.round(euroPerGram * gramsPerDay * 30 * 100) / 100;
}
