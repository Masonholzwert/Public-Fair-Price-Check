"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import FuelStationList, { type Station } from "@/components/FuelStationList";
import AddressSearch from "@/components/AddressSearch";
import { useCity } from "@/components/CityProvider";
import BestTimeCard from "@/components/premium/BestTimeCard";
import FuelAlertsCard from "@/components/premium/FuelAlertsCard";
import { usePlanInfo } from "@/lib/client/session";
import { useFuelAlerts } from "@/lib/client/fuelAlerts";
import { useFeature } from "@/lib/client/macApp";
import { recordFuelCheck } from "@/lib/client/fuelDay";
import FuelDayChart from "@/components/extras/FuelDayChart";
import FuelRouteCard from "@/components/extras/FuelRouteCard";
import { OlliEmpty, OlliLoading } from "@/components/olli/Olli";

type Result =
  | { stations: Station[] }
  | { errorKey: "missingKey" | "outsideArea" | "error" };

// Asks our own server route for stations around a point.
async function fetchStations(lat: number, lng: number): Promise<Result> {
  try {
    const res = await fetch(`/api/fuel?lat=${lat}&lng=${lng}`);
    const data = await res.json();
    if (!res.ok) {
      return {
        errorKey:
          data.error === "missing_api_key"
            ? "missingKey"
            : data.error === "outside_area"
              ? "outsideArea"
              : "error",
      };
    }
    return { stations: data.stations };
  } catch {
    return { errorKey: "error" };
  }
}

export default function FuelFinder() {
  const t = useTranslations("fuel");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { city } = useCity();
  const cityName = locale === "de" ? city.name.de : city.name.en;

  // Premium extras (Mac app only for now)
  const info = usePlanInfo();
  const extras = info?.modesActive === true;
  const premium = info?.plan === "premium";
  const { alerts } = useFuelAlerts(extras && premium);
  // Day curve + route search (Mac app first, FEATURES.fuelExtras)
  const fuelExtras = useFeature("fuelExtras");

  const [stations, setStations] = useState<Station[] | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // What the list shows: an address or "your location". null = city center.
  const [placeLabel, setPlaceLabel] = useState<string | null>(null);

  function show(result: Result) {
    if ("stations" in result) {
      setStations(result.stations);
      setError(null);
    } else {
      setStations(null);
      setError(result.errorKey === "error" ? tCommon("error") : t(result.errorKey));
    }
  }

  async function load(lat: number, lng: number, label: string) {
    setPending(true);
    setPlaceLabel(label);
    show(await fetchStations(lat, lng));
    setPending(false);
  }

  // City preview: when the page opens or the city changes, show stations
  // around the city center. The short delay avoids double requests when
  // switching cities quickly (the free Tankerkönig key allows ~1 request/min).
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setPending(true);
      setPlaceLabel(null);
      const result = await fetchStations(city.center.lat, city.center.lng);
      if (cancelled) return;
      show(result);
      // Remember today's cheapest city-center prices (this browser only)
      if (fuelExtras && "stations" in result) recordFuelCheck(city.id, result.stations);
      setPending(false);
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city.id, fuelExtras]);

  // GPS is only requested after the user taps the button (DSGVO).
  function requestLocation() {
    if (!navigator.geolocation) {
      setError(t("geoError"));
      return;
    }
    setPending(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => load(pos.coords.latitude, pos.coords.longitude, t("yourLocation")),
      () => {
        setPending(false);
        setError(t("geoError"));
      },
      { timeout: 10000 }
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <AddressSearch
        placeholder={t("searchPlaceholder")}
        buttonLabel={t("searchButton")}
        noResultsLabel={t("searchNoResults")}
        onSelect={(lat, lng, label) => load(lat, lng, label)}
      />

      <Card>
        <h2 className="font-semibold">{t("consentTitle")}</h2>
        <p className="mt-1 text-sm text-muted">{t("consentBody")}</p>
        <div className="mt-4">
          <Button onClick={requestLocation} disabled={pending}>
            <MapPin className="size-4" aria-hidden />
            {t("consentAccept")}
          </Button>
        </div>
      </Card>

      <p className="text-sm font-medium text-muted">
        {placeLabel
          ? t("showingNear", { place: placeLabel })
          : t("showingCity", { city: cityName })}
      </p>

      {pending && <OlliLoading text={tCommon("loading")} />}

      {error && (
        <p className="rounded-xl border border-above-normal/40 bg-above-normal/10 p-3 text-sm text-above-normal">
          {error}
        </p>
      )}

      {fuelExtras && <FuelDayChart cityId={city.id} cityName={cityName} />}
      {fuelExtras && <FuelRouteCard />}

      {extras && <BestTimeCard locked={!premium} />}
      {extras && premium && alerts !== null && <FuelAlertsCard alerts={alerts} />}

      {stations && !pending && stations.length === 0 && <OlliEmpty>{t("empty")}</OlliEmpty>}

      {stations && !pending && stations.length > 0 && (
        <FuelStationList
          stations={stations}
          extras={
            extras
              ? { locked: !premium, loggedIn: alerts !== null, alerts: alerts ?? [] }
              : undefined
          }
        />
      )}
    </div>
  );
}