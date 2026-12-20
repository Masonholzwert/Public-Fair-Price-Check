"use client";

import { useState } from "react";
import { Ticket } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { DEUTSCHLANDTICKET_PRICE, type TransitInfo } from "@/lib/data/transit";

/**
 * "Is the Deutschlandticket worth it for me?" (Mac app first, FEATURES.transitExtras)
 * Compares a month of single tickets (or day tickets, if cheaper per day)
 * with the Deutschlandticket. Uses only the city's real ticket prices.
 */
export default function DeutschlandticketCalc({ transit }: { transit: TransitInfo }) {
  const t = useTranslations("extras.transit");
  const format = useFormatter();
  const [ridesPerWeek, setRidesPerWeek] = useState(6);

  const single = transit.tickets.single;
  if (single === undefined) return null;

  const eur = (n: number) => format.number(n, { style: "currency", currency: "EUR" });

  const ridesPerMonth = Math.round(ridesPerWeek * 4.33);
  const singlesTotal = Math.round(single * ridesPerMonth * 100) / 100;
  const dticket = DEUTSCHLANDTICKET_PRICE;
  const breakEven = Math.ceil(dticket / single); // rides per month
  const dticketWins = singlesTotal > dticket;
  const diff = Math.abs(singlesTotal - dticket);

  // Bar widths (the bigger one = 100 %)
  const max = Math.max(singlesTotal, dticket);

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <Ticket className="size-5 text-primary" aria-hidden />
        {t("title")}
      </p>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>

      <label className="mt-4 flex flex-col gap-2">
        <span className="flex justify-between text-sm">
          <span>{t("ridesPerWeek")}</span>
          <span className="font-semibold">{ridesPerWeek}</span>
        </span>
        <input
          type="range"
          min={1}
          max={20}
          value={ridesPerWeek}
          onChange={(e) => setRidesPerWeek(Number(e.target.value))}
          className="accent-[var(--color-primary)]"
        />
      </label>

      <div className="mt-4 space-y-2 text-sm">
        <div>
          <div className="flex justify-between">
            <span>{t("singles", { count: ridesPerMonth, price: eur(single) })}</span>
            <span className="font-semibold">{eur(singlesTotal)}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-slate-200">
            <div
              className={`h-2 rounded-full ${dticketWins ? "bg-above-normal/70" : "bg-fair"}`}
              style={{ width: `${(singlesTotal / max) * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between">
            <span>{t("dticket")}</span>
            <span className="font-semibold">{eur(dticket)}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-slate-200">
            <div
              className={`h-2 rounded-full ${dticketWins ? "bg-fair" : "bg-slate-400"}`}
              style={{ width: `${(dticket / max) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <p className={`mt-3 text-sm font-medium ${dticketWins ? "text-fair" : ""}`}>
        {dticketWins ? t("dticketWins", { amount: eur(diff) }) : t("singlesWin", { amount: eur(diff) })}
      </p>
      <p className="mt-1 text-sm text-muted">{t("breakEven", { count: breakEven })}</p>
      <p className="mt-2 text-xs text-muted">{t("note")}</p>
    </div>
  );
}
