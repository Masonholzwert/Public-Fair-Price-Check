"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import AddressInput, { type Suggestion } from "@/components/AddressInput";
import { taxiTariffFor } from "@/lib/data/taxi-tariff";
import { getCity } from "@/lib/cities";
import TransitCompare from "@/components/TransitCompare";
import TaxiExtras, { type TaxiResult } from "@/components/extras/TaxiExtras";
import { useFeature } from "@/lib/client/macApp";
import { OlliLoading, OlliTaxi } from "@/components/olli/Olli";

type TaxiResponse = TaxiResult & {
  routeEstimated?: boolean;
  tariff: { baseFare: number; perKm: number; perHourWaiting: number };
};

export default function TaxiForm() {
  const t = useTranslations("taxi");
  const tCommon = useTranslations("common");
  const tOlli = useTranslations("olli");
  const locale = useLocale();
  const format = useFormatter();
  const { city } = useCity();
  const cityName = locale === "de" ? city.name.de : city.name.en;
  const example = `${city.exampleStreet}, ${cityName}`;
  const { tariff, nearby } = taxiTariffFor(city.id);
  const nearbyName = nearby ? getCity(nearby.cityId).name[locale === "de" ? "de" : "en"] : "";
  const extras = useFeature("taxiExtras"); // Mac app first

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // Exact place of a picked suggestion, so the server needn't look it up again
  const [fromPick, setFromPick] = useState<Suggestion | null>(null);
  const [toPick, setToPick] = useState<Suggestion | null>(null);
  const [result, setResult] = useState<TaxiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Exact amounts with cents, for the tariff breakdown (e.g. 2,70 €/km).
  const eur = (n: number) =>
    format.number(n, { style: "currency", currency: "EUR" });
  // Whole euros, for the estimate (e.g. 17 € or €17, depending on language).
  const eurWhole = (n: number) =>
    format.number(n, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/taxi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to,
          cityId: city.id,
          // Only while the text is still exactly the picked suggestion
          fromCoord: fromPick?.label === from ? { lat: fromPick.lat, lng: fromPick.lng } : undefined,
          toCoord: toPick?.label === to ? { lat: toPick.lat, lng: toPick.lng } : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error === "from_not_found"
            ? t("notFoundFrom")
            : data.error === "to_not_found"
              ? t("notFoundTo")
              : tCommon("error")
        );
        return;
      }
      setResult(data);
    } catch {
      setError(tCommon("error"));
    } finally {
      setPending(false);
    }
  }

  // Estimate in whole euros: lower value rounded down, upper rounded up.
  const low = result ? Math.floor(result.baseEstimate) : 0;
  const high = result
    ? Math.ceil(Math.max(result.withWaiting, result.baseEstimate))
    : 0;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Card className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t("fromLabel")}</span>
          <AddressInput
            value={from}
            onChange={setFrom}
            onPick={setFromPick}
            scope="town"
            placeholder={t("fromPlaceholder", { example })}
            required
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t("toLabel")}</span>
          <AddressInput
            value={to}
            onChange={setTo}
            onPick={setToPick}
            scope="anywhere"
            placeholder={t("toPlaceholder", { city: cityName })}
            required
          />
        </label>

        <Button type="submit" disabled={pending || !from.trim() || !to.trim()}>
          {pending ? tCommon("loading") : t("submit")}
        </Button>
      </Card>

      {error && (
        <p className="rounded-xl border border-above-normal/40 bg-above-normal/10 p-3 text-sm text-above-normal">
          {error}
        </p>
      )}

      {pending && <OlliLoading text={tCommon("loading")} />}

      {result && !pending && (
        <Card className="border-primary/40 bg-primary-soft/40">
          <p className="text-sm font-medium text-primary">{t("resultTitle")}</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">
            {low === high
              ? t("approx", { price: eurWhole(low) })
              : t("range", { low: eurWhole(low), high: eurWhole(high) })}
          </p>
          <div className="mt-3 flex flex-col gap-1 text-sm text-muted">
            <p className="flex flex-wrap items-center gap-1.5">
              {result.from}
              <ArrowRight className="size-4 shrink-0" aria-hidden />
              {result.to}
            </p>
            <p>
              {t("distance", { km: format.number(result.distanceKm) })} ·{" "}
              {t("duration", { min: result.durationMin })}
            </p>
            <p>
              {t("breakdown", {
                base: eur(result.tariff.baseFare),
                perKm: eur(result.tariff.perKm),
                perHour: eur(result.tariff.perHourWaiting),
              })}
            </p>
            {result.routeEstimated && <p>{t("routeEstimated")}</p>}
          </div>
          {/* Olli drives his taxi to the destination when the fare appears */}
          <OlliTaxi
            trigger={`${result.from}>${result.to}:${result.baseEstimate}`}
            label={tOlli("taxiArrived", { price: eurWhole(Math.round(result.baseEstimate)) })}
            tip={tOlli("tipTaxi", {
              base: eur(result.tariff.baseFare),
              perKm: eur(result.tariff.perKm),
              km: format.number(result.distanceKm),
            })}
          />
        </Card>
      )}
            {result && (
        <TransitCompare
          cityId={city.id}
          from={result.from}
          to={result.to}
          distanceKm={result.distanceKm}
          taxiPrice={result.baseEstimate}
          fromCoord={result.fromCoord}
          toCoord={result.toCoord}
        />
      )}

      {result && extras && <TaxiExtras cityId={city.id} result={result} />}

      <p className="text-xs text-muted">
        {nearby
          ? t("estimateNearby", { city: cityName, nearby: nearbyName, km: nearby.km })
          : t("disclaimer", {
              city: cityName,
              validFrom: /^\d{4}-\d{2}-\d{2}$/.test(tariff.validFrom)
                ? format.dateTime(new Date(tariff.validFrom), { dateStyle: "medium" })
                : tariff.validFrom,
            })}
      </p>
    </form>
  );
}