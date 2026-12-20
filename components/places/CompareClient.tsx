"use client";

import { placeDetails } from "@/lib/client/memo";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Columns3 } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Place } from "@/lib/places/types";
import { distanceKm } from "@/lib/geo";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import RatingStars from "@/components/ui/RatingStars";
import Skeleton from "@/components/ui/Skeleton";
import DemoDataBanner from "@/components/ui/DemoDataBanner";
import PlacePhoto from "@/components/places/PlacePhoto";
import LockedRating from "@/components/places/LockedRating";

const MAX_COMPARE = 3;

export default function CompareClient() {
  const t = useTranslations("places");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const format = useFormatter();
  const searchParams = useSearchParams();

  const ids = (searchParams.get("ids") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, MAX_COMPARE);
  const lat = Number(searchParams.get("lat"));
  const lng = Number(searchParams.get("lng"));
  const origin =
    Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;

  const [places, setPlaces] = useState<Place[] | null>(null);
  const [error, setError] = useState(false);
  const idsKey = ids.join(",");

  useEffect(() => {
    if (ids.length < 2) return;
    let cancelled = false;
    (async () => {
      try {
        const results = await Promise.all(
          ids.map(async (id) => {
            const res = await placeDetails(id, locale);
            if (!res.ok) return null;
            return (res.data as { place: Place }).place;
          })
        );
        if (cancelled) return;
        const found = results.filter((p): p is Place => p !== null);
        if (found.length < 2) setError(true);
        else setPlaces(found);
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, locale]);

  if (ids.length < 2) {
    return (
      <EmptyState icon={Columns3} title={t("compareNeedTwo")}>
        <BackLink label={t("backToSearch")} />
      </EmptyState>
    );
  }

  if (error) {
    return (
      <EmptyState icon={Columns3} title={tCommon("error")}>
        <BackLink label={t("backToSearch")} />
      </EmptyState>
    );
  }

  if (!places) {
    return (
      <div className="flex gap-4" aria-busy>
        {ids.map((id) => (
          <Skeleton key={id} className="h-96 flex-1" />
        ))}
      </div>
    );
  }

  const withDistance = places.map((p) => ({
    ...p,
    distKm: origin
      ? distanceKm(origin, { lat: p.lat, lng: p.lng })
      : undefined,
  }));

  // "Best in row" ids; only positive highlights, never negative labels.
  const bestRatingId = bestBy(withDistance, (p) => p.rating, "max");
  const cheapestId = bestBy(withDistance, (p) => p.priceLevel, "min");
  const closestId = bestBy(withDistance, (p) => p.distKm, "min");

  const hasDemo = withDistance.some((p) => p.source === "demo");

  return (
    <div className="flex flex-col gap-4">
      <BackLink label={t("backToSearch")} />
      {hasDemo && <DemoDataBanner />}

      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:snap-none sm:grid-cols-2 lg:grid-cols-3 sm:overflow-visible">
        {withDistance.map((place) => (
          <Card
            key={place.id}
            className="flex w-[80vw] max-w-sm shrink-0 snap-center flex-col gap-3 sm:w-auto sm:max-w-none"
          >
            <PlacePhoto
              photo={place.photos[0]}
              seed={place.id}
              locked={place.source === "osm"}
              alt={t("photoAlt", { name: place.name })}
              className="h-36 w-full rounded-xl"
            />
            <Link
              href={`/restaurants/${place.id}`}
              className="font-semibold hover:underline"
            >
              {place.name}
            </Link>

            <CompareRow label={t("rowRating")}>
              {place.rating !== undefined ? (
                <span className="flex flex-wrap items-center gap-1.5">
                  <RatingStars
                    rating={place.rating}
                    label={t("ratingLabel", {
                      rating: place.rating,
                      count: place.ratingCount ?? 0,
                    })}
                  />
                  <span className="font-medium">
                    {format.number(place.rating)}
                  </span>
                  {place.ratingCount !== undefined && (
                    <span className="text-muted">({place.ratingCount})</span>
                  )}
                  {place.id === bestRatingId && (
                    <Badge tone="primary">{t("badgeTopRated")}</Badge>
                  )}
                </span>
              ) : (
                place.source === "osm" ? (
                  <LockedRating />
                ) : (
                  <span className="text-muted">{t("noRating")}</span>
                )
              )}
            </CompareRow>

            <CompareRow label={t("rowPrice")}>
              {place.priceLevel ? (
                <span className="flex items-center gap-1.5">
                  {"€".repeat(place.priceLevel)}
                  {place.id === cheapestId && (
                    <Badge tone="primary">{t("badgeAffordable")}</Badge>
                  )}
                </span>
              ) : (
                <span className="text-muted">–</span>
              )}
            </CompareRow>

            <CompareRow label={t("rowCuisine")}>
              {place.cuisine.length > 0 ? (
                place.cuisine.join(", ")
              ) : (
                <span className="text-muted">–</span>
              )}
            </CompareRow>

            {origin && (
              <CompareRow label={t("rowDistance")}>
                <span className="flex items-center gap-1.5">
                  {t("distance", {
                    km: format.number(place.distKm ?? 0, {
                      maximumFractionDigits: 1,
                    }),
                  })}
                  {place.id === closestId && (
                    <Badge tone="primary">{t("badgeClosest")}</Badge>
                  )}
                </span>
              </CompareRow>
            )}

            <CompareRow label={t("rowOpen")}>
              {place.openNow === true ? (
                <Badge tone="fair">{t("openNow")}</Badge>
              ) : (
                <span className="text-muted">–</span>
              )}
            </CompareRow>

            {place.description && (
              <CompareRow label={t("rowDescription")}>
                <span className="text-muted">{place.description}</span>
              </CompareRow>
            )}

            <CompareRow label={t("rowReviews")}>
              {place.reviews.length === 0 ? (
                <span className="text-muted">{t("noReviews")}</span>
              ) : (
                <span className="flex flex-col gap-2">
                  {place.reviews.slice(0, 2).map((review, i) => (
                    <span
                      key={`${review.author}-${i}`}
                      className="rounded-xl bg-background p-2.5"
                    >
                      <span className="flex items-center gap-1.5 text-xs font-medium">
                        {review.author}
                        <RatingStars
                          rating={review.rating}
                          label={t("ratingLabel", {
                            rating: review.rating,
                            count: 1,
                          })}
                        />
                      </span>
                      <span className="mt-1 block text-xs text-muted">
                        {review.text}
                      </span>
                    </span>
                  ))}
                </span>
              )}
            </CompareRow>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CompareRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-border pt-2 text-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function bestBy<T extends { id: string }>(
  items: T[],
  value: (item: T) => number | undefined,
  mode: "min" | "max"
): string | null {
  let best: { id: string; v: number } | null = null;
  for (const item of items) {
    const v = value(item);
    if (v === undefined) continue;
    if (!best || (mode === "max" ? v > best.v : v < best.v)) {
      best = { id: item.id, v };
    }
  }
  return best?.id ?? null;
}

function BackLink({ label }: { label: string }) {
  return (
    <Link
      href="/search"
      className="flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden />
      {label}
    </Link>
  );
}
