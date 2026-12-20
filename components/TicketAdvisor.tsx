"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { OlliPerch, olliLane } from "@/components/olli/Olli";
import { compareTickets, type TransitInfo } from "@/lib/data/transit";

export default function TicketAdvisor({ transit }: { transit: TransitInfo }) {
  const t = useTranslations("transit.advisor");
  const tOlli = useTranslations("olli");
  const format = useFormatter();
  const [rides, setRides] = useState(2);
  const [people, setPeople] = useState(1);

  const options = compareTickets(transit, rides, people);
  if (options.length < 2) return null; // nothing to compare

  const eur = (value: number) =>
    format.number(value, { style: "currency", currency: "EUR" });
  const cheapest = options[0];
  const singles = options.find((o) => o.id === "single");
  const saving = singles ? singles.total - cheapest.total : 0;

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="font-semibold">{t("title")}</p>

      {/* Inputs */}
      <div className="mt-4 space-y-3">
        <Stepper label={t("rides")} value={rides} onChange={setRides} min={1} max={10} t={t} />
        <Stepper label={t("people")} value={people} onChange={setPeople} min={1} max={5} t={t} />
      </div>

      {/* Results */}
      <ul className="mt-4 space-y-2">
        {options.map((o, i) => (
          <li
            key={o.id}
            className={`relative flex items-center justify-between rounded-xl px-3 py-2 ${
              i === 0 ? "bg-primary-soft font-semibold" : ""
            }`}
            style={i === 0 ? { marginTop: olliLane("transit") } : undefined}
          >
            {/* Olli the conductor peeks up and stamps the cheapest ticket */}
            {i === 0 && (
              <OlliPerch
                act="transit"
                trigger={`${o.id}:${o.count}`}
                stamp={tOlli("stamp")}
                tip={tOlli("tipTransit", { option: t(`option.${o.id}`, { count: o.count }), price: eur(o.total) })}
              />
            )}
            <span>{t(`option.${o.id}`, { count: o.count })}</span>
            <span className="flex items-center gap-2">
              {eur(o.total)}
              {i === 0 && (
                <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-white">
                  {t("cheapest")}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>

      {saving > 0 && (
        <p className="mt-3 text-sm text-fair">
          {t("save", { amount: eur(saving) })}
        </p>
      )}
      <p className="mt-2 text-xs text-muted">{t("note")}</p>
    </div>
  );
}

// A row with a label and – / + buttons
function Stepper({
  label,
  value,
  onChange,
  min,
  max,
  t,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  t: (key: "less" | "more") => string;
}) {
  const btn =
    "flex size-9 items-center justify-center rounded-full glass shadow-card disabled:opacity-40";
  return (
    <div className="flex items-center justify-between">
      <span>{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={btn}
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label={t("less")}
        >
          <Minus className="size-4" />
        </button>
        <span className="w-6 text-center text-lg font-semibold">{value}</span>
        <button
          type="button"
          className={btn}
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label={t("more")}
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}