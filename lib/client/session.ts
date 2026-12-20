"use client";
// Website login (only used by the admin page). The login token is kept in
// localStorage so the admin can also try the website in Premium mode.
// Website visitors without login simply have no token.

import { useEffect, useState } from "react";
import { clearMemo } from "@/lib/client/memo";

const KEY = "fp-session";

export type Session = {
  accessToken: string;
  /** Used to get a new access token when the old one runs out (1 hour). */
  refreshToken?: string;
  expiresAt: number;
  email: string;
};

function readSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as Session | null;
  } catch {
    return null;
  }
}

/** The saved login (also when the access token already ran out). */
export function getSession(): Session | null {
  const s = readSession();
  if (!s) return null;
  if (Date.now() > s.expiresAt && !s.refreshToken) return null;
  return s;
}

/** Turns a Supabase token response into a saved session. */
export function sessionFromToken(
  data: { access_token: string; refresh_token?: string; expires_in?: number; user?: { email?: string } },
  fallbackEmail = ""
): Session {
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000 - 60_000,
    email: data.user?.email ?? fallbackEmail,
  };
}

let refreshing: Promise<Session | null> | null = null;

/** A valid access token: refreshes it with the refresh token when needed. */
async function freshSession(): Promise<Session | null> {
  const s = readSession();
  if (!s) return null;
  if (Date.now() < s.expiresAt) return s;
  if (!s.refreshToken) return null;
  refreshing ??= (async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,
        {
          method: "POST",
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh_token: s.refreshToken }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.access_token) throw new Error("refresh failed");
      const next = sessionFromToken(data, s.email);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    } catch {
      localStorage.removeItem(KEY); // logged out: back to the visitor mode
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export function saveSession(s: Session | null) {
  if (s) localStorage.setItem(KEY, JSON.stringify(s));
  else localStorage.removeItem(KEY);
  planPromise = null;
  clearMemo(); // the plan may change: forget remembered answers
}

/** fetch() that sends the login token when there is one. */
export async function apiFetch(url: string, init: RequestInit = {}) {
  const s = await freshSession();
  if (!s) return fetch(url, init);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${s.accessToken}`);
  return fetch(url, { ...init, headers });
}

export type PlanInfo = {
  plan: "normal" | "premium";
  modesActive: boolean;
  loggedIn: boolean;
  isAdmin: boolean;
  premiumUntil: string | null;
};

let planPromise: Promise<PlanInfo> | null = null;

/** Asks the server once per page load which mode we are in. */
export function loadPlan(force = false): Promise<PlanInfo> {
  if (!planPromise || force) {
    planPromise = apiFetch("/api/plan")
      .then((r) => r.json() as Promise<PlanInfo>)
      .catch(() => ({ plan: "premium", modesActive: false, loggedIn: false, isAdmin: false, premiumUntil: null }));
  }
  return planPromise;
}

/** Full plan info (null while loading). modesActive = only in the Mac app. */
export function usePlanInfo(): PlanInfo | null {
  const [info, setInfo] = useState<PlanInfo | null>(null);
  useEffect(() => {
    let alive = true;
    loadPlan().then((p) => alive && setInfo(p));
    return () => {
      alive = false;
    };
  }, []);
  return info;
}

/** A valid login token, or null when not logged in. */
export async function getAccessToken(): Promise<string | null> {
  return (await freshSession())?.accessToken ?? null;
}

/** "normal" | "premium", or null while loading. */
export function usePlan(): PlanInfo["plan"] | null {
  const [plan, setPlan] = useState<PlanInfo["plan"] | null>(null);
  useEffect(() => {
    let alive = true;
    loadPlan().then((p) => alive && setPlan(p.plan));
    return () => {
      alive = false;
    };
  }, []);
  return plan;
}
