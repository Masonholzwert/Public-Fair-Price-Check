"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Fuel, Landmark, Sparkles, TramFront } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCity } from "@/components/CityProvider";
import FuelPrice from "@/components/FuelPrice";
import { LEVEL } from "@/components/premium/BestTimeCard";
import { useFeature } from "@/lib/client/macApp";
import { recordFuelCheck } from "@/lib/client/fuelDay";
import { getActivities } from "@/lib/data/activities";
import { DEUTSCHLANDTICKET_PRICE, getTransit } from "@/lib/data/transit";
import { OlliDeals } from "@/components/olli/Olli";
import { pumpPrice } from "@/lib/pumpPrice";
import { NOON_RULE_ENDS } from "@/lib/fuelRules";

type Station = {
  brand: string;
  name: string;
  place: string;
  isOpen: boolean;
  e5: number | null;
  e10: number | null;
  diesel: number | null;
};

/**
 * "Today's best deals" on the home page (Mac app first, FEATURES.homeDeals).
 * Live: cheapest open fuel in the city center (1 cached Tankerkönig call,
 * shared with the fuel tab). Everything else comes from our own data files.
 */
const noSubscribe = () => () => {};



// Start of the current hour, read in the browser only (server/prerender: null),
// so the box shows fresh tips on every visit instead of the build time's.
function useHourNow(): number | null {
  return useSyncExternalStore(
    noSubscribe,
    () => Math.floor(Date.now() / 3_600_000) * 3_600_000,
    () => null
  );
}

export default function TodayDeals() {
  const on = useFeature("homeDeals");
  if (!on) return null;
  return <Deals />;
}

function Deals() {
  const t = useTranslations("extras.home");
  const tOlli = useTranslations("olli");
  const format = useFormatter();
  const locale = useLocale() as "de" | "en";
  const { city } = useCity();
  const cityName = city.name[locale];
  const [fuel, setFuel] = useState<{ e10?: Station; diesel?: Station } | null>(null);
  const nowMs = useHourNow(); // browser only, null while prerendering

  useEffect(() => {
    let alive = true;
    // Short delay: avoids a double request when the city is switched quickly
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/fuel?lat=${city.center.lat}&lng=${city.center.lng}`).catch(() => null);
      if (!alive || !res?.ok) return;
      const data = (await res.json()) as { stations: Station[] };
      recordFuelCheck(city.id, data.stations);
      const open = data.stations.filter((s) => s.isOpen);
      const best = (k: "e10" | "diesel") =>
        open.filter((s) => s[k] !== null).sort((a, b) => (a[k] as number) - (b[k] as number))[0];
      setFuel({ e10: best("e10"), diesel: best("diesel") });
    }, 300);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [city.id, city.center.lat, city.center.lng]);

  if (nowMs === null) return null;

  // Olli points at today's best deal (cheapest E10, else diesel) once it has loaded
  const deal = fuel?.e10 ? { s: fuel.e10, k: "e10" as const } : fuel?.diesel ? { s: fuel.diesel, k: "diesel" as const } : null;
  const dealPrice = deal ? deal.s[deal.k] : null;
  const dealLabel =
    deal && dealPrice !== null
      ? tOlli("dealToday", { station: deal.s.brand || deal.s.name, price: pumpPrice(dealPrice, locale) })
      : "";
  const dealKey = deal && dealPrice !== null ? `${city.id}:${deal.s.brand}:${deal.s.name}:${dealPrice}` : null;
  const now = new Date(nowMs);
  const eur = (n: number) => format.number(n, { style: "currency", currency: "EUR" });

  // Fuel timing. While Germany's 12-Uhr-Regel is in force, stations may raise
  // prices only once a day at 12:00 (cuts allowed any time), so the cheapest
  // moment is just before noon and the priciest right after. Otherwise use the
  // typical daily pattern.
  const hour = now.getHours();
  let timing: "good" | "ok" | "bad" | "noonGood" | "noonOk" | "noonBad";
  if (nowMs < NOON_RULE_ENDS) {
    timing = hour >= 10 && hour < 12 ? "noonGood" : hour >= 12 && hour < 15 ? "noonBad" : "noonOk";
  } else {
    const level = LEVEL[hour];
    timing = level <= 0.25 ? "good" : level >= 0.8 ? "bad" : "ok";
  }

  // 3 free things to do, a different set each day
  const free = (getActivities(city.id)?.activities ?? []).filter((a) => a.price === 0);
  const day = Math.floor(now.getTime() / 86_400_000);
  const picks = free.length <= 3 ? free : [0, 1, 2].map((i) => free[(day * 3 + i) % free.length]);

  // Transit: when does a day ticket / the Deutschlandticket pay off?
  const transit = getTransit(city.id);
  const single = transit?.tickets.single;
  const dayTicket = transit?.tickets.day;

  return (
    <OlliDeals trigger={dealKey} label={dealLabel} tip={tOlli("tipDeal")}>
    <section className="glass rounded-card p-5 shadow-card">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Sparkles className="size-5 text-primary" aria-hidden />
        {t("title", { city: cityName })}
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {/* Fuel */}
        <Link href="/fuel" className="rounded-xl border border-border bg-surface p-4 hover:border-primary">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Fuel className="size-4 text-primary" aria-hidden />
            {t("fuelTitle")}
          </p>
          {fuel === null && <p className="mt-2 text-sm text-muted">{t("loading")}</p>}
          {fuel && !fuel.e10 && !fuel.diesel && <p className="mt-2 text-sm text-muted">{t("fuelNone")}</p>}
          {fuel?.e10 && (
            <p className="mt-2 text-sm">
              E10 <span className="font-bold"><FuelPrice value={fuel.e10.e10 as number} /></span>
              <span className="block truncate text-xs text-muted">{fuel.e10.brand || fuel.e10.name}</span>
            </p>
          )}
          {fuel?.diesel && (
            <p className="mt-1 text-sm">
              Diesel <span className="font-bold"><FuelPrice value={fuel.diesel.diesel as number} /></span>
              <span className="block truncate text-xs text-muted">{fuel.diesel.brand || fuel.diesel.name}</span>
            </p>
          )}
          <p className={`mt-2 text-xs font-medium ${timing === "good" || timing === "noonGood" ? "text-fair" : timing === "bad" || timing === "noonBad" ? "text-above-normal" : "text-muted"}`}>
            {t(`timing.${timing}`)}
          </p>
        </Link>

        {/* Free things to do */}
        <Link href="/activities" className="rounded-xl border border-border bg-surface p-4 hover:border-primary">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Landmark className="size-4 text-primary" aria-hidden />
            {t("freeTitle")}
          </p>
          {picks.length === 0 && <p className="mt-2 text-sm text-muted">{t("freeNone")}</p>}
          <ul className="mt-2 space-y-1 text-sm">
            {picks.map((a) => (
              <li key={a.id} className="truncate">· {a.name}</li>
            ))}
          </ul>
        </Link>

        {/* Transit */}
        <Link href="/transit" className="rounded-xl border border-border bg-surface p-4 hover:border-primary">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <TramFront className="size-4 text-primary" aria-hidden />
            {t("transitTitle")}
          </p>
          {single === undefined ? (
            <p className="mt-2 text-sm text-muted">{t("transitNone")}</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              <li>{t("single", { price: eur(single) })}</li>
              {dayTicket !== undefined && (
                <li>{t("dayPays", { price: eur(dayTicket), count: Math.ceil(dayTicket / single) })}</li>
              )}
              <li className="text-xs text-muted">
                {t("dticketPays", { price: eur(DEUTSCHLANDTICKET_PRICE), count: Math.ceil(DEUTSCHLANDTICKET_PRICE / single) })}
              </li>
            </ul>
          )}
        </Link>
      </div>
      <p className="mt-3 text-xs text-muted">{t("note")}</p>
    </section>
    </OlliDeals>
  );
}
