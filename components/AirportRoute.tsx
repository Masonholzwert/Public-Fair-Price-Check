"use client";

import { Plane } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { AirportRoute as Route } from "@/lib/data/transit";
import { estimateFare } from "@/lib/data/taxi-tariff";

export default function AirportRoute({ route, cityId }: { route: Route; cityId: string }) {
  const t = useTranslations("transit.airport");
  const format = useFormatter();

  const eur = (value: number) =>
    format.number(value, { style: "currency", currency: "EUR" });
  const eurWhole = (value: number) =>
    format.number(Math.round(value), {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    });

  // Taxi price with your normal taxi formula
  const taxi = estimateFare(route.taxiKm, route.taxiMin, cityId);

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <Plane className="size-5 text-primary" aria-hidden />
        {t("title")} · {route.name}
      </p>
      <p className="mt-1 text-sm text-muted">
        {t("route", { lines: route.lines, minutes: route.minutes })}
      </p>

      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">
            {t("ticket")} ({route.ticket === "single" ? t("ticketSingle") : t("ticketAirportDay")})
          </dt>
          <dd className="font-semibold">{eur(route.price)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">{t("taxi")}</dt>
          <dd className="font-semibold">
            {t("taxiPrice", { price: eurWhole(taxi.baseEstimate) })}
          </dd>
        </div>
      </dl>

      <p
        className={`mt-3 text-sm ${
          route.cityTicketValid ? "text-fair" : "text-bit-high"
        }`}
      >
        {route.cityTicketValid ? t("cityTicketOk") : t("cityTicketWarning")}
      </p>
    </div>
  );
}