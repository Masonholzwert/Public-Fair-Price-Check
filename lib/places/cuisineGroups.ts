// Sorts restaurants into sections by kind (Italian, Asian, fast food, ...).
// Works with the cuisine words from all sources: Google ("italian", "fast food"),
// OpenStreetMap ("italian", "kebab", "coffee shop") and the demo data ("Italienisch").

import type { PlaceSummary } from "./types";

export type CuisineGroupId =
  | "german"
  | "italian"
  | "asian"
  | "indian"
  | "turkish"
  | "mediterranean"
  | "latin"
  | "fastfood"
  | "steak"
  | "cafe"
  | "veggie"
  | "other";

export const CUISINE_GROUP_EMOJI: Record<CuisineGroupId, string> = {
  german: "🥨",
  italian: "🍕",
  asian: "🍜",
  indian: "🍛",
  turkish: "🥙",
  mediterranean: "🫒",
  latin: "🌮",
  fastfood: "🍔",
  steak: "🥩",
  cafe: "☕",
  veggie: "🥗",
  other: "🍽️",
};

// Words (lower case) that belong to each group. A cuisine matches when it
// contains one of these words, so "japanese" and "Japanisch" both hit "japan".
const GROUP_WORDS: [CuisineGroupId, string[]][] = [
  ["fastfood", ["fast food", "fast_food", "burger", "hamburger", "hot dog", "fried chicken", "chicken", "sandwich", "american", "amerikan", "wings"]],
  ["italian", ["italian", "italien", "pizza", "pasta", "trattoria", "osteria"]],
  ["asian", ["asian", "asiat", "chinese", "chines", "japan", "sushi", "ramen", "thai", "vietnam", "korea", "indonesia", "malaysia", "filipin", "dumpling", "noodle", "nudel", "poke", "bubble tea", "dim sum", "wok", "mongol", "tibet", "taiwan", "cantonese", "sichuan", "szechuan"]],
  ["indian", ["indian", "indisch", "curry", "pakistan", "nepal", "sri lanka", "bangladesh", "himalaya"]],
  ["turkish", ["turkish", "türki", "turki", "kebab", "kebap", "döner", "doner", "lebanese", "libanes", "middle eastern", "arabi", "persian", "irani", "syria", "syrisch", "falafel", "afghan", "israeli", "kurdish", "oriental", "orientalisch", "mezze", "shawarma"]],
  ["mediterranean", ["greek", "griech", "mediterranean", "mediterran", "spanish", "spanisch", "tapas", "portugu", "french", "französ", "franzos", "balkan", "croatian", "kroat", "serbian", "bosnian", "georgian", "moroccan", "marokk", "seafood", "fish", "fisch"]],
  ["latin", ["mexican", "mexikan", "tex-mex", "latin", "peruvian", "peru", "brazil", "brasil", "argentin", "colombian", "cuban", "caribbean", "burrito", "taco"]],
  ["steak", ["steak", "barbecue", "bbq", "grill", "smokehouse"]],
  ["cafe", ["cafe", "café", "eiscaf", "eisdiele", "coffee", "kaffee", "breakfast", "frühstück", "brunch", "cake", "kuchen", "bakery", "bäcker", "crepe", "crêpe", "waffle", "ice cream", "eis", "dessert", "tea"]],
  ["german", ["german", "deutsch", "regional", "bavarian", "bayer", "swabian", "schwäb", "austrian", "österreich", "apfelwein", "schnitzel", "wirtshaus", "brauhaus", "beer garden", "biergarten", "gutbürgerlich", "hessian", "hessisch", "flammkuchen", "alsatian"]],
];

const VEGGIE_WORDS = ["vegan", "vegetarian", "vegetar"];

// Order of the sections when they have the same number of places
export const CUISINE_GROUP_ORDER: CuisineGroupId[] = [
  "german", "italian", "asian", "indian", "turkish", "mediterranean",
  "latin", "fastfood", "steak", "cafe", "veggie", "other",
];

function groupOfWord(word: string): CuisineGroupId | null {
  const w = word.toLowerCase();
  // Short words (4 letters or less, like "eis" or "tea") only count as whole words
  for (const [group, words] of GROUP_WORDS) {
    for (const key of words) {
      if (key.length <= 4 ? new RegExp(`(^|[^a-zäöü])${key}([^a-zäöü]|$)`).test(w) : w.includes(key)) {
        return group;
      }
    }
  }
  return null;
}

/** Which section a restaurant belongs to (its first known cuisine wins). */
export function cuisineGroupOf(cuisine: string[]): CuisineGroupId {
  for (const c of cuisine) {
    const g = groupOfWord(c);
    if (g) return g;
  }
  // Vegetarian / vegan only when nothing more specific was found
  if (cuisine.some((c) => VEGGIE_WORDS.some((v) => c.toLowerCase().includes(v)))) {
    return "veggie";
  }
  return "other";
}

export type CuisineSection = { id: CuisineGroupId; places: PlaceSummary[] };

/** Splits the list into sections. Biggest section first, "Other" always last. */
export function groupByCuisine(places: PlaceSummary[]): CuisineSection[] {
  const map = new Map<CuisineGroupId, PlaceSummary[]>();
  for (const p of places) {
    const g = cuisineGroupOf(p.cuisine);
    const list = map.get(g) ?? [];
    list.push(p);
    map.set(g, list);
  }
  return [...map.entries()]
    .map(([id, list]) => ({ id, places: list }))
    .sort((a, b) => {
      if (a.id === "other") return 1;
      if (b.id === "other") return -1;
      return (
        b.places.length - a.places.length ||
        CUISINE_GROUP_ORDER.indexOf(a.id) - CUISINE_GROUP_ORDER.indexOf(b.id)
      );
    });
}
