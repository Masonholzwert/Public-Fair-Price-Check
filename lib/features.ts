// Central on/off switches for features.
// Set to true to show the price check again everywhere.
export const PRICE_CHECK_ENABLED = false;

// ---------------------------------------------------------------------
// New features are tested in the Mac app first.
// 16 Dec 2026: everything handed over to web + phone; new work goes straight to "all".
//
//   "mac" = only active when the site is opened in the Fair Price Mac app
//   "all" = active everywhere (website + phone app) → "hand over"
//   "off" = nowhere
//
// To hand a feature over later, change "mac" to "all" and push.
// ---------------------------------------------------------------------
export type Rollout = "mac" | "all" | "off";

export type FeatureName =
  | "premiumModes"
  | "cuisineSections"
  | "taxiExtras"
  | "transitExtras"
  | "fuelExtras"
  | "activityExtras"
  | "fitnessExtras"
  | "homeDeals"
  | "feedback"
  | "routeSearch";

export const FEATURES: Record<FeatureName, Rollout> = {
  /** Premium / Normal modes (Normal = free OpenStreetMap, blurred photos) */
  premiumModes: "all",
  /** Restaurants tab split into sections by kind (Italian, Asian, fast food, ...) */
  cuisineSections: "all",
  /** Taxi: ride apps (Uber/Bolt) note, night/weekend hint, "cheapest way" list */
  taxiExtras: "all",
  /** Transit: "is the Deutschlandticket worth it?" calculator */
  transitExtras: "all",
  /** Fuel: today's price curve + cheapest station along a route */
  fuelExtras: "all",
  /** Things to do: free/paid labels + opening hours line */
  activityExtras: "all",
  /** Fitness: day pass vs. membership + saved gyms at the top */
  fitnessExtras: "all",
  /** Home page: "Today's best deals" box */
  homeDeals: "all",
  /** Feedback page + "Your city is missing? Tell us" link in the city pickers */
  feedback: "all",
  /** Transit: route search A → B (Google Routes, transit) for every city */
  routeSearch: "all",
};

// The new cities (waves 2 and 3) have their own switch: NEW_CITIES_ROLLOUT in lib/cities.ts.

/** The Mac app adds this to its user agent (see fair-price-mac/main.js). */
export const MAC_APP_MARKER = "FairPriceMac/";

export function isMacApp(request: Request): boolean {
  return (request.headers.get("user-agent") ?? "").includes(MAC_APP_MARKER);
}

/** Is this feature switched on for this request? (server side) */
export function featureOn(name: FeatureName, request: Request): boolean {
  const rollout = FEATURES[name];
  if (rollout === "all") return true;
  if (rollout === "mac") return isMacApp(request);
  return false;
}
