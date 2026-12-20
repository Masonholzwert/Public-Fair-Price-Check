"use client";

import { useState } from "react";
import { ArrowRight, Clock, ExternalLink } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import CityCardCalculator from "@/components/CityCardCalculator";
import OsmSights from "@/components/OsmSights";
import { useFeature } from "@/lib/client/macApp";
import { getActivities, type Activity, type ActivityCategory } from "@/lib/data/activities";

type Filter = "all" | "free" | "paid" | ActivityCategory;

export default function ActivitiesGuide() {
  const t = useTranslations("activities");
  const format = useFormatter();
  const locale = useLocale() as "de" | "en";
  const { city } = useCity();
  const [filter, setFilter] = useState<Filter>("all");
  // Free/paid labels + opening hours (Mac app first, FEATURES.activityExtras)
  const extras = useFeature("activityExtras");

  const cityName = city.name[locale];
  const data = getActivities(city.id);

  // Shows €9 instead of €9.00, but €4.50 stays €4.50
  const eur = (value: number) =>
    format.number(value, {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    });

  // The price text for one activity
  const priceText = (a: Activity) => {
    if (a.price === null) return t("priceOnSite");
    if (a.price === 0) return t("free");
    if (a.priceMax !== undefined) return `${eur(a.price)} – ${eur(a.priceMax)}`;
    if (a.priceFrom) return t("from", { price: eur(a.price) });
    return eur(a.price);
  };

  // No hand-made list: sights from OpenStreetMap (all ~3,100 small towns and municipalities)
  if (!data) return <OsmSights city={city} cityName={cityName} />;

  // Only show filter buttons for categories this city actually has
  const categories = Array.from(new Set(data.activities.map((a) => a.category)));
  const filters: Filter[] = extras ? ["all", "free", "paid", ...categories] : ["all", "free", ...categories];

  const visible = data.activities.filter((a) => {
    if (filter === "all") return true;
    if (filter === "free") return a.price === 0;
    if (filter === "paid") return a.price !== 0;
    return a.category === filter;
  });

  return (
    <div className="space-y-4">
      <p className="text-muted">{t("intro", { city: cityName })}</p>

      {/* Filter buttons */}
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
              filter === f ? "gloss-primary text-white" : "glass shadow-card"
            }`}
          >
            {t(`filter.${f}`)}
          </button>
        ))}
      </div>

      {/* Activity list */}
      <ul className="space-y-3">
        {visible.map((a) => {
          const mapsUrl =
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent(`${a.name}, ${cityName}`);
          return (
            <li key={a.id} className="glass rounded-card p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">{a.name}</p>
                <p
                  className={`shrink-0 text-right font-semibold ${
                    a.price === 0 ? "text-fair" : a.price === null ? "text-sm text-muted" : ""
                  }`}
                >
                  {priceText(a)}
                </p>
              </div>
              {extras && (
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      a.price === 0
                        ? "bg-fair/15 text-fair"
                        : a.price === null
                          ? "bg-slate-100 text-slate-600"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {a.price === 0 ? t("label.free") : a.price === null ? t("label.entry") : t("label.paid")}
                  </span>
                  <span className="flex items-center gap-1 text-muted">
                    <Clock className="size-3.5" aria-hidden />
                    {a.hours ? a.hours[locale] : t("hoursCheck")}
                  </span>
                </div>
              )}
              <p className="mt-1 text-sm text-muted">{a.desc[locale]}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary underline"
                >
                  {t("openMaps")}
                  <ArrowRight className="size-4" aria-hidden />
                </a>
                {a.url && (
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary underline"
                  >
                    {t("website")}
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <CityCardCalculator data={data} cityId={city.id} />

      {/* Typical prices */}
      {data.typicalPrices.length > 0 && (
        <div className="glass rounded-card p-5 shadow-card">
          <p className="font-semibold">{t("typicalTitle", { city: cityName })}</p>
          <ul className="mt-3 divide-y divide-border">
            {data.typicalPrices.map((p) => (
              <li key={p.label.en} className="flex justify-between py-2 text-sm">
                <span>{p.label[locale]}</span>
                <span className="font-semibold">
                  {eur(p.min)} – {eur(p.max)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">{t("typicalNote")}</p>
        </div>
      )}

      <p className="text-xs text-muted">
        {t("disclaimer", {
          date: format.dateTime(new Date(data.validFrom), { dateStyle: "medium" }),
        })}
      </p>
    </div>
  );
}