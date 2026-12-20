"use client";

import { useState } from "react";
import { ChevronDown, ExternalLink, MapPin, MessageSquarePlus, Minus, Plus } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import {
  FITNESS_CHECKED,
  GYM_CHAINS,
  USC_MIN_POPULATION,
  costPerVisit,
  localGymPrice,
  planFor,
  type GymChain,
} from "@/lib/data/fitness";
import HealthyFood from "@/components/HealthyFood";
import { Link } from "@/i18n/navigation";
import GymFinder from "@/components/GymFinder";
import DayPassCalc from "@/components/extras/DayPassCalc";
import { useFeature } from "@/lib/client/macApp";
import { useCity } from "@/components/CityProvider";
import { useNearbyChains } from "@/lib/client/nearbyChains";
import { OlliEmpty, OlliLoading, OlliPerch, olliLane } from "@/components/olli/Olli";

export default function FitnessGuide() {
  const t = useTranslations("fitness");
  const tOlli = useTranslations("olli");
  const format = useFormatter();
  const locale = useLocale() as "de" | "en";
  const [visits, setVisits] = useState(8);
  const [openId, setOpenId] = useState<string | null>(null); // which gym is opened
  const [flexOnly, setFlexOnly] = useState(false); // only monthly-cancellable plans
  const extras = useFeature("fitnessExtras"); // Mac app first
  const { city } = useCity();
  const cityName = locale === "de" ? city.name.de : city.name.en;
  // Only chains with a studio inside this town (null = no data yet: show all)
  const townGyms = useNearbyChains(city.id);
  const nearby = townGyms === undefined ? undefined : (townGyms?.chains ?? null);
  // Gyms in the town that aren't one of the chains: compared too if we checked their price
  const independents = (townGyms?.gyms ?? []).filter((g) => !g.chainId);
  const pricedLocal: (GymChain & { where: string })[] = independents.flatMap((g) => {
    const price = localGymPrice(g.name, city.id);
    return price ? [{ ...price, id: `${price.id}:${g.name}`, name: g.name, url: g.website || price.url, where: g.address || cityName }] : [];
  });
  const localGyms = independents.filter((g) => !localGymPrice(g.name, city.id));
  const [openLocal, setOpenLocal] = useState<string | null>(null);
  const loadingChains = nearby === undefined;
  const available: (GymChain & { where?: string })[] = [
    ...GYM_CHAINS.filter((g) =>
      g.id === "urbansports"
        ? (city.population ?? 0) >= USC_MIN_POPULATION
        : !nearby || (nearby.get(g.id)?.inTown ?? 0) > 0 // a studio inside the town itself
    ),
    ...pricedLocal,
  ];

  const eur = (value: number) =>
    format.number(value, { style: "currency", currency: "EUR" });

  // Gyms sorted by real cost per workout
  // (with "monthly-cancellable only", chains without such a plan drop out)
  const gyms = available.flatMap((g) => {
    const plan = planFor(g, flexOnly);
    if (!plan) return [];
    return [
      {
        ...g,
        ...plan,
        perVisit: costPerVisit(plan, visits),
        firstYear: plan.monthly * 12 + plan.signUp + plan.yearlyFees, // everything you pay in year 1
      },
    ];
  }).sort((a, b) => a.perVisit - b.perVisit);

  const stepBtn =
    "flex size-9 items-center justify-center rounded-full glass shadow-card disabled:opacity-40";

  return (
    <div className="space-y-4">
      <p className="text-muted">{t("intro")}</p>

      <GymFinder />

      {/* Gym memberships */}
      <div className="glass rounded-card p-5 shadow-card">
        <p className="font-semibold">{t("gymTitle")}</p>
        <p className="mt-1 text-sm text-muted">{t("gymIntro")}</p>

        {loadingChains && <OlliLoading className="mt-4" text={t("chainsLoading")} />}
        {!loadingChains && available.length === 0 && localGyms.length === 0 && (
          <OlliEmpty className="mt-4">{t("noChains", { city: cityName })}</OlliEmpty>
        )}

        {!loadingChains && available.length > 0 && (
        <>
        <div className="mt-4 flex items-center justify-between">
          <span>{t("visits")}</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className={stepBtn}
              onClick={() => setVisits(visits - 1)}
              disabled={visits <= 1}
              aria-label={t("less")}
            >
              <Minus className="size-4" />
            </button>
            <span className="w-8 text-center text-lg font-semibold">{visits}</span>
            <button
              type="button"
              className={stepBtn}
              onClick={() => setVisits(visits + 1)}
              disabled={visits >= 30}
              aria-label={t("more")}
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        {/* Contract filter */}
        <div className="mt-3 flex gap-2" role="group" aria-label={t("contractFilter")}>
          {[false, true].map((flex) => (
            <button
              key={String(flex)}
              type="button"
              onClick={() => {
                setFlexOnly(flex);
                setOpenId(null);
              }}
              aria-pressed={flexOnly === flex}
              className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                flexOnly === flex ? "gloss-primary text-white" : "glass shadow-card"
              }`}
            >
              {flex ? t("flexOnly") : t("allPlans")}
            </button>
          ))}
        </div>

        <ul className="mt-4 space-y-2">
          {gyms.map((g, i) => {
            const open = openId === g.id;
            return (
              <li
                key={g.id}
                className={`rounded-xl border transition ${
                  // the cheapest row can't clip: Olli stands on its top edge
                  i === 0 ? "relative bg-primary-soft" : "overflow-hidden bg-surface"
                } ${open ? "border-primary" : "border-border"}`}
                style={i === 0 ? { marginTop: olliLane("fitness") } : undefined}
              >
                {/* Olli does reps on the cheapest gym */}
                {i === 0 && (
                  <OlliPerch
                    act="fitness"
                    trigger={`${city.id}:${g.id}:${flexOnly}`}
                    label={tOlli("gymPerVisit", { price: eur(g.perVisit) })}
                    tip={tOlli("tipGym", { gym: g.name, monthly: eur(g.monthly), visits, price: eur(g.perVisit) })}
                  />
                )}
                {/* The row itself: click to open or close the overview */}
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : g.id)}
                  aria-expanded={open}
                  className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
                >
                  <div>
                    <p className="flex flex-wrap items-center gap-x-2 font-semibold">
                      {g.name}
                      {i === 0 && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-white">
                          {t("cheapest")}
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-muted">
                      {t("perMonth", { price: eur(g.monthly) })}
                      {g.signUp > 0 && ` · ${t("signUp", { price: eur(g.signUp) })}`}
                    </p>
                    {g.where && (
                      <p className="flex items-center gap-1 text-xs font-medium text-primary">
                        <MapPin className="size-3.5" aria-hidden />
                        {g.where}
                      </p>
                    )}
                    {!g.where && nearby?.get(g.id) && (
                      <p className="flex items-center gap-1 text-xs font-medium text-primary">
                        <MapPin className="size-3.5" aria-hidden />
                        {nearby.get(g.id)!.inTown > 0
                          ? t("inTown", { count: nearby.get(g.id)!.inTown, city: cityName })
                          : t("nearTown", {
                              km: format.number(nearby.get(g.id)!.km, { maximumFractionDigits: 1 }),
                              town: nearby.get(g.id)!.town.replace(/\s*\(.*\)$/, ""),
                            })}
                      </p>
                    )}
                    <p className="text-xs text-muted">
                      {g.contractMonths <= 1
                        ? t("monthlyCancel")
                        : t("overview.months", { count: g.contractMonths })}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-start gap-2">
                    <div className="text-right">
                      <p className="text-lg font-semibold">{eur(g.perVisit)}</p>
                      <p className="text-xs text-muted">{t("perWorkout")}</p>
                    </div>
                    <ChevronDown
                      className={`mt-1.5 size-4 text-muted transition ${open ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                  </div>
                </button>

                {/* Quick overview, only when opened */}
                {open && (
                  <div className="rounded-b-xl border-t border-border bg-surface px-4 py-3 text-sm">
                    <dl className="space-y-1">
                      <div className="flex justify-between">
                        <dt className="text-muted">{t("overview.firstYear")}</dt>
                        <dd className="font-semibold">{eur(g.firstYear)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted">{t("overview.contract")}</dt>
                        <dd>
                          {g.contractMonths <= 1
                            ? t("monthlyCancel")
                            : t("overview.months", { count: g.contractMonths })}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted">{t("overview.signUp")}</dt>
                        <dd>{g.signUp > 0 ? eur(g.signUp) : "–"}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted">{t("overview.yearlyFees")}</dt>
                        <dd>{g.yearlyFees > 0 ? eur(g.yearlyFees) : "–"}</dd>
                      </div>
                      {g.dayPass !== undefined && (
                        <div className="flex justify-between">
                          <dt className="text-muted">{t("overview.dayPass")}</dt>
                          <dd>{eur(g.dayPass)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <dt className="text-muted">
                          {t("overview.perWorkout", { count: visits })}
                        </dt>
                        <dd className="font-semibold">{eur(g.perVisit)}</dd>
                      </div>
                    </dl>
                    {g.note && <p className="mt-2 text-xs text-muted">{g.note[locale]}</p>}
                    {g.url && (
                      <a
                        href={g.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 font-medium text-primary underline"
                      >
                        {t("overview.website")}
                        <ExternalLink className="size-4" aria-hidden />
                      </a>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {flexOnly && gyms.length === 0 && (
          <p className="mt-4 text-sm text-muted">{t("noFlex", { city: cityName })}</p>
        )}
        <p className="mt-3 text-xs text-muted">
          {nearby ? `${t("nearbyNote", { city: cityName })} ` : ""}
          {flexOnly ? t("gymNoteFlex") : t("gymNote")}
        </p>
        </>
        )}

        {/* Every other gym in the town: no price data, but the user should see it */}
        {!loadingChains && localGyms.length > 0 && (
          <div className={available.length > 0 ? "mt-6" : "mt-4"}>
            <p className="font-semibold">{t(available.length > 0 ? "localTitle" : "localTitleOnly", { city: cityName })}</p>
            <p className="mt-1 text-sm text-muted">{t("localIntro")}</p>
            <ul className="mt-3 space-y-2">
              {localGyms.map((g) => {
                const open = openLocal === g.name;
                const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${g.name} ${g.address || cityName}`
                )}`;
                return (
                  <li
                    key={g.name}
                    className={`overflow-hidden rounded-xl border bg-surface transition ${
                      open ? "border-primary" : "border-border"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenLocal(open ? null : g.name)}
                      aria-expanded={open}
                      className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold">{g.name}</p>
                        <p className="flex items-center gap-1 text-xs font-medium text-primary">
                          <MapPin className="size-3.5 shrink-0" aria-hidden />
                          {g.address || cityName}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-start gap-2">
                        <p className="text-right text-sm text-muted">{t("priceUnknown")}</p>
                        <ChevronDown
                          className={`mt-0.5 size-4 text-muted transition ${open ? "rotate-180" : ""}`}
                          aria-hidden
                        />
                      </div>
                    </button>
                    {open && (
                      <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-sm">
                        {g.website && (
                          <a
                            href={g.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-primary underline"
                          >
                            {t("overview.website")}
                            <ExternalLink className="size-4" aria-hidden />
                          </a>
                        )}
                        <a
                          href={maps}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-primary underline"
                        >
                          {t("gyms.openMaps")}
                          <ExternalLink className="size-4" aria-hidden />
                        </a>
                        <Link
                          href={{
                            pathname: "/feedback",
                            query: { kind: "other", message: t("reportPriceMessage", { name: g.name, city: cityName }) },
                          }}
                          className="inline-flex items-center gap-1 font-medium text-primary underline"
                        >
                          <MessageSquarePlus className="size-4" aria-hidden />
                          {t("reportPrice")}
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {extras && !loadingChains && available.length > 0 && <DayPassCalc key={city.id} chains={available} />}

      {/* Where to buy or eat healthy food in the town */}
      <HealthyFood
        food={townGyms === undefined ? undefined : (townGyms?.food ?? [])}
        near={townGyms?.foodNear}
        cityName={cityName}
      />

      <p className="text-xs text-muted">
        {t("disclaimer", {
          date: format.dateTime(new Date(FITNESS_CHECKED), { dateStyle: "medium" }),
        })}
      </p>
    </div>
  );
}