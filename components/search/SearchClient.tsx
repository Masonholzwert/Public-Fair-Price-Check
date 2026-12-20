"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { UtensilsCrossed, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import type { PlacesSearchResponse } from "@/lib/places/types";
import AddressSearch from "@/components/AddressSearch";
import type { SelectedLocation } from "@/components/search/AddressSearch";
import RestaurantsTab from "@/components/search/RestaurantsTab";
import FuelStationList, { type Station } from "@/components/FuelStationList";
import Map, { type MapMarker } from "@/components/map/Map";
import GoogleMap from "@/components/map/GoogleMap";
import EmptyState from "@/components/ui/EmptyState";
import { usePlan } from "@/lib/client/session";
import { placesSearch } from "@/lib/client/memo";

type TabId = "fuel" | "restaurants";

const RADIUS_OPTIONS = [1, 2, 5] as const;

export default function SearchClient() {
  const t = useTranslations("search");
  const tFuel = useTranslations("fuel");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const { city } = useCity();
  const example = `${city.exampleStreet}, ${locale === "de" ? city.name.de : city.name.en}`;
  const searchParams = useSearchParams();

  const tab = "restaurants" as TabId;
  const [location, setLocation] = useState<SelectedLocation | null>(null);
  const [radiusKm, setRadiusKm] = useState<(typeof RADIUS_OPTIONS)[number]>(1);
  // Google map only in Premium (map loads cost money); Normal uses OpenStreetMap
  const plan = usePlan();
  const useGoogleMap =
    Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) && plan === "premium";

  const [stations, setStations] = useState<Station[] | null>(null);
  const [fuelKey, setFuelKey] = useState("");
  const [fuelPending, setFuelPending] = useState(false);
  const [fuelError, setFuelError] = useState<string | null>(null);

  const [places, setPlaces] = useState<PlacesSearchResponse | null>(null);
  const [placesKey, setPlacesKey] = useState("");
  const [placesPending, setPlacesPending] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);

  const selectLocation = useCallback((loc: SelectedLocation) => {
    setLocation(loc);
    setStations(null);
    setFuelKey("");
    setFuelError(null);
    setPlaces(null);
    setPlacesKey("");
    setPlacesError(null);
  }, []);

  // Fuel prices are requested only on user action (picking an address or
  // opening the tab) and never re-polled — Tankerkönig fair-use rules.
  useEffect(() => {
    if (!location || tab !== "fuel") return;
    const key = `${location.lat},${location.lng}`;
    if (key === fuelKey || fuelPending) return;

    let cancelled = false;
    (async () => {
      setFuelPending(true);
      setFuelError(null);
      try {
        const res = await fetch(
          `/api/fuel?lat=${location.lat}&lng=${location.lng}`
        );
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setStations(null);
          setFuelError(
            data.error === "missing_api_key"
              ? tFuel("missingKey")
              : data.error === "outside_area"
                ? tFuel("outsideArea")
                : tCommon("error")
          );
        } else {
          setStations(data.stations);
        }
        setFuelKey(key);
      } catch {
        if (!cancelled) setFuelError(tCommon("error"));
      } finally {
        if (!cancelled) setFuelPending(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location, tab, fuelKey, fuelPending, tFuel, tCommon]);

  // Restaurants load when the tab is opened or the radius changes.
  useEffect(() => {
    if (!location || tab !== "restaurants") return;
    const key = `${location.lat},${location.lng},${radiusKm}`;
    if (key === placesKey) return;

    let cancelled = false;
    (async () => {
      setPlacesPending(true);
      setPlacesError(null);
      try {
        // Same search again within 10 minutes: answer from memory, no API call
        const res = await placesSearch(
          `/api/places/search?lat=${location.lat}&lng=${location.lng}&radius=${radiusKm}`,
          { signal: AbortSignal.timeout(35000) } // never load forever
        );
        const data = res.data as PlacesSearchResponse;
        if (cancelled) return;
        if (!res.ok) {
          setPlaces(null);
          setPlacesError(tCommon("error"));
        } else {
          setPlaces(data);
        }
        setPlacesKey(key);
      } catch {
        if (!cancelled) setPlacesError(tCommon("error"));
      } finally {
        if (!cancelled) setPlacesPending(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location, tab, radiusKm, placesKey, tCommon]);


  // Google's terms do not allow showing Places content on a non-Google
  // map, so restaurant markers appear for demo/OSM sources only.
  const markers: MapMarker[] = location
    ? [
        {
          id: "address",
          lat: location.lat,
          lng: location.lng,
          label: location.label,
          kind: "address" as const,
        },
        ...(tab === "fuel" && stations
          ? stations.map((s) => ({
              id: s.id,
              lat: s.lat,
              lng: s.lng,
              label: s.brand || s.name,
              kind: "fuel" as const,
            }))
          : []),
        ...(tab === "restaurants" && places && (places.source !== "google" || useGoogleMap)
          ? places.places.map((p) => ({
              id: p.id,
              lat: p.lat,
              lng: p.lng,
              label: p.name,
              photoUrl: p.photos[0]?.url,
              rating: p.rating,
              ratingCount: p.ratingCount,
              photoAttribution: p.photos[0]?.attribution,
              locked: p.source === "osm" && p.photos.length === 0,
              kind: "restaurant" as const,
            }))
          : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <AddressSearch
  placeholder={t("searchPlaceholder", { example })}
  buttonLabel={t("searchButton")}
  noResultsLabel={t("searchNoResults")}
  onSelect={(lat, lng, label) => selectLocation({ lat, lng, label })}
/>

      {!location && (
        <EmptyState icon={Search} title={t("emptyTitle")} body={t("emptyBody")} />
      )}

      {location && (
        <>
          <div className="overflow-hidden rounded-card border border-border shadow-sm">
                        {useGoogleMap ? (
              <GoogleMap
                center={{ lat: location.lat, lng: location.lng }}
                markers={markers}
              />
            ) : (
              <Map
                center={{ lat: location.lat, lng: location.lng }}
                radiusKm={radiusKm}
                markers={markers}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex items-center gap-2"
              role="group"
              aria-label={t("radius")}
            >
              <span className="text-sm font-medium">{t("radius")}:</span>
              {RADIUS_OPTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRadiusKm(r)}
                  aria-pressed={radiusKm === r}
                  className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                    radiusKm === r
                      ? "bg-primary text-white"
                      : "border border-border bg-surface text-muted hover:bg-primary-soft"
                  }`}
                >
                  {r} km
                </button>
              ))}
            </div>
          </div>

          {tab === "restaurants" && (
            <RestaurantsTab
              data={places}
              pending={placesPending}
              error={placesError}
              origin={{ lat: location.lat, lng: location.lng }}
            />
          )}
        </>
      )}
    </div>
  );
}
