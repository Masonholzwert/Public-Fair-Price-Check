"use client";

import { useState, useSyncExternalStore } from "react";
import { LineChart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { typicalLevels } from "@/components/premium/BestTimeCard";
import { useNoonRule } from "@/lib/fuelRules";
import { useFuelDay } from "@/lib/client/fuelDay";
import type { FuelType } from "@/lib/fuelRoute";

const W = 320;
const H = 140;
const PAD = { l: 34, r: 8, t: 10, b: 20 };

const noSubscribe = () => () => {};

// Minutes since midnight, read in the browser only (server/prerender: no "now" line).
function useNowMinute(): number | null {
  return useSyncExternalStore(
    noSubscribe,
    () => new Date().getHours() * 60 + new Date().getMinutes(),
    () => null
  );
}

/**
 * Today's price curve (Mac app first, FEATURES.fuelExtras).
 * Line = cheapest open price at each of YOUR checks today (real data).
 * Grey bars behind = the typical daily pattern (noon rule until 31 Dec 2026, then ADAC), for orientation.
 */
export default function FuelDayChart({ cityId, cityName }: { cityId: string; cityName: string }) {
  const t = useTranslations("extras.fuel");
  const locale = useLocale();
  const points = useFuelDay(cityId);
  const noonRule = useNoonRule();
  const [fuel, setFuel] = useState<FuelType>("e10");

  const data = points.filter((p) => p[fuel] !== null).map((p) => ({ min: p.min, v: p[fuel] as number }));
  const values = data.map((d) => d.v);
  const lo = values.length ? Math.min(...values) - 0.02 : 1.6;
  const hi = values.length ? Math.max(...values) + 0.02 : 1.8;

  const x = (min: number) => PAD.l + (min / 1440) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
  const fmt = (v: number) => v.toFixed(2).replace(".", locale === "de" ? "," : ".");
  const nowMin = useNowMinute();
  const barW = (W - PAD.l - PAD.r) / 24;

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <LineChart className="size-5 text-primary" aria-hidden />
        {t("dayTitle", { city: cityName })}
      </p>
      <div className="mt-2 flex gap-2">
        {(["e5", "e10", "diesel"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFuel(f)}
            aria-pressed={fuel === f}
            className={`rounded-full px-3 py-1 text-xs font-medium ${fuel === f ? "gloss-primary text-white" : "glass shadow-card"}`}
          >
            {t(`fuelType.${f}`)}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={t("dayTitle", { city: cityName })}>
        {/* Typical pattern (relative, no € scale) */}
        {typicalLevels(noonRule).map((l, h) => (
          <rect
            key={h}
            x={PAD.l + h * barW + 1}
            width={barW - 2}
            y={H - PAD.b - l * (H - PAD.t - PAD.b) * 0.6}
            height={l * (H - PAD.t - PAD.b) * 0.6}
            className="fill-slate-200"
          />
        ))}
        {/* Axes labels */}
        {[0, 6, 12, 18, 24].map((h) => (
          <text key={h} x={x(h * 60)} y={H - 6} textAnchor="middle" className="fill-slate-500 text-[9px]">
            {h}
          </text>
        ))}
        {data.length > 0 &&
          [hi - 0.02, lo + 0.02].map((v, i) => (
            <text key={i} x={PAD.l - 4} y={y(v) + 3} textAnchor="end" className="fill-slate-500 text-[9px]">
              {fmt(v)}
            </text>
          ))}
        {/* Now */}
        {nowMin !== null && <line x1={x(nowMin)} x2={x(nowMin)} y1={PAD.t} y2={H - PAD.b} className="stroke-slate-400" strokeDasharray="3 3" />}
        {/* Your checks */}
        {data.length > 1 && (
          <polyline
            points={data.map((d) => `${x(d.min)},${y(d.v)}`).join(" ")}
            fill="none"
            className="stroke-[var(--color-primary)]"
            strokeWidth={2}
          />
        )}
        {data.map((d) => (
          <circle key={d.min} cx={x(d.min)} cy={y(d.v)} r={3} className="fill-[var(--color-primary)]">
            <title>{`${Math.floor(d.min / 60)}:${String(d.min % 60).padStart(2, "0")} – ${fmt(d.v)} €`}</title>
          </circle>
        ))}
      </svg>

      {data.length < 2 && <p className="mt-2 text-sm text-muted">{t("dayFew")}</p>}
      {data.length >= 2 && (
        <p className="mt-2 text-sm">
          {t("dayRange", { low: fmt(Math.min(...values)), high: fmt(Math.max(...values)) })}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">{t("dayNote")}</p>
    </div>
  );
}
