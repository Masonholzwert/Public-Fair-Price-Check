"use client";

import { useSyncExternalStore } from "react";
import { CarFront, Clock, ExternalLink, Footprints, TramFront, CarTaxiFront, Trophy } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { getTransit } from "@/lib/data/transit";
import {
  BOLT_URL,
  RIDE_APP_MIN_PRICE,
  timeOfTrip,
  uberLink,
  type Coord,
  type TimeOfTrip,
} from "@/lib/data/ride-apps";

export type TaxiResult = {
  from: string;
  to: string;
  fromCoord?: Coord;
  toCoord?: Coord;
  distanceKm: number;
  durationMin: number;
  baseEstimate: number;
  withWaiting: number;
};

const noSubscribe = () => () => {};

// The current time of day, read in the browser only (server: "normal").
function useTimeOfTrip(): TimeOfTrip {
  return useSyncExternalStore(
    noSubscribe,
    () => timeOfTrip(new Date()),
    () => "normal" as TimeOfTrip
  );
}

/**
 * Extras under the taxi result (Mac app first, see FEATURES.taxiExtras):
 * 1. "Cheapest way" list: walk / public transport / taxi
 * 2. Taxi vs. ride apps (Uber, Bolt): rules + link, never a made-up app price
 * 3. Night / weekend / rush-hour hint for right now
 */
export default function TaxiExtras({ cityId, result }: { cityId: string; result: TaxiResult }) {
  const t = useTranslations("extras.taxi");
  const format = useFormatter();
  const locale = useLocale() as "de" | "en";
  const now = useTimeOfTrip();

  const eur = (n: number) =>
    format.number(n, { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 === 0 ? 0 : 2 });
  const eurWhole = (n: number) =>
    format.number(n, { style: "currency", currency: "EUR", maximumFractionDigits: 0, minimumFractionDigits: 0 });

  const transit = getTransit(cityId);
  const single = transit?.tickets.single;
  const taxiLow = Math.floor(result.baseEstimate);
  const taxiHigh = Math.ceil(Math.max(result.withWaiting, result.baseEstimate));

  // ---- 1. Cheapest way ----
  type Way = { id: "walk" | "transit" | "taxi"; price: number; label: string; time: number; icon: typeof Footprints };
  const ways: Way[] = [];
  if (result.distanceKm <= 2.5) {
    ways.push({ id: "walk", price: 0, label: t("free"), time: Math.round((result.distanceKm / 4.8) * 60), icon: Footprints });
  }
  if (single !== undefined) {
    ways.push({
      id: "transit",
      price: single,
      label: eur(single),
      time: Math.round((result.distanceKm / 18) * 60 + 8),
      icon: TramFront,
    });
  }
  ways.push({
    id: "taxi",
    price: taxiLow,
    label: taxiLow === taxiHigh ? eurWhole(taxiLow) : `${eurWhole(taxiLow)} – ${eurWhole(taxiHigh)}`,
    time: result.durationMin,
    icon: CarTaxiFront,
  });
  ways.sort((a, b) => a.price - b.price);

  // ---- 2. Ride apps ----
  const rule = RIDE_APP_MIN_PRICE[cityId];
  const uber =
    result.fromCoord && result.toCoord
      ? uberLink(result.fromCoord, result.toCoord, result.from, result.to)
      : "https://m.uber.com/";

  return (
    <div className="flex flex-col gap-4">
      {/* Cheapest way */}
      <div className="glass rounded-card p-5 shadow-card">
        <p className="flex items-center gap-2 font-semibold">
          <Trophy className="size-5 text-primary" aria-hidden />
          {t("cheapestTitle")}
        </p>
        <ul className="mt-3 space-y-2">
          {ways.map((w, i) => {
            const Icon = w.icon;
            return (
              <li
                key={w.id}
                className={`flex items-center justify-between rounded-xl px-3 py-2 ${i === 0 ? "bg-primary-soft font-semibold" : ""}`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="size-4 text-primary" aria-hidden />
                  {t(`way.${w.id}`)}
                  <span className="text-xs font-normal text-muted">{t("minutes", { min: w.time })}</span>
                </span>
                <span className="flex items-center gap-2">
                  {w.label}
                  {i === 0 && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-white">{t("cheapest")}</span>
                  )}
                </span>
              </li>
            );
          })}
          <li className="flex items-center justify-between rounded-xl px-3 py-2 text-muted">
            <span className="flex items-center gap-2">
              <CarFront className="size-4" aria-hidden />
              {t("way.app")}
            </span>
            <span className="text-sm">{t("appVaries")}</span>
          </li>
        </ul>
        {single !== undefined && <p className="mt-2 text-xs text-muted">{t("dticketNote")}</p>}
        <p className="mt-1 text-xs text-muted">{t("cheapestNote")}</p>
      </div>

      {/* Taxi vs. Uber / Bolt */}
      <div className="glass rounded-card p-5 shadow-card">
        <p className="flex items-center gap-2 font-semibold">
          <CarFront className="size-5 text-primary" aria-hidden />
          {t("appsTitle")}
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          <li>{t("appsTaxi")}</li>
          <li>{t("appsApp")}</li>
          {rule && <li className="font-medium">{rule.note[locale]}</li>}
          {rule && (
            <li>
              {t("appsMinPrice", { price: eurWhole(Math.floor(result.baseEstimate * (1 - rule.maxBelowTaxi))) })}
            </li>
          )}
        </ul>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <a href={uber} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary underline">
            {t("openUber")}
            <ExternalLink className="size-4" aria-hidden />
          </a>
          <a href={BOLT_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary underline">
            {t("openBolt")}
            <ExternalLink className="size-4" aria-hidden />
          </a>
        </div>
        <p className="mt-2 text-xs text-muted">{t("appsNote")}</p>
      </div>

      {/* Right now: night / weekend / rush hour */}
      <div className="glass rounded-card p-5 shadow-card">
        <p className="flex items-center gap-2 font-semibold">
          <Clock className="size-5 text-primary" aria-hidden />
          {t(`now.${now}.title`)}
        </p>
        <p className="mt-1 text-sm">{t(`now.${now}.text`)}</p>
        <p className="mt-2 text-xs text-muted">{t("nowNote")}</p>
      </div>
    </div>
  );
}
