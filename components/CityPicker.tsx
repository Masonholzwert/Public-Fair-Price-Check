"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, MapPin, MapPinned, Search } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { pickableCities, pickerGroups, stateNameOf, type City } from "@/lib/cities";
import { useIsMacApp } from "@/lib/client/macApp";
import { useCity } from "@/components/CityProvider";
import MissingCityLink from "@/components/feedback/MissingCityLink";

/** Top-bar button showing the current city; opens a searchable city list. */
export default function CityPicker() {
  const t = useTranslations("common");
  const locale = useLocale() as "de" | "en";
  const format = useFormatter();
  const { city, setCityId } = useCity();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  // States whose full list (main cities + small towns) is open
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const inMacApp = useIsMacApp(); // kept for NEW_CITIES_ROLLOUT = "mac"

  const nameOf = (c: City) => c.name[locale];

  // Close the panel when clicking outside it or pressing Escape.
  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // No search: main cities grouped by state. Search: all ~3,300 towns, best match first.
  const deferredQuery = useDeferredValue(query);
  const { groups, hiddenTowns, searching } = useMemo(
    () => pickerGroups(pickableCities(inMacApp), deferredQuery, locale),
    [inMacApp, deferredQuery, locale]
  );
  const matches = groups.flatMap((g) => g.cities);
  const shown = (g: (typeof groups)[number]) => (g.all && expanded.has(g.id) ? g.all : g.cities);
  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function choose(id: string) {
    setCityId(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={boxRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex min-w-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm font-medium transition hover:bg-primary-soft"
      >
        <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
        <span className="max-w-[7.5rem] truncate sm:max-w-[14rem]">{nameOf(city)}</span>
        <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden />
      </button>

      {open && (
        <div className="absolute left-0 z-30 mt-2 w-64 rounded-2xl border border-border bg-surface p-2 shadow-lg">
          <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2">
            <Search className="size-4 text-muted" aria-hidden />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchCity")}
              aria-label={t("searchCity")}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <ul role="listbox" className="mt-2 max-h-80 overflow-y-auto">
            {groups.map((g) => (
              <li key={g.id} role="presentation">
                <p className="sticky top-0 z-10 bg-surface px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  {g.name[locale]}
                </p>
                <ul role="group" aria-label={g.name[locale]}>
                  {shown(g).map((c) => {
                    const active = c.id === city.id;
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => choose(c.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm ${
                            active ? "bg-primary-soft font-medium text-primary" : "hover:bg-primary-soft"
                          }`}
                        >
                          <span>
                            {nameOf(c)}
                            {searching && (
                              <span className="ml-1.5 text-xs font-normal text-muted">
                                {stateNameOf(c.id, locale)}
                              </span>
                            )}
                          </span>
                          {active && <Check className="size-4 shrink-0" aria-hidden />}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {g.all && g.all.length > g.cities.length && (
                  <button
                    type="button"
                    onClick={() => toggle(g.id)}
                    aria-expanded={expanded.has(g.id)}
                    className={`group mt-2 flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-xs text-left font-semibold transition active:scale-[0.98] ${
                    expanded.has(g.id)
                      ? "border-border bg-surface text-muted hover:text-primary"
                      : "border-primary/25 bg-primary-soft text-primary hover:border-primary hover:shadow-sm"
                  }`}
                >
                  {expanded.has(g.id) ? (
                    <>
                      <ChevronUp className="size-3.5 shrink-0" aria-hidden />
                      <span className="flex-1">{t("showFewerPlaces")}</span>
                    </>
                  ) : (
                    <>
                      <MapPinned className="size-3.5 shrink-0" aria-hidden />
                      <span className="flex-1">{t("showAllPlaces", { state: g.name[locale] })}</span>
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                        {format.number(g.all.length)}
                      </span>
                      <ChevronDown className="size-3.5 shrink-0 transition group-hover:translate-y-0.5" aria-hidden />
                    </>
                  )}
                </button>
                )}
              </li>
            ))}
            {matches.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted">{t("noCityFound")}</li>
            )}
            {hiddenTowns > 0 && (
              <li className="px-3 py-2 text-xs text-muted">
                {t("moreTownsHint", { count: hiddenTowns })}
              </li>
            )}
          </ul>
          <MissingCityLink
            query={matches.length === 0 ? query : ""}
            onClick={() => {
              setOpen(false);
              setQuery("");
            }}
            className="mt-1 border-t border-border pt-2"
          />
        </div>
      )}
    </div>
  );
}