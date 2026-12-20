// Shopping: which shops a town has, and how expensive each chain usually is.
// The shops themselves come from OpenStreetMap (scripts/shops/build.py →
// public/shops/<cityId>.json, only shops inside the town's real border).
// Same idea as the other data files: code once, data here.

/** The two halves of the shopping page. */
export type ShopSection = "food" | "other";

/** Kinds of shop, in the order the page shows them (cheaper kinds first). */
export const FOOD_KINDS = [
  "discount",
  "supermarket",
  "organic",
  "fresh",
  "bakery",
  "butcher",
  "drinks",
  "kiosk",
] as const;
export const OTHER_KINDS = [
  "variety",
  "clothes",
  "secondhand",
  "shoes",
  "drugstore",
  "electronics",
  "home",
  "department",
] as const;
export type FoodKind = (typeof FOOD_KINDS)[number];
export type OtherKind = (typeof OTHER_KINDS)[number];
export type ShopKind = FoodKind | OtherKind;

/** 1 = budget, 2 = normal, 3 = pricier. */
export type PriceTier = 1 | 2 | 3;

export type ShopChain = {
  id: string;
  name: string;
  kind: ShopKind; // the kind a shop of this chain is listed under
  tier: PriceTier;
  match: RegExp; // finds the chain in OSM brand / name tags
};

// Price tiers are rough and well known (discounters vs full-range supermarkets
// vs organic chains; budget fashion vs high street), not measured prices.
export const SHOP_CHAINS: ShopChain[] = [
  // Discounters
  { id: "aldi", name: "Aldi", kind: "discount", tier: 1, match: /\baldi\b/i },
  { id: "lidl", name: "Lidl", kind: "discount", tier: 1, match: /\blidl\b/i },
  { id: "penny", name: "Penny", kind: "discount", tier: 1, match: /\bpenny\b/i },
  { id: "netto", name: "Netto", kind: "discount", tier: 1, match: /\bnetto\b/i },
  { id: "norma", name: "Norma", kind: "discount", tier: 1, match: /\bnorma\b/i },
  // Full-range supermarkets
  { id: "kaufland", name: "Kaufland", kind: "supermarket", tier: 2, match: /\bkaufland\b/i },
  { id: "globus", name: "Globus", kind: "supermarket", tier: 2, match: /\bglobus\b(?!.*baumarkt)/i },
  { id: "rewe", name: "Rewe", kind: "supermarket", tier: 2, match: /\brewe\b/i },
  { id: "edeka", name: "Edeka", kind: "supermarket", tier: 2, match: /\b(edeka|e[ -]?center|marktkauf)\b/i },
  { id: "tegut", name: "tegut", kind: "supermarket", tier: 2, match: /\btegut\b/i },
  { id: "famila", name: "famila", kind: "supermarket", tier: 2, match: /\bfamila\b/i },
  { id: "hit", name: "HIT", kind: "supermarket", tier: 2, match: /^hit\b/i },
  { id: "combi", name: "Combi", kind: "supermarket", tier: 2, match: /\bcombi\b/i },
  { id: "wasgau", name: "Wasgau", kind: "supermarket", tier: 2, match: /\bwasgau\b/i },
  // Organic chains
  { id: "alnatura", name: "Alnatura", kind: "organic", tier: 3, match: /\balnatura\b/i },
  { id: "denns", name: "denn's Biomarkt", kind: "organic", tier: 3, match: /\bdenn'?s\b/i },
  { id: "biocompany", name: "Bio Company", kind: "organic", tier: 3, match: /\bbio company\b/i },
  { id: "basic", name: "basic", kind: "organic", tier: 3, match: /^basic\b/i },
  // Variety / one-euro shops
  { id: "action", name: "Action", kind: "variety", tier: 1, match: /^action\b/i },
  { id: "tedi", name: "TEDi", kind: "variety", tier: 1, match: /\btedi\b/i },
  { id: "woolworth", name: "Woolworth", kind: "variety", tier: 1, match: /\bwoolworth\b/i },
  { id: "thomasphilipps", name: "Thomas Philipps", kind: "variety", tier: 1, match: /\bthomas philipps\b/i },
  { id: "maecgeiz", name: "Mäc-Geiz", kind: "variety", tier: 1, match: /\bm[äa]c[ -]?geiz\b/i },
  // Clothes
  { id: "primark", name: "Primark", kind: "clothes", tier: 1, match: /\bprimark\b/i },
  { id: "kik", name: "KiK", kind: "clothes", tier: 1, match: /^kik\b/i },
  { id: "takko", name: "Takko", kind: "clothes", tier: 1, match: /\btakko\b/i },
  { id: "nkd", name: "NKD", kind: "clothes", tier: 1, match: /^nkd\b/i },
  { id: "ernstings", name: "Ernsting's family", kind: "clothes", tier: 1, match: /\bernsting'?s\b/i },
  { id: "zeeman", name: "Zeeman", kind: "clothes", tier: 1, match: /\bzeeman\b/i },
  { id: "tkmaxx", name: "TK Maxx", kind: "clothes", tier: 1, match: /\btk ?maxx\b/i },
  { id: "hm", name: "H&M", kind: "clothes", tier: 2, match: /^(h ?& ?m|h und m)\b/i },
  { id: "ca", name: "C&A", kind: "clothes", tier: 2, match: /^c ?& ?a\b/i },
  { id: "newyorker", name: "New Yorker", kind: "clothes", tier: 2, match: /\bnew yorker\b/i },
  { id: "zara", name: "Zara", kind: "clothes", tier: 2, match: /^zara\b/i },
  { id: "peek", name: "Peek & Cloppenburg", kind: "clothes", tier: 3, match: /\bpeek ?(&|und) ?cloppenburg\b/i },
  { id: "breuninger", name: "Breuninger", kind: "clothes", tier: 3, match: /\bbreuninger\b/i },
  // Second hand
  { id: "humana", name: "Humana", kind: "secondhand", tier: 1, match: /\bhumana\b/i },
  { id: "oxfam", name: "Oxfam", kind: "secondhand", tier: 1, match: /\boxfam\b/i },
  // Shoes
  { id: "deichmann", name: "Deichmann", kind: "shoes", tier: 1, match: /\bdeichmann\b/i },
  { id: "shoe4you", name: "Shoe4You", kind: "shoes", tier: 1, match: /\bshoe ?4 ?you\b/i },
  { id: "siemes", name: "Siemes Schuhcenter", kind: "shoes", tier: 2, match: /\bsiemes\b/i },
  // Drugstores
  { id: "dm", name: "dm", kind: "drugstore", tier: 2, match: /^dm\b/i },
  { id: "rossmann", name: "Rossmann", kind: "drugstore", tier: 2, match: /\brossmann\b/i },
  { id: "mueller", name: "Müller", kind: "drugstore", tier: 2, match: /^m[üu]e?ller\b/i },
  // Electronics
  { id: "mediamarkt", name: "MediaMarkt", kind: "electronics", tier: 2, match: /\bmedia ?markt\b/i },
  { id: "saturn", name: "Saturn", kind: "electronics", tier: 2, match: /^saturn\b/i },
  { id: "expert", name: "expert", kind: "electronics", tier: 2, match: /^expert\b/i },
  { id: "euronics", name: "Euronics", kind: "electronics", tier: 2, match: /\beuronics\b/i },
  // Home, furniture and DIY
  { id: "ikea", name: "IKEA", kind: "home", tier: 1, match: /\bikea\b/i },
  { id: "jysk", name: "JYSK", kind: "home", tier: 1, match: /\bjysk\b/i },
  { id: "poco", name: "POCO", kind: "home", tier: 1, match: /^poco\b/i },
  { id: "obi", name: "OBI", kind: "home", tier: 2, match: /^obi\b/i },
  { id: "bauhaus", name: "Bauhaus", kind: "home", tier: 2, match: /^bauhaus\b/i },
  { id: "hornbach", name: "Hornbach", kind: "home", tier: 2, match: /\bhornbach\b/i },
  { id: "toom", name: "toom", kind: "home", tier: 2, match: /^toom\b/i },
  { id: "hagebau", name: "hagebaumarkt", kind: "home", tier: 2, match: /\bhagebau/i },
  // Department stores
  { id: "galeria", name: "Galeria", kind: "department", tier: 3, match: /\b(galeria|karstadt|kaufhof)\b/i },
];

/**
 * OSM shop=* value → kind, for shops that aren't a known chain.
 * Used by scripts/shops/build.py (exported with scripts/shops/export-chains.mjs).
 */
export const OSM_SHOP_KINDS: Record<string, ShopKind> = {
  supermarket: "supermarket",
  organic: "organic",
  health_food: "organic",
  greengrocer: "fresh",
  farm: "fresh",
  bakery: "bakery",
  butcher: "butcher",
  beverages: "drinks",
  convenience: "kiosk",
  variety_store: "variety",
  clothes: "clothes",
  boutique: "clothes",
  second_hand: "secondhand",
  charity: "secondhand",
  shoes: "shoes",
  chemist: "drugstore",
  electronics: "electronics",
  mobile_phone: "electronics",
  furniture: "home",
  doityourself: "home",
  hardware: "home",
  houseware: "home",
  department_store: "department",
};

export function sectionOf(kind: ShopKind): ShopSection {
  return (FOOD_KINDS as readonly string[]).includes(kind) ? "food" : "other";
}

/** The chain a shop belongs to, from its OSM brand / name. */
export function chainForName(name: string): ShopChain | undefined {
  return SHOP_CHAINS.find((c) => c.match.test(name.trim()));
}

export function chainById(id: string): ShopChain | undefined {
  return SHOP_CHAINS.find((c) => c.id === id);
}
