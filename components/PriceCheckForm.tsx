"use client";

import { useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input, { Select } from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import PriceRatingBadge from "@/components/ui/PriceRatingBadge";

type ItemOption = {
  id: string;
  category: "drink" | "food" | "seasonal";
  name: string;
  unit: string;
};
type ZoneOption = { id: string; name: string };

type RateResponse = {
  rating: "fair" | "bit_high" | "above_normal";
  limitedData: boolean;
  reference: { min: number; typical: number; max: number; source: string };
};

const categoryOrder = ["drink", "food", "seasonal"] as const;

const resultCardCls: Record<RateResponse["rating"], string> = {
  fair: "border-fair/40 bg-fair/5",
  bit_high: "border-bit-high/40 bg-bit-high/5",
  above_normal: "border-above-normal/40 bg-above-normal/5",
};

export default function PriceCheckForm({
  items,
  zones,
}: {
  items: ItemOption[];
  zones: ZoneOption[];
}) {
  const t = useTranslations("priceCheck");
  const tCommon = useTranslations("common");
  const format = useFormatter();

  const [itemId, setItemId] = useState(items[0]?.id ?? "");
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [priceText, setPriceText] = useState("");
  const [result, setResult] = useState<RateResponse | null>(null);
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  const selectedItem = items.find((i) => i.id === itemId);

  const eur = (n: number) =>
    format.number(n, { style: "currency", currency: "EUR" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Accept both "4,50" (German) and "4.50".
    const price = Number(priceText.replace(",", "."));
    if (!Number.isFinite(price) || price <= 0) return;

    setPending(true);
    setError(false);
    setResult(null);
    try {
      const res = await fetch("/api/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, zoneId, price }),
      });
      if (!res.ok) throw new Error(`rate failed (${res.status})`);
      setResult(await res.json());
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t("itemLabel")}</span>
          <Select
            value={itemId}
            onChange={(e) => {
              setItemId(e.target.value);
              setResult(null);
            }}
          >
            {categoryOrder.map((cat) => (
              <optgroup
                key={cat}
                label={t(
                  cat === "drink"
                    ? "categoryDrink"
                    : cat === "food"
                      ? "categoryFood"
                      : "categorySeasonal"
                )}
              >
                {items
                  .filter((i) => i.category === cat)
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.unit})
                    </option>
                  ))}
              </optgroup>
            ))}
          </Select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t("zoneLabel")}</span>
          <Select
            value={zoneId}
            onChange={(e) => {
              setZoneId(e.target.value);
              setResult(null);
            }}
          >
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </Select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t("priceLabel")}</span>
          <div className="relative">
            <Input
              type="text"
              inputMode="decimal"
              value={priceText}
              onChange={(e) => setPriceText(e.target.value)}
              placeholder={t("pricePlaceholder")}
              required
              className="pr-9"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
              €
            </span>
          </div>
        </label>

        <Button type="submit" disabled={pending || !priceText.trim()}>
          {pending ? tCommon("loading") : t("submit")}
        </Button>
      </Card>

      {error && (
        <p className="rounded-xl border border-above-normal/40 bg-above-normal/10 p-3 text-sm text-above-normal">
          {tCommon("error")}
        </p>
      )}

      {result && (
        <Card className={resultCardCls[result.rating]} role="status">
          <PriceRatingBadge
            rating={result.rating}
            label={t(
              result.rating === "fair"
                ? "resultFair"
                : result.rating === "bit_high"
                  ? "resultBitHigh"
                  : "resultAboveNormal"
            )}
          />
          <p className="mt-3 text-sm">
            {t("typicalRange", {
              min: eur(result.reference.min),
              max: eur(result.reference.max),
            })}{" "}
            {selectedItem && t("perUnit", { unit: selectedItem.unit })}
          </p>
          <p className="mt-1 text-sm">
            {t("typical", { typical: eur(result.reference.typical) })}
          </p>
          {result.limitedData && (
            <div className="mt-3">
              <Badge tone="neutral">{tCommon("limitedData")}</Badge>
            </div>
          )}
        </Card>
      )}
    </form>
  );
}
