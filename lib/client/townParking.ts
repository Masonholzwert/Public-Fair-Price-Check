"use client";

// The car parks inside a town's border, built from OpenStreetMap by
// scripts/parking/build.py into public/parking/<cityId>.json (parking page).

import { useEffect, useState } from "react";
import type { PaidSigns, ParkKind } from "@/lib/data/parking";

export type CarPark = {
  name: string; // "" = unnamed car park
  kind: ParkKind;
  lat: number;
  lng: number;
  address: string;
  capacity: number; // 0 = unknown
  fee: "yes" | "no" | "";
  charge: string; // OSM charge text, e.g. "1.50 EUR/hour"
  hours: string; // OSM opening_hours
  maxstay: string;
  operator: string;
  website: string;
  disabled: number; // spaces for disabled people (1 = some, count unknown)
  charging: number; // spaces with an EV charger
  maxheight: string;
  type: "m" | "u" | "r" | "s" | "";
};
export type TownParking = {
  parks: CarPark[];
  counts: Partial<Record<ParkKind, number>>;
  spaces: Partial<Record<ParkKind, number>>;
  /** Signs of paid parking in town (paid car parks, ticket machines, paid streets). */
  paid: PaidSigns;
};
type Row = [
  string, ParkKind, number, number, string, number, string, string,
  string, string, string, string, number, number, string, string,
];
type File = { parks: Row[]; counts: TownParking["counts"]; spaces?: TownParking["spaces"]; paid?: PaidSigns };

const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : ""); // only plain web links from OSM
const cache = new Map<string, Promise<TownParking | null>>();

export function rowToPark(r: Row): CarPark {
  const [name, kind, lat, lng, address, capacity, fee, charge, hours, maxstay, operator, website, disabled, charging, maxheight, type] = r;
  return {
    name,
    kind,
    lat,
    lng,
    address,
    capacity,
    fee: fee === "yes" || fee === "no" ? fee : "",
    charge,
    hours,
    maxstay,
    operator,
    website: safeUrl(website),
    disabled,
    charging,
    maxheight,
    type: (["m", "u", "r", "s"].includes(type) ? type : "") as CarPark["type"],
  };
}

/** Loads the file once per city; null if the town has no file yet. */
export function loadTownParking(cityId: string) {
  let p = cache.get(cityId);
  if (!p) {
    p = fetch(`/parking/${encodeURIComponent(cityId)}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<File>) : null))
      .then((f) =>
        f
          ? { parks: f.parks.map(rowToPark), counts: f.counts ?? {}, spaces: f.spaces ?? {}, paid: f.paid ?? {} }
          : null
      )
      .catch(() => null);
    cache.set(cityId, p);
  }
  return p;
}

/** undefined while loading, null without data, else the car parks of the town. */
export function useTownParking(cityId: string) {
  const [state, setState] = useState<{ id: string; data: TownParking | null } | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadTownParking(cityId).then((data) => {
      if (!cancelled) setState({ id: cityId, data });
    });
    return () => {
      cancelled = true;
    };
  }, [cityId]);
  return state?.id === cityId ? state.data : undefined;
}
