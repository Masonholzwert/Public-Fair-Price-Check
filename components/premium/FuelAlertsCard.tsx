"use client";

import { BellRing, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { removeAlert, type FuelAlert } from "@/lib/client/fuelAlerts";

/** List of the user's fuel price alerts (Premium). */
export default function FuelAlertsCard({ alerts }: { alerts: FuelAlert[] }) {
  const t = useTranslations("premium");
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-sm">
      <p className="flex items-center gap-2 font-semibold">
        <BellRing className="size-5 text-primary" aria-hidden />
        {t("alertsTitle")}
      </p>
      {alerts.length === 0 ? (
        <p className="mt-1 text-sm text-muted">{t("alertsEmpty")}</p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {alerts.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-2 py-2 text-sm">
              <span>
                <span className="font-medium">{a.station_label}</span> ·{" "}
                {a.fuel_type === "diesel" ? "Diesel" : a.fuel_type.toUpperCase()} &lt;{" "}
                {Number(a.target_price).toFixed(3)} €
              </span>
              <button
                type="button"
                onClick={() => removeAlert(a.id)}
                aria-label={t("alertRemove")}
                className="text-muted hover:text-above-normal"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted">{t("alertsHint")}</p>
    </div>
  );
}
