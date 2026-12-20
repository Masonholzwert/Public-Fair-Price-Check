"use client";

import {
  Bus,
  Footprints,
  Ship,
  TicketCheck,
  TrainFront,
  TrainFrontTunnel,
  TramFront,
} from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { RouteLeg, TransitRoute } from "@/lib/transitRoutes";
import { dticketCovers, legColors, legShares, vehicleKind, type RoutePrice } from "@/lib/routeVisual";

function VehicleIcon({ leg, className }: { leg: RouteLeg; className?: string }) {
  const k = vehicleKind(leg);
  const Icon =
    k === "bus" ? Bus : k === "tram" ? TramFront : k === "subway" ? TrainFrontTunnel : k === "ferry" ? Ship : TrainFront;
  return <Icon className={className} aria-hidden />;
}

/** One line: the whole trip as colored blocks, width = time. */
export function RouteBar({ route }: { route: TransitRoute }) {
  const t = useTranslations("transit.route");
  const shares = legShares(route.legs);
  if (!route.legs.length) return null;
  return (
    <div className="mt-2 flex h-7 w-full items-stretch gap-0.5 overflow-hidden rounded-lg" role="img" aria-label={route.legs.map((l) => (l.mode === "walk" ? t("walk", { minutes: l.minutes }) : l.line ?? "?")).join(", ")}>
      {route.legs.map((l, i) => {
        const w = `${shares[i]}%`;
        if (l.mode === "walk")
          return (
            <div
              key={i}
              style={{ width: w }}
              className="flex min-w-0 items-center justify-center bg-[repeating-linear-gradient(90deg,#cbd5e1_0_4px,transparent_4px_7px)] bg-[length:100%_3px] bg-center bg-no-repeat text-muted"
              title={t("walk", { minutes: l.minutes })}
            >
              <Footprints className="size-3.5 shrink-0 rounded-full bg-white/90 p-0.5" />
            </div>
          );
        const c = legColors(l);
        return (
          <div
            key={i}
            style={{ width: w, background: c.bg, color: c.fg }}
            className="flex min-w-0 items-center justify-center gap-1 rounded-md px-1 text-xs font-semibold"
            title={`${l.line ?? ""} ${l.minutes} min`}
          >
            <VehicleIcon leg={l} className="size-3.5 shrink-0" />
            <span className="truncate">{l.line}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Stop by stop, top to bottom, like a timetable. */
export function RouteTimeline({ route, time }: { route: TransitRoute; time: (iso?: string) => string }) {
  const t = useTranslations("transit.route");
  return (
    <ol className="mt-3 text-sm">
      {route.legs.map((l, i) => {
        if (l.mode === "walk")
          return (
            <li key={i} className="grid grid-cols-[4.5rem_1.5rem_1fr] items-center">
              <span />
              <span className="mx-auto h-8 border-l-2 border-dotted border-slate-400" />
              <span className="flex items-center gap-1 text-muted">
                <Footprints className="size-3.5" aria-hidden />
                {t("walk", { minutes: l.minutes })}
              </span>
            </li>
          );
        const c = legColors(l);
        return (
          <li key={i}>
            <div className="grid grid-cols-[4.5rem_1.5rem_1fr] items-center">
              <span className="whitespace-nowrap font-semibold tabular-nums">{time(l.dep)}</span>
              <span className="mx-auto size-3.5 rounded-full border-[3px] bg-white" style={{ borderColor: c.bg }} />
              <span className="font-medium">{l.fromStop ?? "–"}</span>
            </div>
            <div className="grid grid-cols-[4.5rem_1.5rem_1fr]">
              <span />
              <span className="mx-auto w-1.5 rounded-full" style={{ background: c.bg }} />
              <span className="py-2">
                <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold" style={{ background: c.bg, color: c.fg }}>
                  <VehicleIcon leg={l} className="size-3.5" />
                  {l.line ?? "?"}
                </span>
                {l.headsign && <span className="ml-1.5">{t("towards", { headsign: l.headsign })}</span>}
                <span className="block text-xs text-muted">
                  {t("rideMinutes", { minutes: l.minutes })}
                  {l.agency ? ` · ${l.agency}` : ""}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-[4.5rem_1.5rem_1fr] items-center">
              <span className="whitespace-nowrap font-semibold tabular-nums">{time(l.arr)}</span>
              <span className="mx-auto size-3.5 rounded-full border-[3px] bg-white" style={{ borderColor: c.bg }} />
              <span className="font-medium">{l.toStop ?? "–"}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Price at the top right of a connection, plus a short note what it is. */
export function PriceTag({ price }: { price: RoutePrice }) {
  const t = useTranslations("transit.route");
  const format = useFormatter();
  const eur = (v: number) => format.number(v, { style: "currency", currency: "EUR" });
  const main =
    price.kind === "fare" ? eur(price.amount)
    : price.kind === "single" ? `≈ ${eur(price.amount)}`
    : price.kind === "range" ? t("priceFrom", { price: eur(price.min) })
    : price.kind === "longDistance" ? t("priceBahn")
    : t("priceDticketOnly");
  const note =
    price.kind === "fare" ? t("priceFare")
    : price.kind === "single" ? t("priceSingle", { network: price.network })
    : price.kind === "range" ? t("priceRange", { network: price.network })
    : price.kind === "longDistance" ? t("priceLong")
    : t("priceCross");
  return (
    <span className="text-right">
      <span className={price.kind === "longDistance" || price.kind === "dticketOnly" ? "text-sm font-semibold" : "font-semibold"}>{main}</span>
      <span className="block text-xs font-normal text-muted">{note}</span>
    </span>
  );
}

/** Green chip when the Deutschlandticket covers the whole connection. */
export function DticketChip({ route }: { route: TransitRoute }) {
  const t = useTranslations("transit.route");
  if (!dticketCovers(route)) return null;
  return (
    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">
      <TicketCheck className="size-3.5" aria-hidden />
      {t("dticketChip")}
    </span>
  );
}
