"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, ChevronUp, MapPin, MapPinned, Search } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import { pickableCities, pickerGroups, stateNameOf } from "@/lib/cities";
import { useIsMacApp } from "@/lib/client/macApp";
import MissingCityLink from "@/components/feedback/MissingCityLink";

/** Box shown at the start of every visit: choose your city. */
export default function CityWelcome() {
  const t = useTranslations("welcome");
  const locale = useLocale() as "de" | "en";
  const format = useFormatter();
  const { city, hasChosen, hasSavedCity, setCityId } = useCity();
  const [query, setQuery] = useState("");
  const inMacApp = useIsMacApp(); // kept for NEW_CITIES_ROLLOUT = "mac"
  // States whose full list (main cities + small towns) is open
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [toFeedback, setToFeedback] = useState(false); // hide while going to the feedback page

  // No search: main cities grouped by state. Search: all ~3,300 towns, best match first.
  const deferredQuery = useDeferredValue(query);
  const { groups, hiddenTowns, searching } = useMemo(
    () => pickerGroups(pickableCities(inMacApp), deferredQuery, locale),
    [deferredQuery, locale, inMacApp]
  );
  // Same cities as one flat list, in the order they are shown
  const cities = groups.flatMap((g) => g.cities);

  if (hasChosen || toFeedback) return null;

  const shown = (g: (typeof groups)[number]) => (g.all && expanded.has(g.id) ? g.all : g.cities);
  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Enter picks the first city in the list
  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cities[0]) setCityId(cities[0].id);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-welcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/15 px-4 py-[max(1rem,env(safe-area-inset-top))] backdrop-blur-md"
    >
      {/* Solid white card, no own backdrop blur: iPhone Safari draws a blur
          inside a blurred overlay as a grey, washed-out box. dvh keeps the
          card inside the visible screen when Safari's bars are showing. */}
      <div className="flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col rounded-card border border-white/80 bg-surface p-5 shadow-card sm:p-6">
        <p className="text-center text-sm font-semibold text-primary">Preisotter</p>
        <h2 id="city-welcome-title" className="mt-1 text-center text-2xl font-bold tracking-tight">
          {t("title")}
        </h2>
        <p className="mt-2 text-center text-sm text-muted">{t("intro")}</p>

        {/* Returning visitor: one click to continue with the last city */}
        {hasSavedCity && (
          <>
            <button
              type="button"
              onClick={() => setCityId(city.id)}
              className="gloss-primary mt-5 flex w-full shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white transition hover:brightness-105 active:scale-[0.98]"
            >
              {t("continue", { city: city.name[locale] })}
              <ArrowRight className="size-4" aria-hidden />
            </button>
            <p className="mt-4 text-center text-xs text-muted">{t("orChoose")}</p>
          </>
        )}

        {/* Search field: the whole box gets the green ring when focused */}
        <form
          onSubmit={onSubmit}
          className={`${hasSavedCity ? "mt-2" : "mt-5"} flex shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30`}
        >
          <Search className="size-5 shrink-0 text-muted" aria-hidden />
          <input
            autoFocus={!hasSavedCity}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search")}
            aria-label={t("search")}
            autoComplete="off"
            className="w-full bg-transparent py-3"
            style={{ outline: "none", boxShadow: "none" }}
          />
        </form>

        {/* City list grouped by state: state heading, then each city in its own white rounded box */}
        <div className="-mx-1 mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-1">
          {groups.map((g) => (
            <section key={g.id} aria-label={g.name[locale]}>
              <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted">
                {g.name[locale]}
              </h3>
              <ul className="space-y-2">
                {shown(g).map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setCityId(c.id)}
                      className="flex w-full items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-left font-medium shadow-sm transition hover:border-primary hover:bg-primary-soft"
                    >
                      <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                      {c.name[locale]}
                      {searching && (
                        <span className="ml-auto text-xs font-normal text-muted">
                          {stateNameOf(c.id, locale)}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
              {g.all && g.all.length > g.cities.length && (
                <button
                  type="button"
                  onClick={() => toggle(g.id)}
                  aria-expanded={expanded.has(g.id)}
                  className={`group mt-2 flex w-full items-center gap-2 rounded-xl border px-4 py-3 text-sm text-left font-semibold transition active:scale-[0.98] ${
                    expanded.has(g.id)
                      ? "border-border bg-surface text-muted hover:text-primary"
                      : "border-primary/25 bg-primary-soft text-primary hover:border-primary hover:shadow-sm"
                  }`}
                >
                  {expanded.has(g.id) ? (
                    <>
                      <ChevronUp className="size-4 shrink-0" aria-hidden />
                      <span className="flex-1">{t("showFewerPlaces")}</span>
                    </>
                  ) : (
                    <>
                      <MapPinned className="size-4 shrink-0" aria-hidden />
                      <span className="flex-1">{t("showAllPlaces", { state: g.name[locale] })}</span>
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold tabular-nums text-white">
                        {format.number(g.all.length)}
                      </span>
                      <ChevronDown className="size-4 shrink-0 transition group-hover:translate-y-0.5" aria-hidden />
                    </>
                  )}
                </button>
              )}
            </section>
          ))}
          {cities.length === 0 && (
            <p className="text-center text-sm text-muted">{t("noResults")}</p>
          )}
          {/* Inside the scroll area so the list keeps its room on short phone screens */}
          {hiddenTowns > 0 && (
            <p className="px-2 pb-1 text-center text-xs text-muted">
              {t("moreTownsHint", { count: hiddenTowns })}
            </p>
          )}
        </div>


        <MissingCityLink
          query={cities.length === 0 ? query : ""}
          onClick={() => setToFeedback(true)}
          className="mt-3 shrink-0"
        />
      </div>
    </div>
  );
}