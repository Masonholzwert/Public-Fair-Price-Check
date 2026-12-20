export type ItemCategory = "drink" | "food" | "seasonal";

export type Item = {
  id: string;
  category: ItemCategory;
  nameDe: string;
  nameEn: string;
  unit: string;
  /**
   * Seed price range in EUR for a normal neighborhood (zone factor 1.0).
   * min = 25th percentile, typical = median, max = 75th percentile —
   * same semantics the nightly recalculation will use later.
   */
  base: { min: number; typical: number; max: number };
};

// ~50 common items collected for Frankfurt (seed data, source: "seed").
export const items: Item[] = [
  // Drinks – coffee & hot
  { id: "espresso", category: "drink", nameDe: "Espresso", nameEn: "Espresso", unit: "Tasse", base: { min: 1.8, typical: 2.2, max: 2.8 } },
  { id: "doppelter-espresso", category: "drink", nameDe: "Doppelter Espresso", nameEn: "Double espresso", unit: "Tasse", base: { min: 2.8, typical: 3.4, max: 4.0 } },
  { id: "kaffee", category: "drink", nameDe: "Kaffee (Filter)", nameEn: "Coffee (filter)", unit: "Tasse", base: { min: 2.0, typical: 2.6, max: 3.2 } },
  { id: "cappuccino", category: "drink", nameDe: "Cappuccino", nameEn: "Cappuccino", unit: "Tasse", base: { min: 2.8, typical: 3.5, max: 4.2 } },
  { id: "latte-macchiato", category: "drink", nameDe: "Latte Macchiato", nameEn: "Latte macchiato", unit: "Glas", base: { min: 3.2, typical: 3.9, max: 4.6 } },
  { id: "heisse-schokolade", category: "drink", nameDe: "Heiße Schokolade", nameEn: "Hot chocolate", unit: "Tasse", base: { min: 3.0, typical: 3.8, max: 4.5 } },
  { id: "tee", category: "drink", nameDe: "Tee (Kanne/Glas)", nameEn: "Tea", unit: "Glas", base: { min: 2.5, typical: 3.0, max: 3.8 } },

  // Drinks – cold
  { id: "wasser-05", category: "drink", nameDe: "Mineralwasser", nameEn: "Mineral water", unit: "0,5 l", base: { min: 2.0, typical: 2.8, max: 3.5 } },
  { id: "wasser-075-rest", category: "drink", nameDe: "Mineralwasser (Restaurant)", nameEn: "Mineral water (restaurant)", unit: "0,75 l", base: { min: 4.5, typical: 5.5, max: 6.9 } },
  { id: "cola-033", category: "drink", nameDe: "Cola", nameEn: "Cola", unit: "0,33 l", base: { min: 2.5, typical: 3.2, max: 3.9 } },
  { id: "apfelschorle", category: "drink", nameDe: "Apfelschorle", nameEn: "Apple spritzer", unit: "0,4 l", base: { min: 2.8, typical: 3.4, max: 4.2 } },
  { id: "orangensaft", category: "drink", nameDe: "Orangensaft (frisch)", nameEn: "Orange juice (fresh)", unit: "0,3 l", base: { min: 3.5, typical: 4.3, max: 5.2 } },
  { id: "club-mate", category: "drink", nameDe: "Club-Mate", nameEn: "Club-Mate", unit: "0,5 l", base: { min: 2.5, typical: 3.0, max: 3.8 } },
  { id: "smoothie", category: "drink", nameDe: "Smoothie", nameEn: "Smoothie", unit: "0,3 l", base: { min: 3.9, typical: 4.9, max: 5.9 } },

  // Drinks – alcohol
  { id: "pils-05", category: "drink", nameDe: "Bier (Pils)", nameEn: "Beer (pilsner)", unit: "0,5 l", base: { min: 3.8, typical: 4.5, max: 5.2 } },
  { id: "pils-033", category: "drink", nameDe: "Bier (Pils)", nameEn: "Beer (pilsner)", unit: "0,33 l", base: { min: 3.0, typical: 3.6, max: 4.2 } },
  { id: "weizen-05", category: "drink", nameDe: "Weizenbier", nameEn: "Wheat beer", unit: "0,5 l", base: { min: 4.0, typical: 4.8, max: 5.5 } },
  { id: "radler-05", category: "drink", nameDe: "Radler", nameEn: "Shandy", unit: "0,5 l", base: { min: 3.8, typical: 4.4, max: 5.0 } },
  { id: "apfelwein-03", category: "drink", nameDe: "Apfelwein", nameEn: "Apple wine (Apfelwein)", unit: "0,3 l", base: { min: 2.2, typical: 2.8, max: 3.5 } },
  { id: "wein-02", category: "drink", nameDe: "Wein (offen)", nameEn: "Wine (glass)", unit: "0,2 l", base: { min: 4.5, typical: 5.5, max: 7.0 } },
  { id: "sekt-01", category: "drink", nameDe: "Sekt", nameEn: "Sparkling wine", unit: "0,1 l", base: { min: 4.0, typical: 5.0, max: 6.5 } },
  { id: "longdrink", category: "drink", nameDe: "Longdrink (z. B. Gin Tonic)", nameEn: "Long drink (e.g. gin & tonic)", unit: "Glas", base: { min: 7.5, typical: 9.0, max: 11.0 } },

  // Food – Frankfurt classics
  { id: "currywurst", category: "food", nameDe: "Currywurst", nameEn: "Currywurst", unit: "Portion", base: { min: 3.5, typical: 4.5, max: 5.5 } },
  { id: "currywurst-pommes", category: "food", nameDe: "Currywurst mit Pommes", nameEn: "Currywurst with fries", unit: "Portion", base: { min: 6.0, typical: 7.5, max: 9.0 } },
  { id: "bratwurst", category: "food", nameDe: "Bratwurst im Brötchen", nameEn: "Bratwurst in a roll", unit: "Stück", base: { min: 3.0, typical: 4.0, max: 5.0 } },
  { id: "frankfurter-wuerstchen", category: "food", nameDe: "Frankfurter Würstchen (Paar)", nameEn: "Frankfurter sausages (pair)", unit: "Portion", base: { min: 4.5, typical: 6.0, max: 7.5 } },
  { id: "gruene-sosse", category: "food", nameDe: "Grüne Soße mit Eiern/Kartoffeln", nameEn: "Green sauce with eggs/potatoes", unit: "Gericht", base: { min: 9.5, typical: 12.0, max: 14.5 } },
  { id: "handkaes", category: "food", nameDe: "Handkäs mit Musik", nameEn: "Handkäs mit Musik (cheese)", unit: "Portion", base: { min: 5.5, typical: 7.0, max: 8.5 } },
  { id: "schnitzel", category: "food", nameDe: "Schnitzel mit Beilage", nameEn: "Schnitzel with side", unit: "Gericht", base: { min: 13.0, typical: 16.5, max: 19.5 } },
  { id: "bratkartoffeln", category: "food", nameDe: "Bratkartoffeln (Beilage)", nameEn: "Fried potatoes (side)", unit: "Portion", base: { min: 4.0, typical: 5.0, max: 6.5 } },

  // Food – street & casual
  { id: "doener", category: "food", nameDe: "Döner Kebab", nameEn: "Döner kebab", unit: "Stück", base: { min: 5.5, typical: 7.0, max: 8.5 } },
  { id: "falafel", category: "food", nameDe: "Falafel im Fladenbrot", nameEn: "Falafel wrap", unit: "Stück", base: { min: 5.0, typical: 6.5, max: 8.0 } },
  { id: "pizza-margherita", category: "food", nameDe: "Pizza Margherita", nameEn: "Pizza Margherita", unit: "Stück (ganz)", base: { min: 8.0, typical: 10.0, max: 12.5 } },
  { id: "pizza-slice", category: "food", nameDe: "Pizza (Stück)", nameEn: "Pizza (slice)", unit: "Stück", base: { min: 3.0, typical: 4.0, max: 5.0 } },
  { id: "burger", category: "food", nameDe: "Burger (ohne Beilage)", nameEn: "Burger (no sides)", unit: "Stück", base: { min: 8.5, typical: 11.0, max: 13.5 } },
  { id: "pommes", category: "food", nameDe: "Pommes frites", nameEn: "French fries", unit: "Portion", base: { min: 3.0, typical: 4.0, max: 5.0 } },
  { id: "suppe", category: "food", nameDe: "Tagessuppe", nameEn: "Soup of the day", unit: "Teller", base: { min: 4.5, typical: 6.0, max: 7.5 } },
  { id: "salat", category: "food", nameDe: "Gemischter Salat", nameEn: "Mixed salad", unit: "Teller", base: { min: 5.5, typical: 7.5, max: 9.5 } },

  // Food – bakery & sweet
  { id: "broetchen", category: "food", nameDe: "Brötchen", nameEn: "Bread roll", unit: "Stück", base: { min: 0.4, typical: 0.55, max: 0.8 } },
  { id: "belegtes-broetchen", category: "food", nameDe: "Belegtes Brötchen", nameEn: "Filled roll (sandwich)", unit: "Stück", base: { min: 3.0, typical: 4.0, max: 5.0 } },
  { id: "croissant", category: "food", nameDe: "Croissant", nameEn: "Croissant", unit: "Stück", base: { min: 1.6, typical: 2.1, max: 2.7 } },
  { id: "brezel", category: "food", nameDe: "Brezel", nameEn: "Pretzel", unit: "Stück", base: { min: 1.2, typical: 1.6, max: 2.2 } },
  { id: "kuchen", category: "food", nameDe: "Kuchen (Stück)", nameEn: "Cake (slice)", unit: "Stück", base: { min: 3.5, typical: 4.5, max: 5.5 } },
  { id: "eis-kugel", category: "food", nameDe: "Eis (Kugel)", nameEn: "Ice cream (scoop)", unit: "Kugel", base: { min: 1.6, typical: 2.0, max: 2.5 } },
  { id: "crepe", category: "food", nameDe: "Crêpe (süß)", nameEn: "Crêpe (sweet)", unit: "Stück", base: { min: 4.0, typical: 5.0, max: 6.5 } },
  { id: "waffel", category: "food", nameDe: "Waffel", nameEn: "Waffle", unit: "Stück", base: { min: 3.5, typical: 4.5, max: 6.0 } },

  // Seasonal – Christmas market
  { id: "gluehwein-02", category: "seasonal", nameDe: "Glühwein", nameEn: "Mulled wine (Glühwein)", unit: "0,2 l", base: { min: 3.5, typical: 4.5, max: 5.5 } },
  { id: "gluehwein-pfand", category: "seasonal", nameDe: "Tassenpfand (Glühwein)", nameEn: "Mug deposit (Glühwein)", unit: "Tasse", base: { min: 2.0, typical: 3.0, max: 5.0 } },
  { id: "kinderpunsch", category: "seasonal", nameDe: "Kinderpunsch", nameEn: "Non-alcoholic punch", unit: "0,2 l", base: { min: 3.0, typical: 3.5, max: 4.5 } },
  { id: "gebrannte-mandeln", category: "seasonal", nameDe: "Gebrannte Mandeln", nameEn: "Roasted almonds", unit: "100 g", base: { min: 3.5, typical: 4.5, max: 5.5 } },
  { id: "lebkuchenherz", category: "seasonal", nameDe: "Lebkuchenherz", nameEn: "Gingerbread heart", unit: "Stück", base: { min: 3.5, typical: 5.0, max: 7.0 } },
  { id: "reibekuchen", category: "seasonal", nameDe: "Reibekuchen (3 Stück)", nameEn: "Potato fritters (3 pcs)", unit: "Portion", base: { min: 4.5, typical: 5.5, max: 7.0 } },
];

export function getItem(itemId: string): Item | undefined {
  return items.find((i) => i.id === itemId);
}
