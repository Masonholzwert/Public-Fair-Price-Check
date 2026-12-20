"use client";

// The shops inside a town's border, built from OpenStreetMap by
// scripts/shops/build.py into public/shops/<cityId>.json (shopping page).

import { useEffect, useState } from "react";
import type { ShopKind } from "@/lib/data/shopping";

export type Shop = {
  name: string;
  kind: ShopKind;
  chainId: string; // "" = independent shop
  lat: number;
  lng: number;
  address: string;
  website: string;
};
export type TownShops = { shops: Shop[]; counts: Partial<Record<ShopKind, number>> };
type File = {
  shops: [string, ShopKind, string, number, number, string, string][];
  counts: Partial<Record<ShopKind, number>>;
};

const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : ""); // only plain web links from OSM
const cache = new Map<string, Promise<TownShops | null>>();

/** Loads the file once per city; null if the town has no file yet. */
export function loadTownShops(cityId: string) {
  let p = cache.get(cityId);
  if (!p) {
    p = fetch(`/shops/${encodeURIComponent(cityId)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<File>) : null))
      .then((f) =>
        f
          ? {
              shops: f.shops.map(([name, kind, chainId, lat, lng, address, website]) => ({
                name,
                kind,
                chainId,
                lat,
                lng,
                address,
                website: safeUrl(website),
              })),
              counts: f.counts ?? {},
            }
          : null
      )
      .catch(() => null);
    cache.set(cityId, p);
  }
  return p;
}

/** undefined while loading, null without data, else the shops of the town. */
export function useTownShops(cityId: string) {
  const [state, setState] = useState<{ id: string; data: TownShops | null } | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadTownShops(cityId).then((data) => {
      if (!cancelled) setState({ id: cityId, data });
    });
    return () => {
      cancelled = true;
    };
  }, [cityId]);
  return state?.id === cityId ? state.data : undefined;
}
