"use client";

import { useState } from "react";
import { ExternalLink, Route } from "lucide-react";
import { useTranslations } from "next-intl";
import AddressSearch from "@/components/AddressSearch";
import FuelPrice from "@/components/FuelPrice";
import Button from "@/components/ui/Button";
import type { FuelType } from "@/lib/fuelRoute";

type Point = { lat: number; lng: number; label: string };
type Hit = {
  id: string;
  name: string;
  brand: string;
  street: string;
  place: string;
  lat: number;
  lng: number;
  detourKm: number;
  e5: number | null;
  e10: number | null;
  diesel: number | null;
};

/**
 * "Cheapest station along your route" (Mac app first, FEATURES.fuelExtras).
 * Pick start + destination; the server looks for open stations at most
 * ~2 km off the straight line between them (no routing API needed).
 */
export default function FuelRouteCard() {
  const t = useTranslations("extras.fuel");
  const tFuel = useTranslations("fuel");
  const [from, setFrom] = useState<Point | null>(null);
  const [to, setTo] = useState<Point | null>(null);
  const [fuel, setFuel] = useState<FuelType>("e10");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function search() {
    if (!from || !to) return;
    setPending(true);
    setError(null);
    setHits(null);
    try {
      const p = new URLSearchParams({
        fromLat: String(from.lat),
        fromLng: String(from.lng),
        toLat: String(to.lat),
        toLng: String(to.lng),
        fuel,
      });
      const res = await fetch(`/api/fuel/route-search?${p}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error === "too_far" ? t("tooFar") : data.error === "outside_area" ? tFuel("outsideArea") : t("error"));
        return;
      }
      setHits(data.stations);
    } catch {
      setError(t("error"));
    } finally {
      setPending(false);
    }
  }

  // Google Maps with the station as a stop on the way (free link)
  const mapsUrl = (h: Hit) =>
    from && to
      ? "https://www.google.com/maps/dir/?api=1" +
        `&origin=${from.lat},${from.lng}` +
        `&destination=${to.lat},${to.lng}` +
        `&waypoints=${h.lat},${h.lng}` +
        "&travelmode=driving"
      : "#";

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <Route className="size-5 text-primary" aria-hidden />
        {t("routeTitle")}
      </p>
      <p className="mt-1 text-sm text-muted">{t("routeIntro")}</p>

      <div className="mt-4 space-y-3">
        <div>
          <p className="mb-1 text-sm font-medium">{t("from")}</p>
          {from ? (
            <PickedPoint label={from.label} onClear={() => setFrom(null)} change={t("change")} />
          ) : (
            <AddressSearch
              placeholder={t("fromPlaceholder")}
              buttonLabel={tFuel("searchButton")}
              noResultsLabel={tFuel("searchNoResults")}
              onSelect={(lat, lng, label) => setFrom({ lat, lng, label })}
            />
          )}
        </div>
        <div>
          <p className="mb-1 text-sm font-medium">{t("to")}</p>
          {to ? (
            <PickedPoint label={to.label} onClear={() => setTo(null)} change={t("change")} />
          ) : (
            <AddressSearch
              placeholder={t("toPlaceholder")}
              buttonLabel={tFuel("searchButton")}
              noResultsLabel={tFuel("searchNoResults")}
              onSelect={(lat, lng, label) => setTo({ lat, lng, label })}
              scope="anywhere"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["e5", "e10", "diesel"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFuel(f)}
              aria-pressed={fuel === f}
              className={`rounded-full px-3 py-1 text-sm font-medium ${fuel === f ? "gloss-primary text-white" : "glass shadow-card"}`}
            >
              {t(`fuelType.${f}`)}
            </button>
          ))}
        </div>

        <Button type="button" onClick={search} disabled={!from || !to || pending}>
          {pending ? t("searching") : t("searchRoute")}
        </Button>
      </div>

      {error && <p className="mt-3 text-sm text-above-normal">{error}</p>}
      {hits && hits.length === 0 && <p className="mt-3 text-sm text-muted">{t("none")}</p>}

      {hits && hits.length > 0 && (
        <ul className="mt-4 space-y-2">
          {hits.map((h, i) => (
            <li key={h.id} className={`rounded-xl border px-3 py-2 ${i === 0 ? "border-primary bg-primary-soft" : "border-border"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{h.brand || h.name}</p>
                  <p className="truncate text-sm text-muted">
                    {h.street}, {h.place}
                  </p>
                  <p className="text-xs text-muted">{t("detour", { km: h.detourKm.toFixed(1) })}</p>
                </div>
                <p className="shrink-0 text-lg font-bold">
                  <FuelPrice value={h[fuel] as number} />
                </p>
              </div>
              <a
                href={mapsUrl(h)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary underline"
              >
                {t("openRoute")}
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-muted">{t("routeNote")}</p>
    </div>
  );
}

function PickedPoint({ label, onClear, change }: { label: string; onClear: () => void; change: string }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm">
      <span className="truncate">{label}</span>
      <button type="button" onClick={onClear} className="shrink-0 font-medium text-primary underline">
        {change}
      </button>
    </div>
  );
}
