"use client";
// Today's fuel price curve (Mac app first, FEATURES.fuelExtras).
// Tankerkönig's free API has no price history, so we keep our OWN history:
// every time the fuel tab loads the city-center list, the cheapest open
// price is saved in this browser (localStorage). Nothing is sent anywhere.

import { useSyncExternalStore } from "react";

export type DayPoint = { min: number; e5: number | null; e10: number | null; diesel: number | null };
type Store = { date: string; cities: Record<string, DayPoint[]> };

const KEY = "fair-price-fuel-day-v1";
const EVENT = "fair-price-fuel-day";

const today = () => new Date().toLocaleDateString("sv-SE"); // 2026-12-10

function read(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Store | null;
    if (s && s.date === today()) return s;
  } catch {}
  return { date: today(), cities: {} };
}

type PriceRow = { isOpen: boolean; e5: number | null; e10: number | null; diesel: number | null };

/** Save the cheapest open prices of this check (max. one point per 10 minutes). */
export function recordFuelCheck(cityId: string, stations: PriceRow[]) {
  const open = stations.filter((s) => s.isOpen);
  if (open.length === 0) return;
  const cheapest = (k: "e5" | "e10" | "diesel") => {
    const v = open.map((s) => s[k]).filter((x): x is number => x !== null);
    return v.length ? Math.min(...v) : null;
  };
  const now = new Date();
  const point: DayPoint = {
    min: now.getHours() * 60 + now.getMinutes(),
    e5: cheapest("e5"),
    e10: cheapest("e10"),
    diesel: cheapest("diesel"),
  };
  const store = read();
  const list = store.cities[cityId] ?? [];
  const last = list[list.length - 1];
  if (last && point.min - last.min < 10) list[list.length - 1] = point;
  else list.push(point);
  store.cities[cityId] = list.slice(-100);
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
    cachedRaw = null;
    window.dispatchEvent(new Event(EVENT));
  } catch {}
}

let cachedRaw: string | null = null;
let cachedPoints: Record<string, DayPoint[]> = {};
const EMPTY: DayPoint[] = [];

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Today's saved points for a city (empty on the server). */
export function useFuelDay(cityId: string): DayPoint[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      const raw = localStorage.getItem(KEY);
      if (raw !== cachedRaw) {
        cachedRaw = raw;
        cachedPoints = read().cities;
      }
      return cachedPoints[cityId] ?? EMPTY;
    },
    () => EMPTY
  );
}
