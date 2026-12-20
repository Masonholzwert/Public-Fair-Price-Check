"use client";

import { Clock, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useNoonRule } from "@/lib/fuelRules";

/**
 * "Best time to fuel" (Premium extra). Based on the well-known daily
 * price pattern in Germany (ADAC): expensive in the morning, cheapest in
 * the evening. While the 12-Uhr-Regel applies (until 31 Dec 2026) it shows
 * the noon pattern instead: one price rise at 12, cheapest just before. Static knowledge – no API call. Normal: blurred + lock and
 * a "get the app" link (Premium is only sold in the phone app).
 */
// Rough price level per hour 0–23 (1 = most expensive, 0 = cheapest)
export const LEVEL = [
  0.45, 0.5, 0.55, 0.6, 0.7, 0.85, 0.95, 1, 0.85, 0.65, 0.55, 0.6, 0.7, 0.55, 0.45, 0.55, 0.6,
  0.5, 0.35, 0.2, 0.1, 0.12, 0.4, 0.42,
];

// Under the 12-Uhr-Regel: prices only rise at noon and fall from there,
// so late morning (just before 12) is cheapest and 12–14 h most expensive.
export const NOON_LEVEL = [
  0.4, 0.38, 0.36, 0.34, 0.32, 0.3, 0.28, 0.25, 0.22, 0.18, 0.12, 0.08, 1, 0.95, 0.85, 0.75, 0.68,
  0.6, 0.55, 0.5, 0.47, 0.45, 0.43, 0.42,
];

/** The typical daily pattern: the noon rule's (until 31 Dec 2026) or the usual one. */
export function typicalLevels(noonRule: boolean): number[] {
  return noonRule ? NOON_LEVEL : LEVEL;
}

export default function BestTimeCard({ locked }: { locked: boolean }) {
  const t = useTranslations("premium");
  const hour = new Date().getHours();
  const noon = useNoonRule();
  const levels = typicalLevels(noon);

  const body = (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 font-semibold">
        <Clock className="size-5 text-primary" aria-hidden />
        {t("bestTimeTitle")}
      </p>
      <div className="flex h-16 items-end gap-0.5" aria-hidden>
        {levels.map((l, h) => (
          <div
            key={h}
            className={`flex-1 rounded-t ${
              l <= 0.2 ? "bg-fair" : l >= 0.85 ? "bg-above-normal/70" : "bg-slate-300"
            } ${h === hour ? "ring-2 ring-slate-900" : ""}`}
            style={{ height: `${20 + l * 80}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted" aria-hidden>
        <span>0</span>
        <span>6</span>
        <span>12</span>
        <span>18</span>
        <span>23</span>
      </div>
      <p className="text-sm">{t(noon ? "bestTimeTextNoon" : "bestTimeText")}</p>
      <p className="text-xs text-muted">{t(noon ? "bestTimeSourceNoon" : "bestTimeSource")}</p>
    </div>
  );

  if (!locked) return <div className="rounded-card border border-border bg-surface p-4 shadow-sm">{body}</div>;

  return (
    <div className="relative overflow-hidden rounded-card border border-border bg-surface p-4 shadow-sm">
      <div className="pointer-events-none select-none blur-[5px]" aria-hidden>
        {body}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/30 text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
          <Lock className="size-4" aria-hidden /> Premium
        </span>
        <span className="text-sm font-medium text-slate-700">{t("inApp")}</span>
        <Link href="/premium" className="text-sm font-semibold text-primary underline">
          {t("getApp")}
        </Link>
      </div>
    </div>
  );
}
