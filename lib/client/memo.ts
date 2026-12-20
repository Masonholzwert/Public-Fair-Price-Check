"use client";

import { apiFetch } from "@/lib/client/session";

/**
 * Remembers API answers in the browser tab for a short time (memory only,
 * nothing is saved to disk). Saves paid calls when the user switches the
 * radius back and forth, goes back to a search, or opens a place again
 * (details page -> compare -> details).
 *
 * - Same request twice at the same time: only one network call.
 * - Only successful answers (HTTP 200) are remembered.
 * - Cleared on login/logout (the plan can change then).
 */

const TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ENTRIES = 40;

type Entry = { at: number; status: number; data: unknown };

const done = new Map<string, Entry>();
const running = new Map<string, Promise<Entry>>();

export function clearMemo() {
  done.clear();
  running.clear();
}

/**
 * Like `fetch(url).then(r => r.json())`, but returns a remembered answer
 * when there is a fresh one. `load` does the real request.
 */
export async function memoJson(
  key: string,
  load: () => Promise<Response>
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const hit = done.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) {
    return { ok: true, status: hit.status, data: hit.data };
  }
  if (hit) done.delete(key);

  let job = running.get(key);
  if (!job) {
    job = (async () => {
      const res = await load();
      const data = await res.json().catch(() => ({}));
      return { at: Date.now(), status: res.status, data };
    })();
    running.set(key, job);
    job
      .then((entry) => {
        if (entry.status === 200) {
          done.set(key, entry);
          // Forget the oldest answers when there are too many
          while (done.size > MAX_ENTRIES) {
            const oldest = done.keys().next().value;
            if (oldest === undefined) break;
            done.delete(oldest);
          }
        }
      })
      .catch(() => {})
      .finally(() => running.delete(key));
  }

  const entry = await job;
  return { ok: entry.status >= 200 && entry.status < 300, status: entry.status, data: entry.data };
}

/* ---------- Ready-made helpers for the places API ---------- */


/** Full place details (details page, compare page). */
export function placeDetails(id: string, locale: string) {
  const url = `/api/places/${encodeURIComponent(id)}?lang=${locale}`;
  return memoJson(`place:${url}`, () => apiFetch(url));
}

/** Only the name of a place (favorites strip): much cheaper for Google. */
export function placeName(id: string, locale: string) {
  const url = `/api/places/${encodeURIComponent(id)}?lang=${locale}&fields=name`;
  return memoJson(`place:${url}`, () => apiFetch(url));
}

/** Restaurant or gym search around a point. */
export function placesSearch(url: string, init?: RequestInit) {
  return memoJson(`search:${url}`, () => apiFetch(url, init));
}
