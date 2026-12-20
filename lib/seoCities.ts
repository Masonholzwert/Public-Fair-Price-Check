import { CITIES, CORE_CITIES, type City } from "@/lib/cities";

/**
 * Cities that get their own fuel and parking landing page (for Google):
 * every place with at least 20,000 people. The 204 main cities are built at
 * deploy time, the rest on first visit (then cached).
 */
export const SEO_MIN_POPULATION = 20_000;

export const SEO_CITIES: City[] = CITIES.filter((c) => (c.population ?? 0) >= SEO_MIN_POPULATION);

const SEO_IDS = new Set(SEO_CITIES.map((c) => c.id));

export function seoCity(id: string): City | undefined {
  return SEO_IDS.has(id) ? SEO_CITIES.find((c) => c.id === id) : undefined;
}

export const PRERENDER_CITIES: City[] = CORE_CITIES.filter((c) => SEO_IDS.has(c.id));

/** The biggest cities, for the "other cities" links on each page. */
export function biggestCities(exceptId: string, count = 40): City[] {
  return SEO_CITIES.filter((c) => c.id !== exceptId)
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
    .slice(0, count);
}
