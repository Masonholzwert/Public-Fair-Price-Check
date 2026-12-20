"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import type { GymChain } from "@/lib/data/fitness";

/**
 * Day pass vs. membership (Mac app first, FEATURES.fitnessExtras).
 * Gyms don't publish day-pass prices in one place, so the user types the
 * price their gym asks; we only compare it with the membership prices we have.
 */
/** chains = only the ones in or near the selected town (never empty). */
export default function DayPassCalc({ chains }: { chains: GymChain[] }) {
  const t = useTranslations("extras.fitness");
  const format = useFormatter();
  const [chainId, setChainId] = useState(chains[0].id);
  // Chains that publish a day-pass price fill it in; the user can still change it
  const [dayPrice, setDayPrice] = useState(chains[0].dayPass?.toString() ?? "");
  const [visits, setVisits] = useState(4);

  const eur = (n: number) => format.number(n, { style: "currency", currency: "EUR" });
  const chain = chains.find((g) => g.id === chainId) ?? chains[0];
  // Everything spread over a month (sign-up + yearly fees included)
  const monthAllIn = Math.round((chain.monthly + (chain.signUp + chain.yearlyFees) / 12) * 100) / 100;
  const price = Number(dayPrice.replace(",", "."));
  const valid = Number.isFinite(price) && price > 0 && price < 100;
  const dayTotal = valid ? Math.round(price * visits * 100) / 100 : 0;
  const breakEven = valid ? Math.ceil(monthAllIn / price) : 0;
  const memberWins = valid && monthAllIn < dayTotal;

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <CalendarDays className="size-5 text-primary" aria-hidden />
        {t("title")}
      </p>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">{t("chain")}</span>
          <select
            value={chainId}
            onChange={(e) => {
              setChainId(e.target.value);
              const known = chains.find((g) => g.id === e.target.value)?.dayPass;
              if (known !== undefined) setDayPrice(known.toString());
            }}
            className="rounded-xl border border-border bg-surface px-3 py-2"
          >
            {chains.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({eur(g.monthly)})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">{t("dayPrice")}</span>
          <input
            inputMode="decimal"
            value={dayPrice}
            onChange={(e) => setDayPrice(e.target.value)}
            placeholder={t("dayPricePlaceholder")}
            className="rounded-xl border border-border bg-surface px-3 py-2"
          />
        </label>
      </div>

      <label className="mt-3 flex flex-col gap-2 text-sm">
        <span className="flex justify-between">
          <span>{t("visits")}</span>
          <span className="font-semibold">{visits}</span>
        </span>
        <input
          type="range"
          min={1}
          max={20}
          value={visits}
          onChange={(e) => setVisits(Number(e.target.value))}
          className="accent-[var(--color-primary)]"
        />
      </label>

      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">{t("membership", { name: chain.name })}</dt>
          <dd className="font-semibold">{eur(monthAllIn)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">{t("dayPasses", { count: visits })}</dt>
          <dd className="font-semibold">{valid ? eur(dayTotal) : "–"}</dd>
        </div>
      </dl>

      {valid ? (
        <>
          <p className={`mt-3 text-sm font-medium ${memberWins ? "text-fair" : ""}`}>
            {memberWins
              ? t("memberWins", { amount: eur(dayTotal - monthAllIn) })
              : t("dayWins", { amount: eur(monthAllIn - dayTotal) })}
          </p>
          <p className="mt-1 text-sm text-muted">{t("breakEven", { count: breakEven })}</p>
        </>
      ) : (
        <p className="mt-3 text-sm text-muted">{t("enterPrice")}</p>
      )}
      {chain.dayPass !== undefined && (
        <p className="mt-2 text-xs text-muted">
          {t("knownDayPass", { name: chain.name, price: eur(chain.dayPass) })}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">{t("note")}</p>
    </div>
  );
}
