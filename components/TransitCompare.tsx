"use client";

import { ArrowRight, TramFront } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { getTransit } from "@/lib/data/transit";
import { Link } from "@/i18n/navigation";
import type { Coord } from "@/lib/geo";

type Props = {
  cityId: string;
  from: string;       // start address as typed
  to: string;         // destination address as typed
  distanceKm: number; // from the taxi route
  taxiPrice: number;  // lowest taxi estimate in euros
  fromCoord?: Coord;
  toCoord?: Coord;
};

export default function TransitCompare({ cityId, from, to, distanceKm, taxiPrice, fromCoord, toCoord }: Props) {
  const t = useTranslations("transit.compare");
  const format = useFormatter();
  const transit = getTransit(cityId);
  const single = transit?.tickets.single;

  const eur = (value: number) =>
    format.number(value, { style: "currency", currency: "EUR" });

  // Rough estimate: about 18 km/h on average + 8 min walking and waiting
  const minutes = Math.round((distanceKm / 18) * 60 + 8);
  const saving = single !== undefined ? Math.round(taxiPrice - single) : 0;

  // Our own Bus & Bahn search with both addresses filled in; Google Maps
  // only if the taxi route has no exact points.
  const ll = (c: Coord) => `${c.lat.toFixed(6)},${c.lng.toFixed(6)}`;
  const routeHref =
    fromCoord && toCoord
      ? "/transit?" +
        new URLSearchParams({ from: ll(fromCoord), fromName: from, to: ll(toCoord), toName: to }).toString()
      : null;
  const mapsUrl =
    "https://www.google.com/maps/dir/?api=1" +
    `&origin=${encodeURIComponent(from)}` +
    `&destination=${encodeURIComponent(to)}` +
    "&travelmode=transit";
  const linkClass = "mt-4 inline-flex items-center gap-1 font-medium text-primary underline";

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <TramFront className="size-5 text-primary" aria-hidden />
        {t("title")}
      </p>

      <dl className="mt-3 space-y-1 text-sm">
        {single !== undefined && (
          <div className="flex justify-between">
            <dt className="text-muted">{t("single")}</dt>
            <dd className="font-semibold">{eur(single)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted">{t("time")}</dt>
          <dd className="font-semibold">{t("minutes", { minutes })}</dd>
        </div>
      </dl>

      {saving > 0 && (
        <p className="mt-3 text-sm text-fair">{t("save", { amount: eur(saving) })}</p>
      )}

      {routeHref ? (
        <Link href={routeHref} className={linkClass}>
          {t("link")}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      ) : (
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
          {t("link")}
          <ArrowRight className="size-4" aria-hidden />
        </a>
      )}

      <p className="mt-2 text-xs text-muted">{t("note")}</p>
    </div>
  );
}