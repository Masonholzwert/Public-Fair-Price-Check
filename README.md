# Preisotter

Are you paying a fair price? Check taxi, fuel and everyday prices in Frankfurt — in German and English, installable as a PWA, no login needed.

Phase 1 MVP of the plan "Preisotter – Implementation Plan (Germany)".

## Features

- **Price check** (`/de/price-check`) — ~50 seeded Frankfurt items (coffee, Apfelwein, Currywurst, Glühwein…) across 5 zones. Enter a price, get a rating: fair / a bit high / above normal for the area, with the typical range.
- **Taxi check** (`/de/taxi`) — expected fare from route distance × the official Frankfurt tariff (base € 4.00 + € 2.40/km, waiting € 38/h).
- **Fuel check** (`/de/fuel`) — the 10 nearest stations with live Tankerkönig prices, cheapest highlighted. Asks for GPS consent first; prices are cached server-side for a few minutes.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in keys (see below)
npm run dev
```

Open http://localhost:3000 — it redirects to `/de` (switch to English in the header).

Run the unit tests (rating rule, taxi fare math) with `npm test`.

### API keys (`.env.local`)

| Key | Needed for | Where to get it |
| --- | --- | --- |
| `TANKERKOENIG_API_KEY` | Fuel check (shows a setup notice without it) | https://creativecommons.tankerkoenig.de — free |
| `ORS_API_KEY` | Better geocoding/routing for the taxi check | https://openrouteservice.org — free tier. Optional: without it, Photon + the public OSRM demo server are used (development only). |

### Supabase (Phase 2 — not wired up yet)

Create a project in the **EU (Frankfurt)** region, then run `supabase/schema.sql`, `supabase/seed.sql` and `supabase/nightly.sql` in the SQL editor (the last one contains the nightly reference-price recalculation; schedule it with pg_cron as noted in the file). Reference prices currently come from bundled seed data (`lib/data/`); the swap point is `lib/pricing.ts`.

Regenerate the seed SQL after editing `lib/data/*`:

```bash
node scripts/generate-seed.ts > supabase/seed.sql
```

## Before a public launch

- Fill in your real name/address in `app/[locale]/impressum/page.tsx` (§ 5 DDG).
- Have `app/[locale]/datenschutz/page.tsx` reviewed — it's a starting point, not legal advice.
- Verify the taxi tariff in `lib/data/taxi-tariff.ts` against the city's official Taxenordnung.
- Vercel's free hobby plan limits commercial use — switch plans before earning money.

## Project layout

```
app/[locale]/        pages (home, price-check, taxi, fuel, impressum, datenschutz)
app/api/             rate, taxi, fuel route handlers (API keys stay on the server)
components/          client components (forms, fuel finder, locale switcher)
i18n/ + proxy.ts     next-intl routing (de/en)
lib/data/            Frankfurt seed data: items, zones, taxi tariff
lib/pricing.ts       reference prices + rating rule (single swap point for Supabase)
lib/geo.ts           geocoding/routing providers (ORS, Photon, OSRM) in one module
lib/fuel.ts          Tankerkönig client with server-side caching
supabase/            schema.sql + generated seed.sql for Phase 2
```
