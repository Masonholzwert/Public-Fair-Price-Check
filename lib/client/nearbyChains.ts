"use client";

// Which gym chains have a studio in or near a town, built from OpenStreetMap by
// scripts/gyms/build.py into public/gyms/<cityId>.json. The fitness page shows
// only chains with a studio inside the town (Mason, 18 Dec: nearby towns "dont match the city").

import { useEffect, useState } from "react";

/** One chain near the town: studios inside the border, km to the nearest, town of that studio. */
export type NearbyChain = { inTown: number; km: number; town: string };
/** Any named gym inside the town's border, chain or independent. */
export type LocalGym = {
  name: string;
  chainId: string; // "" = independent gym
  lat: number;
  lng: number;
  address: string;
  website: string;
};
/** A place to buy or eat healthy food inside the town. */
export type FoodKind = "bio" | "farm" | "market" | "eat";
export type FoodPlace = {
  name: string;
  kind: FoodKind;
  lat: number;
  lng: number;
  address: string;
  website: string;
  km?: number; // only for places outside the town
  town?: string;
};
export type TownGyms = {
  chains: Map<string, NearbyChain>;
  gyms: LocalGym[];
  food: FoodPlace[];
  foodNear: FoodPlace[]; // closest places within 10 km, only when the town has none
};
type File = {
  chains: [string, number, number, string][];
  gyms?: [string, string, number, number, string, string][];
  food?: [string, FoodKind, number, number, string, string][];
  foodNear?: [string, FoodKind, number, number, string, string, number, string][];
};

const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : ""); // only plain web links from OSM

const cache = new Map<string, Promise<TownGyms | null>>();

/** Loads the file once per city; null if the town has no file yet. */
export function loadNearbyChains(cityId: string) {
  let p = cache.get(cityId);
  if (!p) {
    p = fetch(`/gyms/${encodeURIComponent(cityId)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<File>) : null))
      .then((f) =>
        f
          ? {
              chains: new Map(f.chains.map(([id, inTown, km, town]) => [id, { inTown, km, town }])),
              gyms: (f.gyms ?? []).map(([name, chainId, lat, lng, address, website]) => ({
                name,
                chainId,
                lat,
                lng,
                address,
                website: safeUrl(website),
              })),
              food: (f.food ?? []).map(([name, kind, lat, lng, address, website]) => ({
                name,
                kind,
                lat,
                lng,
                address,
                website: safeUrl(website),
              })),
              foodNear: (f.foodNear ?? []).map(([name, kind, lat, lng, address, website, km, town]) => ({
                name,
                kind,
                lat,
                lng,
                address,
                website: safeUrl(website),
                km,
                town: town.replace(/\s*\(.*\)$/, ""),
              })),
            }
          : null
      )
      .catch(() => null);
    cache.set(cityId, p);
  }
  return p;
}

/** undefined while loading, null without data, else the chains and gyms of the town. */
export function useNearbyChains(cityId: string) {
  const [state, setState] = useState<{ id: string; data: TownGyms | null } | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadNearbyChains(cityId).then((data) => {
      if (!cancelled) setState({ id: cityId, data });
    });
    return () => {
      cancelled = true;
    };
  }, [cityId]);
  return state?.id === cityId ? state.data : undefined;
}
