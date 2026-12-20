"use client";
// Favorites (Premium extra, Mac app first). Stored in the Supabase table
// "favorites" with the user's own login – RLS makes sure everyone only
// sees and changes their own rows.
// Google places: ONLY the id is stored, never the name (Google's terms).

import { useCallback, useEffect, useState } from "react";
import { getAccessToken } from "@/lib/client/session";

export type FavoriteKind = "restaurant" | "gym" | "fuel_station" | "activity";

export type Favorite = {
  kind: FavoriteKind;
  ref_id: string;
  label: string | null;
  city_id: string | null;
};

const URL_BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/favorites`;

async function headers(): Promise<Record<string, string> | null> {
  const token = await getAccessToken();
  if (!token) return null;
  return {
    apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export function useFavorites(kinds: FavoriteKind[], enabled: boolean) {
  const [items, setItems] = useState<Favorite[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const kindList = kinds.join(",");

  const reload = useCallback(async () => {
    const h = await headers();
    setLoggedIn(Boolean(h));
    if (!h) return setItems([]);
    const res = await fetch(
      `${URL_BASE}?select=kind,ref_id,label,city_id&kind=in.(${kindList})&order=created_at.desc`,
      { headers: h }
    ).catch(() => null);
    if (res?.ok) setItems(await res.json());
  }, [kindList]);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    Promise.resolve().then(() => {
      if (alive) reload();
    });
    return () => {
      alive = false;
    };
  }, [enabled, reload]);

  const isFavorite = (kind: FavoriteKind, refId: string) =>
    items.some((f) => f.kind === kind && f.ref_id === refId);

  async function toggle(fav: Favorite & { lat?: number; lng?: number }) {
    const h = await headers();
    if (!h) return;
    const on = isFavorite(fav.kind, fav.ref_id);
    if (on) {
      setItems((list) => list.filter((f) => !(f.kind === fav.kind && f.ref_id === fav.ref_id)));
      const res = await fetch(
        `${URL_BASE}?kind=eq.${fav.kind}&ref_id=eq.${encodeURIComponent(fav.ref_id)}`,
        { method: "DELETE", headers: h }
      ).catch(() => null);
      if (!res?.ok) await reload(); // failed: show the real list again
    } else {
      // Google: never store the name
      const label = fav.ref_id.startsWith("google-") ? null : fav.label;
      setItems((list) => [{ ...fav, label }, ...list]);
      const res = await fetch(URL_BASE, {
        method: "POST",
        headers: { ...h, Prefer: "return=minimal" },
        body: JSON.stringify({
          kind: fav.kind,
          ref_id: fav.ref_id,
          label,
          city_id: fav.city_id,
          lat: fav.lat ?? null,
          lng: fav.lng ?? null,
        }),
      }).catch(() => null);
      // 409 = already saved (e.g. in another window): that's fine
      if (!res?.ok && res?.status !== 409) await reload();
    }
  }

  return { items, loggedIn, isFavorite, toggle, reload };
}
