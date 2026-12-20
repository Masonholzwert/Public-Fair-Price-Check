import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { CITIES } from "@/lib/cities";
import { TAXI_TARIFFS } from "@/lib/data/taxi-tariff";
import { TRANSIT } from "@/lib/data/transit";
import { SITE_BASE as BASE } from "@/lib/site";
import { SEO_CITIES } from "@/lib/seoCities";


// Main pages (the price check is hidden, so it's not listed)
const MAIN_ROUTES = [
  "",
  "/taxi",
  "/fuel",
  "/search",
  "/transit",
  "/activities",
  "/fitness",
  "/shopping",
  "/parking",
  "/impressum",
  "/datenschutz",
  "/support",
  "/delete-account",
];

// One page per city, only for cities that have data
const CITY_ROUTES = [
  ...CITIES.filter((c) => TAXI_TARIFFS[c.id]).map((c) => `/taxi/${c.id}`),
  ...CITIES.filter((c) => TRANSIT[c.id]).map((c) => `/transit/${c.id}`),
  ...SEO_CITIES.map((c) => `/fuel/${c.id}`),
  ...SEO_CITIES.map((c) => `/parking/${c.id}`),
];

// One sitemap entry per page, with links to both language versions
function entry(
  route: string,
  priority: number
): MetadataRoute.Sitemap[number] {
  return {
    url: `${BASE}/${routing.defaultLocale}${route}`,
    changeFrequency: "weekly",
    priority,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((locale) => [locale, `${BASE}/${locale}${route}`])
      ),
    },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...MAIN_ROUTES.map((route) => entry(route, route === "" ? 1 : 0.8)),
    ...CITY_ROUTES.map((route) => entry(route, 0.6)),
  ];
}