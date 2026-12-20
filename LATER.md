# LATER – what you still need to set up

The app runs completely without keys (demo restaurants, Photon
geocoding, OpenStreetMap tiles, Tankerkönig demo key). Each item below
unlocks real data. Set every variable locally in `.env.local` AND in
Vercel → Settings → Environment Variables, then redeploy.

- [ ] **Real Tankerkönig key** – live fuel prices without demo limits.
      Where: https://creativecommons.tankerkoenig.de (registration is
      reviewed manually, can take a few days).
      Env: `TANKERKOENIG_API_KEY`.
      Effect: the fuel check works reliably for real traffic; the demo
      key is only meant for testing.

- [ ] **OpenRouteService key** – better geocoding and taxi routing.
      Where: https://openrouteservice.org (free tier).
      Env: `ORS_API_KEY`.
      Effect: address autocomplete and the taxi check switch from
      Photon/OSRM demo servers (not meant for production load) to ORS.

- [ ] **Google Places API key** – real restaurants, ratings, reviews,
      photos.
      Where: Google Cloud Console; needs a billing account. Enable
      "Places API (New)". IMPORTANT: set a budget alert and API quotas
      BEFORE enabling, and restrict the key to the Places API.
      Env: `GOOGLE_PLACES_API_KEY` and `PLACES_PROVIDER=google`.
      Effect: restaurant search/details/comparison show Google data with
      photos and reviews. Until then `PLACES_PROVIDER=osm` gives real
      restaurant names from OpenStreetMap (no ratings/photos), and the
      default `demo` shows fictional examples.

- [ ] **Map tile provider** – required before heavier public traffic.
      The default OpenStreetMap tile server is fine for development but
      not for production load (OSM tile usage policy).
      Where: e.g. https://www.maptiler.com (free tier) or another
      provider.
      Env: `NEXT_PUBLIC_MAP_TILE_URL`, e.g.
      `https://api.maptiler.com/maps/streets/{z}/{x}/{y}.png?key=YOUR_KEY`.
      Effect: the search-page map loads tiles from your provider;
      keep/adjust the attribution the provider requires.

- [ ] **Supabase project** (if not done yet) – price submissions & auth
      (Phase 2). Create the project in the EU (Frankfurt) region, apply
      `supabase/schema.sql`, `seed.sql` and `nightly.sql`.
      Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

- [ ] **Add every variable in Vercel** → Project → Settings →
      Environment Variables (Production + Preview), then redeploy.

- [ ] **Verify attribution and terms before public launch**:
      - Tankerkönig: "Data: Tankerkönig.de, CC BY 4.0" link is shown
        (fuel page and search page) – keep it visible.
      - OpenStreetMap: "© OpenStreetMap contributors" on the map and
        ODbL note on OSM restaurant results – keep them visible.
      - Google: verify against the current Google Maps Platform terms
        that Places content is not shown on the Leaflet map (the app
        already hides those markers and links to Google Maps instead),
        that Google attribution is shown, and that no place content is
        stored (the app only puts place IDs in URLs).

- [ ] **Update the privacy policy** (`app/[locale]/datenschutz/page.tsx`)
      with the new services: Photon/OpenRouteService (address search),
      Overpass/OpenStreetMap (restaurants, map tiles), Google Places
      (restaurants, once enabled), and your tile provider.

- [ ] **Impressum**: fill in the real name, address and e-mail in
      `app/[locale]/impressum/page.tsx` (§ 5 DDG) – still open from
      Phase 1.

## Bring from the app to the website
- Fuel: pump-style prices (1,72⁹), summary bar (cheapest / average / stations), "Cheapest" badge, "+1 ct" difference, open stations first, closed ones faded, nicer address spelling
- Fuel: Super Plus tab (estimate = E5 + 8 ct, clearly marked)
- Home: hero banner + 2-column tile grid
