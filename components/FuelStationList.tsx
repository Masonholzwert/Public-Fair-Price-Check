"use client";

import { useState } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import Badge from "@/components/ui/Badge";
import FuelPrice from "@/components/FuelPrice";
import FuelAlertButton from "@/components/premium/FuelAlertButton";
import type { FuelAlert } from "@/lib/client/fuelAlerts";
import { OlliPerch, olliLane } from "@/components/olli/Olli";
import { pumpPrice } from "@/lib/pumpPrice";

export type Station = {
  id: string;
  name: string;
  brand: string;
  street: string;
  place: string;
  distKm: number;
  isOpen: boolean;
  lat: number;
  lng: number;
  e5: number | null;
  e10: number | null;
  diesel: number | null;
};

type FuelType = "e5" | "e10" | "diesel";

/** Fuel-type switch plus the sorted station list; cheapest highlighted. */
export default function FuelStationList({
  stations,
  extras,
}: {
  stations: Station[];
  /** Premium extras (Mac app): price alert bell per station */
  extras?: { locked: boolean; loggedIn: boolean; alerts: FuelAlert[] };
}) {
  const t = useTranslations("fuel");
  const tOlli = useTranslations("olli");
  const locale = useLocale();
  const format = useFormatter();
  const [fuelType, setFuelType] = useState<FuelType>("e5");

  const sorted = [...stations].sort((a, b) => {
    const pa = a[fuelType];
    const pb = b[fuelType];
    if (pa === null) return 1;
    if (pb === null) return -1;
    return pa - pb;
  });
  const cheapestId = sorted.find((s) => s[fuelType] !== null)?.id;
  // Olli's bubble: how far the cheapest station is below the average
  const prices = sorted.map((s) => s[fuelType]).filter((p): p is number => p !== null);
  const saveCt =
    prices.length > 1 ? Math.round((prices.reduce((a, b) => a + b, 0) / prices.length - prices[0]) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{t("fuelType")}:</span>
        {(["e5", "e10", "diesel"] as const).map((ft) => (
          <button
            key={ft}
            onClick={() => setFuelType(ft)}
            className={`rounded-full px-3 py-1 text-sm font-medium transition ${
              fuelType === ft
                ? "bg-primary text-white"
                : "border border-border bg-surface text-muted hover:bg-primary-soft"
            }`}
          >
            {ft === "diesel" ? "Diesel" : ft.toUpperCase()}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-2">
        {sorted.map((s) => {
          const price = s[fuelType];
          const isCheapest = s.id === cheapestId;
          return (
            <li
              key={s.id}
              className={`relative rounded-card border bg-surface p-4 shadow-sm ${
                isCheapest ? "border-primary/60 bg-primary-soft/50" : "border-border"
              }`}
              style={isCheapest ? { marginTop: olliLane("fuel") } : undefined}
            >
              {/* Olli slides onto the cheapest station when the prices arrive */}
              {isCheapest && (
                <OlliPerch
                  act="fuel"
                  trigger={`${s.id}:${fuelType}:${stations.length}`}
                  label={saveCt >= 1 ? tOlli("fuelSave", { ct: saveCt }) : tOlli("fuelBest")}
                  tip={tOlli("tipFuel", {
                    count: prices.length,
                    station: s.brand || s.name,
                    price: pumpPrice(price ?? 0, locale),
                  })}
                />
              )}
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">
                  {s.brand || s.name}
                  {isCheapest && (
                    <Badge tone="primary" className="ml-2 align-middle">
                      {t("cheapest")}
                    </Badge>
                  )}
                </p>
                <p className="whitespace-nowrap text-xl font-bold tabular-nums">
                  {price !== null ? <FuelPrice value={price} /> : t("noPrice")}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted">
                {s.street}, {s.place} ·{" "}
                {t("distance", { km: format.number(s.distKm) })} ·{" "}
                <span className={s.isOpen ? "text-fair" : "text-above-normal"}>
                  {s.isOpen ? t("open") : t("closed")}
                </span>
              </p>
              {extras && (
                <div className="mt-2">
                  <FuelAlertButton
                    stationId={s.id}
                    stationLabel={s.brand || s.name}
                    fuelType={fuelType}
                    currentPrice={price}
                    locked={extras.locked}
                    loggedIn={extras.loggedIn}
                    existing={extras.alerts.find(
                      (a) => a.station_id === s.id && a.fuel_type === fuelType
                    )}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
