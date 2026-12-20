"use client";

import { useState } from "react";
import { Bell, BellRing } from "lucide-react";
import { useTranslations } from "next-intl";
import PremiumLock from "@/components/ui/PremiumLock";
import { addAlert, removeAlert, type FuelAlert, type FuelType } from "@/lib/client/fuelAlerts";

/** Bell on a station: set "tell me below X €" (Premium) or a lock (Normal). */
export default function FuelAlertButton({
  stationId,
  stationLabel,
  fuelType,
  currentPrice,
  locked,
  loggedIn,
  existing,
}: {
  stationId: string;
  stationLabel: string;
  fuelType: FuelType;
  currentPrice: number | null;
  locked: boolean;
  loggedIn: boolean;
  existing?: FuelAlert;
}) {
  const t = useTranslations("premium");
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(() =>
    currentPrice ? (Math.floor((currentPrice - 0.02) * 100) / 100 + 0.009).toFixed(3) : ""
  );
  const [busy, setBusy] = useState(false);

  if (locked) {
    return (
      <PremiumLock note={t("lockedNote")} small>
        {t("alertButton")}
      </PremiumLock>
    );
  }

  if (existing) {
    return (
      <button
        type="button"
        onClick={() => removeAlert(existing.id)}
        title={t("alertRemove")}
        className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary"
      >
        <BellRing className="size-3.5" aria-hidden />
        {t("alertActive", { price: Number(existing.target_price).toFixed(3) })}
      </button>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        disabled={!loggedIn}
        title={loggedIn ? undefined : t("loginToSave")}
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-muted hover:bg-primary-soft disabled:opacity-50"
      >
        <Bell className="size-3.5" aria-hidden />
        {t("alertButton")}
      </button>
    );
  }

  async function save() {
    const price = Number(value.replace(",", "."));
    if (!Number.isFinite(price) || price <= 0 || price >= 5) return;
    setBusy(true);
    // Ask for desktop notifications once (Mac app shows them)
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      await Notification.requestPermission().catch(() => undefined);
    }
    await addAlert({ station_id: stationId, station_label: stationLabel, fuel_type: fuelType, target_price: price });
    setBusy(false);
    setOpen(false);
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 text-xs">
      {t("alertBelow")}
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-16 rounded-lg border border-border px-1.5 py-0.5 tabular-nums"
        aria-label={t("alertBelow")}
      />
      €
      <button
        type="button"
        disabled={busy}
        onClick={save}
        className="rounded-full bg-primary px-2.5 py-0.5 font-semibold text-white disabled:opacity-50"
      >
        {t("alertSave")}
      </button>
      <button type="button" onClick={() => setOpen(false)} className="text-muted underline">
        {t("cancel")}
      </button>
    </span>
  );
}
