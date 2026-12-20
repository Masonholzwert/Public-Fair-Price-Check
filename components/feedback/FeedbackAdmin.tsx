"use client";
// Admin page block: missing-city requests (counted) + all feedback messages.
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, MapPinPlus, MessageSquare, RefreshCw, Trash2, Undo2 } from "lucide-react";
import { apiFetch } from "@/lib/client/session";
import type { FeedbackEntry, FeedbackKind } from "@/lib/feedback";

const KIND_LABEL: Record<FeedbackKind, string> = {
  city: "Missing city",
  idea: "Idea",
  bug: "Bug",
  other: "Other",
};

export default function FeedbackAdmin({ cardClass }: { cardClass: string }) {
  const [entries, setEntries] = useState<FeedbackEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError(null);
    const res = await apiFetch("/api/admin/feedback").catch(() => null);
    if (!res?.ok) {
      setError("Could not load feedback. Did you run supabase/feedback.sql?");
      return;
    }
    setEntries((await res.json()).entries);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads once from the server
    load();
  }, [load]);

  // Missing cities, most requested first (open requests only)
  const cityCounts = useMemo(() => {
    const map = new Map<string, { city: string; count: number; last: string }>();
    for (const e of entries ?? []) {
      if (e.kind !== "city" || !e.city || e.done) continue;
      const key = e.city.toLowerCase();
      const item = map.get(key) ?? { city: e.city, count: 0, last: e.created_at };
      item.count += 1;
      if (e.created_at > item.last) item.last = e.created_at;
      map.set(key, item);
    }
    return [...map.values()].sort((a, b) => b.count - a.count || b.last.localeCompare(a.last));
  }, [entries]);

  async function setDone(e: FeedbackEntry, done: boolean) {
    setBusy(e.id);
    const res = await apiFetch("/api/admin/feedback", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: e.id, done }),
    }).catch(() => null);
    if (res?.ok) setEntries((l) => l?.map((x) => (x.id === e.id ? { ...x, done } : x)) ?? null);
    else setError("Saving failed. Log in again and retry.");
    setBusy(null);
  }

  // Marks all open requests for one city as done (e.g. after adding it)
  async function cityDone(city: string) {
    const list = (entries ?? []).filter(
      (e) => e.kind === "city" && !e.done && e.city?.toLowerCase() === city.toLowerCase()
    );
    for (const e of list) await setDone(e, true);
  }

  async function remove(e: FeedbackEntry) {
    if (!window.confirm("Delete this message for good?")) return;
    setBusy(e.id);
    const res = await apiFetch(`/api/admin/feedback?id=${e.id}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) setEntries((l) => l?.filter((x) => x.id !== e.id) ?? null);
    else setError("Deleting failed. Log in again and retry.");
    setBusy(null);
  }

  const shown = (entries ?? []).filter((e) => e.done === showDone);
  const openCount = (entries ?? []).filter((e) => !e.done).length;

  return (
    <>
      <section className={`${cardClass} flex flex-col gap-3`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <MapPinPlus className="size-5 text-primary" aria-hidden /> Missing cities (most asked first)
          </h2>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-sm"
          >
            <RefreshCw className="size-4" aria-hidden /> Reload
          </button>
        </div>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {entries && cityCounts.length === 0 && (
          <p className="text-sm text-slate-500">No open city requests yet.</p>
        )}
        {cityCounts.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {cityCounts.map((c) => (
              <li key={c.city} className="flex items-center justify-between gap-3 py-2">
                <span className="font-medium">{c.city}</span>
                <span className="flex items-center gap-3">
                  <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {c.count}×
                  </span>
                  <button
                    type="button"
                    onClick={() => cityDone(c.city)}
                    title="Mark all requests for this city as done (e.g. after adding it)"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                  >
                    <Check className="size-3.5" aria-hidden /> Added
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={`${cardClass} flex flex-col gap-3`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <MessageSquare className="size-5 text-primary" aria-hidden /> Feedback ({openCount} open)
          </h2>
          <div className="flex rounded-full bg-slate-100 p-1 text-sm font-semibold">
            {[false, true].map((d) => (
              <button
                key={String(d)}
                type="button"
                onClick={() => setShowDone(d)}
                className={`rounded-full px-3 py-1 ${showDone === d ? "bg-white shadow" : "text-slate-500"}`}
              >
                {d ? "Done" : "Open"}
              </button>
            ))}
          </div>
        </div>
        {entries && shown.length === 0 && <p className="text-sm text-slate-500">Nothing here.</p>}
        <ul className="divide-y divide-slate-100">
          {shown.map((e) => (
            <li key={e.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0 text-sm">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {KIND_LABEL[e.kind] ?? e.kind}
                  </span>
                  {e.city && <span className="font-semibold">{e.city}</span>}
                  <span className="text-xs text-slate-500">
                    {new Date(e.created_at).toLocaleString()} · {e.source}
                    {e.locale ? ` · ${e.locale}` : ""}
                  </span>
                </p>
                {e.message && <p className="mt-1 whitespace-pre-wrap break-words">{e.message}</p>}
                {e.email && (
                  <a href={`mailto:${e.email}`} className="mt-1 inline-block text-xs text-primary hover:underline">
                    {e.email}
                  </a>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  disabled={busy === e.id}
                  onClick={() => setDone(e, !e.done)}
                  title={e.done ? "Mark as open" : "Mark as done"}
                  className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-50"
                >
                  {e.done ? <Undo2 className="size-4" aria-hidden /> : <Check className="size-4" aria-hidden />}
                </button>
                <button
                  type="button"
                  disabled={busy === e.id}
                  onClick={() => remove(e)}
                  title="Delete"
                  className="rounded-lg border border-slate-200 p-1.5 text-red-600 disabled:opacity-50"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
