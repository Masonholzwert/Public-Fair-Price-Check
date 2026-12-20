"use client";

import { OlliEmpty, OlliLoading, OlliPerch, olliLane } from "@/components/olli/Olli";
import { useState } from "react";
import {
  Accessibility,
  AlertTriangle,
  Building2,
  Car,
  Clock,
  ExternalLink,
  Gift,
  Lightbulb,
  type LucideIcon,
  MapPin,
  Navigation,
  ParkingSquare,
  Plug,
  Ruler,
  Smartphone,
  TrainFront,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import { useTownParking, type CarPark } from "@/lib/client/townParking";
import { getTransit, networkFor } from "@/lib/data/transit";
import {
  APPS_SOURCE_URL,
  CITY_CENTRE_SOURCE_URL,
  FINES,
  FINES_SOURCE_URL,
  PARKING_APPS,
  PARK_KINDS,
  appFeeFor,
  fineWithoutTicket,
  hourlyOf,
  parkingCosts,
  parkingFacts,
  parkingPrices,
  parseCharge,
  type ParkKind,
  type Range,
} from "@/lib/data/parking";

const ICONS: Record<ParkKind, LucideIcon> = {
  garage: Building2,
  lot: ParkingSquare,
  free: Gift,
  pr: TrainFront,
};

const DURATIONS = [0.5, 1, 2, 3, 4, 6, 9] as const;
const SHOW_FIRST = 6; // car parks per kind before "show all"
const TIPS = ["disc", "sunday", "evening", "pr", "dayTicket", "supermarket", "apps", "residents"] as const;

/**
 * Parking page: what parking costs in the selected town (typical prices, a
 * calculator for street vs. garage vs. Park & Ride), every parking garage,
 * car park, free car park and P+R inside the town (OpenStreetMap,
 * public/parking/<cityId>.json), fines and money-saving tips.
 */
export default function ParkingGuide() {
  const t = useTranslations("parking");
  const tOlli = useTranslations("olli");
  const locale = useLocale() as "de" | "en";
  const { city } = useCity();
  const cityName = locale === "de" ? city.name.de : city.name.en;
  const data = useTownParking(city.id);
  const prices = parkingPrices(city.id, city.population);
  // What the town really has: no street/garage prices where parking is free or there's no garage
  const facts = parkingFacts(city.id, city.population, data);
  const streetFree = !!facts && !facts.streetPaid;
  const noGarage = !!facts && facts.garages === 0;
  const garageFree = !!facts && facts.garages > 0 && !facts.garagesPaid;
  const allFree = !!facts && !facts.anyPaid;

  const eur = (n: number) =>
    new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: n % 1 === 0 && n >= 10 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(n);
  const range = ([a, b]: Range) => (a === 0 ? `${t("free")} – ${eur(b)}` : `${eur(a)} – ${eur(b)}`);

  // Real garage prices in town, where OpenStreetMap has them
  const parks = data?.parks ?? [];
  const realGarage = parks
    .filter((p) => p.kind === "garage")
    .map((p) => hourlyOf(p))
    .filter((n): n is number => n !== undefined && n > 0)
    .sort((a, b) => a - b);

  // ---------- Calculator ----------
  const [hours, setHours] = useState<number>(2);
  const [people, setPeople] = useState(1);
  const [appId, setAppId] = useState<string>("");
  const app = PARKING_APPS.find((a) => a.id === appId);
  const transit = getTransit(city.id);
  const single = transit?.tickets.single ?? networkFor(city.id)?.singleRange?.[0];
  const hasPr = (data?.counts.pr ?? 0) > 0;
  const costs = parkingCosts({
    hours,
    prices,
    garageHourly: realGarage.length ? realGarage[Math.floor(realGarage.length / 2)] : undefined,
    singleTicket: hasPr || !data ? single : undefined,
    people,
    appFee: app,
    facts,
  });
  const payable = costs.filter((c) => c.id !== "noTicket").sort((a, b) => a.total - b.total);
  const cheapest = payable.find((c) => !c.overLimit)?.id;
  const durationLabel = (h: number) =>
    h === 9 ? t("calc.wholeDay") : h < 1 ? t("calc.minutes", { n: h * 60 }) : t("calc.hours", { n: h });

  // ---------- Car park lists ----------
  // Until the person picks a tab: the first kind the town has (no empty "Garages" tab in villages)
  const [picked, setPicked] = useState<{ city: string; kind: ParkKind } | null>(null);
  const kind: ParkKind =
    picked?.city === city.id ? picked.kind : (PARK_KINDS.find((k) => data?.counts[k]) ?? "garage");
  const setKind = (k: ParkKind) => setPicked({ city: city.id, kind: k });
  const [expanded, setExpanded] = useState(false);
  const [openPark, setOpenPark] = useState<string | null>(null);
  const list = parks.filter((p) => p.kind === kind);
  const shown = expanded ? list : list.slice(0, SHOW_FIRST);
  const total = data?.counts[kind] ?? list.length;
  const spaces = data?.spaces[kind] ?? 0;

  return (
    <div className="space-y-4">
      <p className="text-muted">{t("intro", { city: cityName })}</p>

      {/* ---------- What parking costs here ---------- */}
      <section className="glass rounded-card p-5 shadow-card">
        <h2 className="font-semibold">{t("prices.title", { city: cityName })}</h2>
        {data === undefined ? (
          <OlliLoading className="mt-3" text={t("loading")} />
        ) : (
          <div className={`mt-3 grid gap-2 ${noGarage ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
            {streetFree ? (
              <PriceTile icon={Car} label={t("prices.streetFree")} value={t("prices.freeValue")} unit={t("prices.withDisc")} />
            ) : (
              <PriceTile icon={Car} label={t("prices.street")} value={range(prices.street)} unit={t("perHour")} />
            )}
            {noGarage ? (
              <PriceTile icon={Building2} label={t("prices.garage")} value={t("prices.noGarageValue")} unit={t("prices.noGarageUnit", { city: cityName })} />
            ) : garageFree ? (
              <PriceTile icon={Building2} label={t("prices.garage")} value={t("prices.freeValue")} unit={t("prices.garageFreeUnit")} />
            ) : (
              <>
                <PriceTile icon={Building2} label={t("prices.garage")} value={range(prices.garage)} unit={t("perHour")} />
                <PriceTile icon={Clock} label={t("prices.day")} value={range(prices.garageDay)} unit={t("perDay")} />
              </>
            )}
          </div>
        )}
        {realGarage.length > 0 && (
          <p className="mt-3 rounded-xl bg-primary-soft px-3 py-2 text-sm text-primary">
            {t("prices.real", {
              count: realGarage.length,
              min: eur(realGarage[0]),
              max: eur(realGarage[realGarage.length - 1]),
            })}
          </p>
        )}
        <p className="mt-3 text-xs text-muted">
          {allFree ? (
            t("prices.allFree", { city: cityName })
          ) : prices.source === "study" ? (
            <>
              {t("prices.sourceStudy")}{" "}
              <a href={CITY_CENTRE_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="underline">
                billiger-mietwagen.de
              </a>
            </>
          ) : (
            <>
              {t("prices.sourceSize", { size: t(`sizes.${prices.size}`) })}
              {streetFree && ` ${t("prices.streetFreeNote", { city: cityName })}`}
            </>
          )}
        </p>
        {data && (
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {PARK_KINDS.map((k) =>
              data.counts[k] ? (
                <li key={k} className="rounded-full border border-border bg-surface px-3 py-1">
                  {t(`kinds.${k}`)}: <span className="font-medium">{data.counts[k]}</span>
                  {data.spaces[k] ? (
                    <span className="text-muted"> · {t("spacesShort", { n: data.spaces[k]! })}</span>
                  ) : null}
                </li>
              ) : null
            )}
          </ul>
        )}
      </section>

      {/* ---------- Calculator (nothing to compare where parking is free) ---------- */}
      {!allFree && (
      <section className="glass rounded-card p-5 shadow-card">
        <h2 className="font-semibold">{t("calc.title")}</h2>
        <p className="mt-1 text-sm text-muted">{t("calc.intro")}</p>

        <p className="mt-4 text-sm font-medium">{t("calc.howLong")}</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group">
          {DURATIONS.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHours(h)}
              aria-pressed={hours === h}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                hours === h ? "border-primary bg-primary text-white" : "border-border bg-surface hover:border-primary"
              }`}
            >
              {durationLabel(h)}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-medium">{t("calc.people")}</span>
            <select
              value={people}
              onChange={(e) => setPeople(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="font-medium">{t("calc.payWith")}</span>
            <select
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2"
            >
              <option value="">{t("calc.machine")}</option>
              {PARKING_APPS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ul className="mt-4 space-y-2">
          {payable.map((c) => (
            <li
              key={c.id}
              className={`relative flex items-start justify-between gap-3 rounded-xl border px-4 py-3 ${
                c.id === cheapest ? "border-primary bg-primary-soft" : "border-border bg-surface"
              }`}
              style={c.id === cheapest ? { marginTop: olliLane("parking") } : undefined}
            >
              {/* Olli throws a parking ticket onto the cheapest way to park */}
              {c.id === cheapest && (
                <OlliPerch
                  act="parking"
                  trigger={`${city.id}:${c.id}:${hours}:${people}:${appId}`}
                  ticket={eur(c.total)}
                  tip={tOlli("tipParking", {
                    option: c.id === "street" && streetFree ? t("prices.streetFree") : t(`calc.options.${c.id}`),
                    price: eur(c.total),
                    duration: durationLabel(hours),
                    fine: eur(fineWithoutTicket(hours)),
                  })}
                />
              )}
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-medium">
                  {c.id === "street" && streetFree ? t("prices.streetFree") : t(`calc.options.${c.id}`)}
                  {c.id === cheapest && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-white">
                      {t("calc.cheapest")}
                    </span>
                  )}
                </span>
                <span className="block text-xs text-muted">
                  {c.id === "pr"
                    ? t("calc.prNote", { people, ticket: eur(single ?? 0) })
                    : c.id === "street" && streetFree
                      ? t("calc.notes.streetFree")
                      : c.id === "garage" && garageFree
                        ? t("prices.garageFreeUnit")
                        : c.id === "garage" && realGarage.length
                      ? t("calc.notes.garageReal")
                      : t(`calc.notes.${c.id}`)}
                  {c.fee ? ` ${t("calc.feeIncluded", { fee: eur(c.fee) })}` : ""}
                </span>
                {c.overLimit && (
                  <span className="mt-1 flex items-center gap-1 text-xs text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="size-3.5" aria-hidden />
                    {t("calc.overLimit")}
                  </span>
                )}
              </span>
              <span className="shrink-0 text-lg font-semibold">{eur(c.total)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {streetFree
            ? t("calc.noDisc", { fine: eur(fineWithoutTicket(hours)) })
            : t("calc.noTicket", { fine: eur(fineWithoutTicket(hours)) })}
        </p>
        <p className="mt-2 text-xs text-muted">{t("calc.disclaimer")}</p>
      </section>
      )}

      {/* ---------- Car parks in town ---------- */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t("list.title", { city: cityName })}</h2>
        <div className="glass grid grid-cols-2 gap-1 rounded-2xl p-1 shadow-card" role="group">
          {PARK_KINDS.map((k) => {
            const Icon = ICONS[k];
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setKind(k);
                  setExpanded(false);
                  setOpenPark(null);
                }}
                aria-pressed={kind === k}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-medium transition ${
                  kind === k ? "bg-primary text-white shadow-card" : "text-muted hover:text-text"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{t(`kinds.${k}`)}</span>
                {data?.counts[k] ? <span className="opacity-80">({data.counts[k]})</span> : null}
              </button>
            );
          })}
        </div>

        {data === undefined && <p className="text-sm text-muted">{t("loading")}</p>}
        {data === null && (
          <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">
            {t("noData", { city: cityName })}
          </p>
        )}

        {data && (
          <div className="glass rounded-card p-5 shadow-card">
            <p className="text-sm text-muted">{t(`kindTips.${kind}`)}</p>
            {spaces > 0 && (
              <p className="mt-1 text-sm font-medium">{t("list.spaces", { spaces })}</p>
            )}
            {list.length === 0 ? (
              <OlliEmpty className="mt-3">{t(`empty.${kind}`, { city: cityName })}</OlliEmpty>
            ) : (
              <ul className="mt-3 space-y-2">
                {shown.map((p) => {
                  const key = `${p.name}:${p.lat}:${p.lng}`;
                  return (
                    <ParkRow
                      key={key}
                      park={p}
                      cityName={cityName}
                      open={openPark === key}
                      onToggle={() => setOpenPark(openPark === key ? null : key)}
                      eur={eur}
                    />
                  );
                })}
              </ul>
            )}
            {list.length > SHOW_FIRST && (
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="mt-3 text-sm font-medium text-primary underline"
              >
                {expanded ? t("showFewer") : t("showAll", { count: list.length })}
              </button>
            )}
            {expanded && total > list.length && (
              <p className="mt-2 text-xs text-muted">{t("moreInTown", { count: total - list.length })}</p>
            )}
          </div>
        )}
      </section>

      {/* ---------- Fines ---------- */}
      <section className="glass rounded-card p-5 shadow-card">
        <h2 className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="size-5 text-primary" aria-hidden />
          {t("fines.title")}
        </h2>
        <p className="mt-1 text-sm text-muted">{t("fines.intro")}</p>
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface text-sm">
          {FINES.map((f) => (
            <li key={f.id} className="flex items-start justify-between gap-3 px-4 py-2.5">
              <span>
                <span className="block">{t(`fines.items.${f.id}`)}</span>
                {f.points && <span className="text-xs text-muted">{t("fines.points", { n: f.points })}</span>}
              </span>
              <span className="shrink-0 font-semibold">
                {f.to ? `${eur(f.from)} – ${eur(f.to)}` : eur(f.from)}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          {t("fines.note")}{" "}
          <a href={FINES_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="underline">
            bussgeldkatalog.org
          </a>
        </p>
      </section>

      {/* ---------- Parking apps (only where something costs money) ---------- */}
      {!allFree && (
      <section className="glass rounded-card p-5 shadow-card">
        <h2 className="flex items-center gap-2 font-semibold">
          <Smartphone className="size-5 text-primary" aria-hidden />
          {t("apps.title")}
        </h2>
        <p className="mt-1 text-sm text-muted">{t("apps.intro")}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {PARKING_APPS.map((a) => (
            <li key={a.id} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-2.5">
              <span>
                <span className="block font-medium">{a.name}</span>
                <span className="text-xs text-muted">{t(`apps.notes.${a.note}`)}</span>
              </span>
              <span className="shrink-0 text-right text-xs">
                {t("apps.on2h", { fee: eur(appFeeFor(a, mid2h(prices.street))) })}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">
          {t("apps.note")}{" "}
          <a href={APPS_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="underline">
            ADAC
          </a>
        </p>
      </section>
      )}

      {/* ---------- Tips ---------- */}
      <section className="glass rounded-card p-5 shadow-card">
        <h2 className="flex items-center gap-2 font-semibold">
          <Lightbulb className="size-5 text-primary" aria-hidden />
          {t("tips.title")}
        </h2>
        <ul className="mt-3 space-y-3 text-sm">
          {TIPS.map((id) => (
            <li key={id}>
              <p className="font-medium">{t(`tips.items.${id}.title`)}</p>
              <p className="text-muted">{t(`tips.items.${id}.text`)}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-muted">{t("note")}</p>
    </div>
  );
}

/** Street price for 2 hours at the middle of the town's range (apps example). */
function mid2h(r: Range) {
  return Math.round(((r[0] + r[1]) / 2) * 2 * 100) / 100 || 2;
}

function PriceTile({ icon: Icon, label, value, unit }: { icon: LucideIcon; label: string; value: string; unit: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3">
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <Icon className="size-4" aria-hidden />
        {label}
      </p>
      <p className="mt-1 font-semibold">{value}</p>
      <p className="text-xs text-muted">{unit}</p>
    </div>
  );
}

function ParkRow({
  park: p,
  cityName,
  open,
  onToggle,
  eur,
}: {
  park: CarPark;
  cityName: string;
  open: boolean;
  onToggle: () => void;
  eur: (n: number) => string;
}) {
  const t = useTranslations("parking");
  const charge = parseCharge(p.charge);
  const hourly = hourlyOf(p);
  const title = p.name || t(`unnamed.${p.kind}`);
  const where = `${p.lat},${p.lng}`;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}`;
  const route = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(where)}`;

  const badge =
    p.fee === "no" || hourly === 0 ? (
      <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">{t("free")}</span>
    ) : hourly ? (
      <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs font-medium">
        {eur(hourly)} {t("perHourShort")}
      </span>
    ) : p.fee === "yes" ? (
      <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-muted">{t("paid")}</span>
    ) : null;

  const facts: { icon: LucideIcon; text: string }[] = [];
  if (p.capacity) facts.push({ icon: ParkingSquare, text: t("facts.spaces", { n: p.capacity }) });
  if (p.type && p.type !== "s") facts.push({ icon: Building2, text: t(`types.${p.type}`) });
  if (p.charge) facts.push({ icon: Car, text: t("facts.charge", { charge: p.charge }) });
  if (charge.perDay) facts.push({ icon: Clock, text: t("facts.perDay", { price: eur(charge.perDay) }) });
  if (p.hours) facts.push({ icon: Clock, text: p.hours === "24/7" ? t("facts.always") : t("facts.hours", { hours: p.hours }) });
  if (p.maxstay) facts.push({ icon: Clock, text: t("facts.maxstay", { maxstay: p.maxstay }) });
  if (p.maxheight) facts.push({ icon: Ruler, text: t("facts.maxheight", { h: p.maxheight }) });
  if (p.disabled) facts.push({ icon: Accessibility, text: p.disabled > 1 ? t("facts.disabledN", { n: p.disabled }) : t("facts.disabled") });
  if (p.charging) facts.push({ icon: Plug, text: p.charging > 1 ? t("facts.chargingN", { n: p.charging }) : t("facts.charging") });
  if (p.operator) facts.push({ icon: Building2, text: t("facts.operator", { op: p.operator }) });

  return (
    <li className={`overflow-hidden rounded-xl border bg-surface transition ${open ? "border-primary" : "border-border"}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left"
      >
        <span className="min-w-0">
          <span className="block font-medium">{title}</span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            {p.address || cityName}
            {p.capacity ? ` · ${t("spacesShort", { n: p.capacity })}` : ""}
          </span>
        </span>
        {badge}
      </button>
      {open && (
        <div className="border-t border-border px-4 py-3 text-sm">
          {facts.length > 0 ? (
            <ul className="space-y-1.5">
              {facts.map(({ icon: Icon, text }, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                  <span className="[overflow-wrap:anywhere]">{text}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t("facts.none")}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <a href={route} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary underline">
              {t("route")}
              <Navigation className="size-4" aria-hidden />
            </a>
            <a href={maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary underline">
              {t("openMaps")}
              <ExternalLink className="size-4" aria-hidden />
            </a>
            {p.website && (
              <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary underline">
                {t("website")}
                <ExternalLink className="size-4" aria-hidden />
              </a>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
