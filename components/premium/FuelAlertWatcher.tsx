"use client";

import { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePlanInfo } from "@/lib/client/session";
import { listAlerts, markNotified, type FuelAlert } from "@/lib/client/fuelAlerts";

/**
 * Checks the user's fuel price alerts every 15 minutes while the Mac app
 * is open (Premium extra). One Tankerkönig request for up to 10 stations,
 * cached on the server. Shows a Mac notification + a banner in the page.
 * Each alert notifies at most once every 6 hours.
 */
const EVERY_MS = 15 * 60 * 1000;
const QUIET_MS = 6 * 60 * 60 * 1000;

type Hit = { alert: FuelAlert; price: number };

export default function FuelAlertWatcher() {
  const t = useTranslations("premium");
  const info = usePlanInfo();
  const active = info?.modesActive === true && info.plan === "premium" && info.loggedIn;
  const [hits, setHits] = useState<Hit[]>([]);

  useEffect(() => {
    if (!active) return;
    let alive = true;

    async function check() {
      const alerts = await listAlerts();
      if (!alive || !alerts || alerts.length === 0) return;
      // "area:…" alerts (phone app, "anywhere near me") are checked by the server timer only
      const ids = [...new Set(alerts.map((a) => a.station_id).filter((id) => !id.startsWith("area:")))].slice(0, 10);
      if (ids.length === 0) return;
      const res = await fetch(`/api/fuel/prices?ids=${ids.join(",")}`).catch(() => null);
      if (!res?.ok) return;
      const { prices } = (await res.json()) as {
        prices: Record<string, { open: boolean; e5: number | null; e10: number | null; diesel: number | null }>;
      };
      const now = Date.now();
      const found: Hit[] = [];
      for (const a of alerts) {
        const p = prices[a.station_id];
        const price = p?.[a.fuel_type];
        if (!p?.open || price == null || price > Number(a.target_price)) continue;
        if (a.last_notified_at && now - new Date(a.last_notified_at).getTime() < QUIET_MS) continue;
        found.push({ alert: a, price });
        await markNotified(a.id);
        const label = a.fuel_type === "diesel" ? "Diesel" : a.fuel_type.toUpperCase();
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification(t("alertNotifyTitle"), {
            body: `${a.station_label ?? ""}: ${label} ${price.toFixed(3)} €`,
          });
        }
      }
      if (alive && found.length) setHits((h) => [...found, ...h].slice(0, 5));
    }

    check();
    const timer = setInterval(check, EVERY_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [active, t]);

  if (hits.length === 0) return null;
  return (
    <div className="fixed right-4 bottom-20 z-50 flex w-80 flex-col gap-2 md:bottom-6">
      {hits.map((h, i) => (
        <div key={`${h.alert.id}-${i}`} className="flex items-start gap-2 rounded-xl bg-slate-900 p-3 text-sm text-white shadow-lg">
          <BellRing className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden />
          <p className="flex-1">
            <span className="font-semibold">{t("alertNotifyTitle")}</span>
            <br />
            {h.alert.station_label}:{" "}
            {h.alert.fuel_type === "diesel" ? "Diesel" : h.alert.fuel_type.toUpperCase()}{" "}
            {h.price.toFixed(3)} €
          </p>
          <button type="button" aria-label="Close" onClick={() => setHits((x) => x.filter((_, j) => j !== i))}>
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
