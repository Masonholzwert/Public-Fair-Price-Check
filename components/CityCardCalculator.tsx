"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import type { CityActivities } from "@/lib/data/activities";
import { getTransit } from "@/lib/data/transit";

export default function CityCardCalculator({
  data,
  cityId,
}: {
  data: CityActivities;
  cityId: string;
}) {
  const t = useTranslations("activities.card");
  const format = useFormatter();
  const [picked, setPicked] = useState<string[]>([]);

  const card = data.card;
  if (!card) return null; // this city has no card

    // Only places with a known price, no price ranges (like cinema)
  const paid = data.activities
    .filter((a) => a.price !== null && a.price > 0 && a.priceMax === undefined)
    .map((a) => ({ ...a, price: a.price as number }));
  const dayTicket = getTransit(cityId)?.tickets.day ?? 0;

  const eur = (value: number) =>
    format.number(value, { style: "currency", currency: "EUR" });

  const chosen = paid.filter((a) => picked.includes(a.id));
  const entries = chosen.reduce((sum, a) => sum + a.price, 0);
  const entriesWithCard = chosen.reduce(
    (sum, a) => sum + a.price * (1 - (a.cardDiscount ?? 0)),
    0
  );

  const without = entries + (card.includesTransit ? dayTicket : 0);
  const withCard = card.oneDay + entriesWithCard;
  const diff = Math.round((without - withCard) * 100) / 100;

  // Tick or untick a place
  const toggle = (id: string) =>
    setPicked((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    );

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="font-semibold">{t("title", { card: card.name })}</p>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>

      {/* Checkboxes */}
      <div className="mt-3 flex flex-wrap gap-2">
        {paid.map((a) => {
          const on = picked.includes(a.id);
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => toggle(a.id)}
              aria-pressed={on}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                on ? "gloss-primary text-white" : "glass shadow-card"
              }`}
            >
              {a.name} ({eur(a.price)})
            </button>
          );
        })}
      </div>

      {chosen.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t("pickOne")}</p>
      ) : (
        <>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">{t("withoutCard")}</dt>
              <dd className="font-semibold">{eur(without)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">{t("withCard", { card: card.name })}</dt>
              <dd className="font-semibold">{eur(withCard)}</dd>
            </div>
          </dl>
          <p className={`mt-3 text-sm font-medium ${diff > 0 ? "text-fair" : "text-muted"}`}>
            {Math.abs(diff) < 0.5
              ? t("even")
              : diff > 0
                ? t("worth", { amount: eur(diff) })
                : t("notWorth", { amount: eur(-diff) })}
          </p>
        </>
      )}

      <p className="mt-2 text-xs text-muted">{t("note")}</p>
    </div>
  );
}