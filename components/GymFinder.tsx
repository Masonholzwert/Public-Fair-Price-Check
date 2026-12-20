"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Dumbbell, ExternalLink, Heart, MapPin, Star } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import AddressSearch from "@/components/AddressSearch";
import PlacePhoto from "@/components/places/PlacePhoto";
import LockedRating from "@/components/places/LockedRating";
import GoogleMap from "@/components/map/GoogleMap";
import Map, { type MapMarker } from "@/components/map/Map";
import { usePlan, usePlanInfo } from "@/lib/client/session";
import { placesSearch } from "@/lib/client/memo";
import { useFavorites } from "@/lib/client/favorites";
import PremiumLock from "@/components/ui/PremiumLock";
import FavoritesStrip from "@/components/places/FavoritesStrip";
import { useFeature } from "@/lib/client/macApp";
import type { PlacesSearchResponse } from "@/lib/places/types";
import { chainForName } from "@/lib/data/fitness";
import { OlliEmpty, OlliLoading } from "@/components/olli/Olli";


const RADIUS_OPTIONS = [1, 2, 5] as const;

/** Gyms around an address, with map and a click-to-open overview. */
export default function GymFinder() {
  const t = useTranslations("fitness.gyms");
  const tSearch = useTranslations("search");
  const locale = useLocale();
  const format = useFormatter();
  const eur = (value: number) => format.number(value, { style: "currency", currency: "EUR" });
  const { city } = useCity();
  const example = `${city.exampleStreet}, ${locale === "de" ? city.name.de : city.name.en}`;
  // Google map only in Premium (map loads cost money); Normal uses OpenStreetMap
  const plan = usePlan();
  // Premium extras (Mac app only for now)
  const tp = useTranslations("premium");
  const info = usePlanInfo();
  const extras = info?.modesActive === true;
  const premium = info?.plan === "premium";
  const favs = useFavorites(["gym"], extras && premium);
  // Saved gyms stay pinned at the top, even before a search (FEATURES.fitnessExtras)
  const pinFavorites = useFeature("fitnessExtras");
  const useGoogleMap =
    Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) && plan === "premium";

  const [location, setLocation] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [radiusKm, setRadiusKm] = useState<(typeof RADIUS_OPTIONS)[number]>(1);
  const [data, setData] = useState<PlacesSearchResponse | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  // Ask the server for gyms whenever the address or radius changes
  useEffect(() => {
    if (!location) return;
    let cancelled = false;
    (async () => {
      setPending(true);
      setError(false);
      try {
        // Same search again within 10 minutes: answer from memory, no API call
        const res = await placesSearch(
          `/api/places/search?lat=${location.lat}&lng=${location.lng}&radius=${radiusKm}&lang=${locale}&type=gym`,
          { signal: AbortSignal.timeout(35000) } // never load forever
        );
        const json = res.data as PlacesSearchResponse;
        if (cancelled) return;
        if (!res.ok) {
          setData(null);
          setError(true);
        } else {
          setData(json);
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setPending(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location, radiusKm, locale]);

  const gyms = data?.places ?? [];

  // Google's terms: Google places only on a Google map
  const markers: MapMarker[] = location
    ? [
        { id: "address", lat: location.lat, lng: location.lng, label: location.label, kind: "address" as const },
        // Google's terms: Google places only on a Google map
        ...(data?.source !== "google" || useGoogleMap ? gyms : []).map((g) => ({
          id: g.id,
          lat: g.lat,
          lng: g.lng,
          label: g.name,
          photoUrl: g.photos[0]?.url,
          photoAttribution: g.photos[0]?.attribution,
          rating: g.rating,
          ratingCount: g.ratingCount,
          locked: g.source === "osm" && g.photos.length === 0,
          kind: "restaurant" as const, // same marker style as restaurants
        })),
      ]
    : [];

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <Dumbbell className="size-5 text-primary" aria-hidden />
        {t("title")}
      </p>
      <p className="mt-1 mb-4 text-sm text-muted">{t("intro")}</p>

      {pinFavorites && extras && premium && favs.items.length > 0 && (
        <div className="mb-4">
          <FavoritesStrip items={favs.items} title={tp("yourGyms")} />
        </div>
      )}

      <AddressSearch
        placeholder={tSearch("searchPlaceholder", { example })}
        buttonLabel={tSearch("searchButton")}
        noResultsLabel={tSearch("searchNoResults")}
        onSelect={(lat, lng, label) => {
          setLocation({ lat, lng, label });
          setOpenId(null);
        }}
      />

      {location && (
        <div className="mt-4 space-y-4">
          {plan !== null && (
            <div className="overflow-hidden rounded-card border border-border">
              {useGoogleMap ? (
                <GoogleMap center={{ lat: location.lat, lng: location.lng }} markers={markers} />
              ) : (
                <Map
                  center={{ lat: location.lat, lng: location.lng }}
                  radiusKm={radiusKm}
                  markers={markers}
                />
              )}
            </div>
          )}

          {/* Radius buttons */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{tSearch("radius")}:</span>
            {RADIUS_OPTIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRadiusKm(r)}
                aria-pressed={radiusKm === r}
                className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                  radiusKm === r ? "gloss-primary text-white" : "glass shadow-card"
                }`}
              >
                {r} km
              </button>
            ))}
          </div>

          {pending && <OlliLoading text={t("loading")} />}
          {error && <p className="text-sm text-above-normal">{t("error")}</p>}
          {!pending && !error && data && gyms.length === 0 && (
            <OlliEmpty>{t("empty")}</OlliEmpty>
          )}

          {/* Gym list: click a gym to open its overview */}
          <ul className="space-y-2">
            {gyms.map((g) => {
              const open = openId === g.id;
              // Known chain (FitX, McFit, …): show its membership price from our comparison
              const chain = chainForName(g.name);
              return (
                <li
                  key={g.id}
                  className={`overflow-hidden rounded-xl border bg-surface transition ${
                    open ? "border-primary" : "border-border"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : g.id)}
                    aria-expanded={open}
                    className="flex w-full items-center gap-3 px-3 py-3 text-left"
                  >
                    <PlacePhoto
                      photo={g.photos[0]}
                      seed={g.id}
                      locked={g.source === "osm"}
                      compact
                      alt={g.name}
                      className="size-14 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{g.name}</p>
                      <p className="flex items-center gap-2 text-sm text-muted">
                        {g.rating !== undefined && (
                          <span className="flex items-center gap-1">
                            <Star className="size-3.5 fill-bit-high text-bit-high" aria-hidden />
                            {g.rating.toFixed(1)}
                            {g.ratingCount !== undefined && ` (${g.ratingCount})`}
                          </span>
                        )}
                        {g.rating === undefined && g.source === "osm" && <LockedRating />}
                        <span>{t("distance", { km: g.distanceKm.toFixed(1) })}</span>
                      </p>
                      {chain && (
                        <p className="mt-1 inline-block rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
                          {t("chainPrice", { name: chain.name, price: eur(chain.monthly) })}
                        </p>
                      )}
                    </div>
                    <ChevronDown
                      className={`size-4 shrink-0 text-muted transition ${open ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                  </button>

                  {open && (
                    <div className="border-t border-border px-3 py-3 text-sm">
                      {/* Up to 3 photos */}
                      {g.photos.length === 0 && g.source === "osm" && (
                        <PlacePhoto seed={g.id} locked alt={g.name} className="h-28 w-40 rounded-lg" />
                      )}
                      {g.photos.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto">
                          {g.photos.slice(0, 3).map((p) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={p.url}
                              src={p.url}
                              alt={g.name}
                              className="h-28 w-40 shrink-0 rounded-lg object-cover"
                              loading="lazy"
                            />
                          ))}
                        </div>
                      )}
                      {g.photos[0]?.attribution && (
                        <p className="mt-1 text-xs text-muted">
                          {t("photoBy", { name: g.photos[0].attribution })}
                        </p>
                      )}

                      <p className="mt-3 flex items-start gap-2">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                        {g.address}
                      </p>
                      {g.openNow !== undefined && (
                        <p className={`mt-1 font-medium ${g.openNow ? "text-fair" : "text-above-normal"}`}>
                          {g.openNow ? t("openNow") : t("closedNow")}
                        </p>
                      )}

                      {extras && (
                        <div className="mt-3">
                          {premium ? (
                            <button
                              type="button"
                              disabled={!favs.loggedIn}
                              title={favs.loggedIn ? undefined : tp("loginToSave")}
                              onClick={() =>
                                favs.toggle({
                                  kind: "gym",
                                  ref_id: g.id,
                                  label: g.name,
                                  city_id: city.id,
                                  lat: g.lat,
                                  lng: g.lng,
                                })
                              }
                              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-medium disabled:opacity-50 ${
                                favs.isFavorite("gym", g.id)
                                  ? "border-rose-200 bg-rose-50 text-rose-700"
                                  : "border-border text-muted"
                              }`}
                            >
                              <Heart
                                className={`size-4 ${favs.isFavorite("gym", g.id) ? "fill-rose-500 text-rose-500" : ""}`}
                                aria-hidden
                              />
                              {favs.isFavorite("gym", g.id) ? tp("unsave") : tp("save")}
                            </button>
                          ) : (
                            <PremiumLock note={tp("lockedNote")}>{tp("save")}</PremiumLock>
                          )}
                        </div>
                      )}

                      <a
                        href={g.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 font-medium text-primary underline"
                      >
                        {t("openMaps")}
                        <ExternalLink className="size-4" aria-hidden />
                      </a>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {data?.attribution && <p className="text-xs text-muted">{data.attribution}</p>}
        </div>
      )}
    </div>
  );
}