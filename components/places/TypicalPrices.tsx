"use client";

import { Receipt } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { getReferencePrice } from "@/lib/pricing";
import { getItem } from "@/lib/data/items";
import { zoneForCoord } from "@/lib/data/zones";
import Card from "@/components/ui/Card";

// A small, recognizable selection from our reference-price database.
const SAMPLE_ITEM_IDS = ["cappuccino", "pils-05", "wasser-05", "cola-033"];

/** "Typical prices in this area" box fed by our own zone reference prices. */
export default function TypicalPrices({
  lat,
  lng,
}: {
  lat: number;
  lng: number;
}) {
  const t = useTranslations("places");
  const locale = useLocale();
  const format = useFormatter();

  const zone = zoneForCoord(lat, lng);
  const rows = SAMPLE_ITEM_IDS.flatMap((itemId) => {
    const item = getItem(itemId);
    const ref = getReferencePrice(itemId, zone.id);
    return item && ref ? [{ item, ref }] : [];
  });

  if (rows.length === 0) return null;

  const eur = (n: number) =>
    format.number(n, { style: "currency", currency: "EUR" });

  return (
    <Card>
      <h2 className="flex items-center gap-2 font-semibold">
        <Receipt className="size-4 text-primary" aria-hidden />
        {t("typicalPricesTitle")}
      </h2>
      <ul className="mt-3 flex flex-col gap-1.5 text-sm">
        {rows.map(({ item, ref }) => (
          <li key={item.id} className="flex items-baseline justify-between gap-3">
            <span>
              {locale === "de" ? item.nameDe : item.nameEn}{" "}
              <span className="text-muted">({item.unit})</span>
            </span>
            <span className="whitespace-nowrap font-medium tabular-nums">
              {eur(ref.min)} – {eur(ref.max)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted">
        {t("typicalPricesNote", {
          zone: locale === "de" ? zone.nameDe : zone.nameEn,
        })}
      </p>
    </Card>
  );
}
