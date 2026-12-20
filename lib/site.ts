// The site's public name and address in ONE place.
//
// Canonical links, sitemap.xml, robots.txt, the share image and the
// OpenStreetMap User-Agent all use SITE_URL.
//
// NEXT_PUBLIC_SITE_URL (Vercel) overrides the default. Old addresses that now
// redirect to Preisotter (preis-blick.com, the vercel.app host) are ignored,
// so a leftover env value can't point Google at a redirecting domain.

export const SITE_NAME = "Preisotter";

/** Where the site lives since the rename (19 Dec 2026). */
const DEFAULT_SITE_URL = "https://www.preisotter.com";

/** Hosts that only redirect to the main domain now. */
const OLD_HOSTS = ["preis-blick.com", "www.preis-blick.com", "your-app.vercel.app"];

function fromEnv(): string | null {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return OLD_HOSTS.includes(url.hostname) ? null : url.origin;
  } catch {
    return null;
  }
}

/** Public base URL without a trailing slash. */
export const SITE_URL: string = fromEnv() ?? DEFAULT_SITE_URL;

/** Base URL for sitemap/robots; localhost while developing. */
export const SITE_BASE = process.env.NODE_ENV === "development" ? "http://localhost:3000" : SITE_URL;
