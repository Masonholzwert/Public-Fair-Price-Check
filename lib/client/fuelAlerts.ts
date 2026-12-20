"use client";
// Fuel price alerts (Premium extra, Mac app first). Stored in Supabase
// table fuel_alerts with the user's own login (RLS: own rows only).

import { useCallback, useEffect, useState } from "react";
import { getAccessToken } from "@/lib/client/session";

export type FuelType = "e5" | "e10" | "diesel";

export type FuelAlert = {
  id: string;
  station_id: string;
  station_label: string | null;
  fuel_type: FuelType;
  target_price: number;
  last_notified_at: string | null;
};

const BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/fuel_alerts`;
const CHANGED = "fp-fuel-alerts-changed";

async function headers(): Promise<Record<string, string> | null> {
  const token = await getAccessToken();
  if (!token) return null;
  return {
    apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function listAlerts(): Promise<FuelAlert[] | null> {
  const h = await headers();
  if (!h) return null;
  const res = await fetch(
    `${BASE}?select=id,station_id,station_label,fuel_type,target_price,last_notified_at&order=created_at`,
    { headers: h }
  ).catch(() => null);
  return res?.ok ? ((await res.json()) as FuelAlert[]) : [];
}

export async function addAlert(a: {
  station_id: string;
  station_label: string;
  fuel_type: FuelType;
  target_price: number;
}): Promise<boolean> {
  const h = await headers();
  if (!h) return false;
  const res = await fetch(`${BASE}?on_conflict=user_id,station_id,fuel_type`, {
    method: "POST",
    headers: { ...h, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ ...a, last_notified_at: null }),
  }).catch(() => null);
  window.dispatchEvent(new Event(CHANGED));
  return Boolean(res?.ok);
}

export async function removeAlert(id: string) {
  const h = await headers();
  if (!h) return;
  await fetch(`${BASE}?id=eq.${id}`, { method: "DELETE", headers: h }).catch(() => null);
  window.dispatchEvent(new Event(CHANGED));
}

export async function markNotified(id: string) {
  const h = await headers();
  if (!h) return;
  await fetch(`${BASE}?id=eq.${id}`, {
    method: "PATCH",
    headers: { ...h, Prefer: "return=minimal" },
    body: JSON.stringify({ last_notified_at: new Date().toISOString() }),
  }).catch(() => null);
}

/** Alerts of the logged-in user; null = not logged in. Updates live. */
export function useFuelAlerts(enabled: boolean) {
  const [alerts, setAlerts] = useState<FuelAlert[] | null>(null);
  const reload = useCallback(async () => setAlerts(await listAlerts()), []);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const run = () => {
      listAlerts().then((a) => alive && setAlerts(a));
    };
    Promise.resolve().then(run);
    window.addEventListener(CHANGED, run);
    return () => {
      alive = false;
      window.removeEventListener(CHANGED, run);
    };
  }, [enabled]);
  return { alerts, reload };
}
