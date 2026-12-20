"use client";

import { placeDetails } from "@/lib/client/memo";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  MapPin,
  UtensilsCrossed,
} from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Place } from "@/lib/places/types";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import RatingStars from "@/components/ui/RatingStars";
import Skeleton from "@/components/ui/Skeleton";
import DemoDataBanner from "@/components/ui/DemoDataBanner";
import PlacePhoto from "@/components/places/PlacePhoto";
import LockedRating from "@/components/places/LockedRating";
import TypicalPrices from "@/components/places/TypicalPrices";

export default function PlaceDetail() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("places");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const format = useFormatter();

  const [place, setPlace] = useState<Place | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">(
    "loading"
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await placeDetails(id, locale);
        if (cancelled) return;
        if (res.status === 404) {
          setStatus("missing");
          return;
        }
        if (!res.ok) throw new Error(`details failed (${res.status})`);
        const data = res.data as { place: Place };
        if (!cancelled) {
          setPlace(data.place);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, locale]);

  if (status === "loading") {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (status === "missing" || status === "error") {
    return (
      <EmptyState
        icon={UtensilsCrossed}
        title={status === "missing" ? t("notFound") : tCommon("error")}
      >
        <Link
          href="/search"
          className="mt-2 flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("backToSearch")}
        </Link>
      </EmptyState>
    );
  }

  if (!place) return null;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/search"
        className="flex w-fit items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t("backToSearch")}
      </Link>

      {place.source === "demo" && <DemoDataBanner />}

      {/* Photo gallery: swipeable via horizontal scroll snapping. */}
      <div
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-card"
        role="group"
        aria-label={t("photoAlt", { name: place.name })}
      >
        {(place.photos.length > 0 ? place.photos : [undefined]).map(
          (photo, i) => (
            <div key={photo?.url ?? i} className="relative shrink-0 snap-center">
              <PlacePhoto
                photo={photo}
                seed={place.id}
                locked={place.source === "osm"}
                alt={t("photoAlt", { name: place.name })}
                className="h-56 w-[85vw] max-w-lg rounded-card sm:h-72"
              />
              {photo?.attribution && (
                <span className="absolute bottom-1 right-2 rounded bg-black/50 px-1.5 py-0.5 text-[10px] text-white">
                  {photo.attribution}
                </span>
              )}
            </div>
          )
        )}
      </div>

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">{place.name}</h1>
          {place.openNow === true && <Badge tone="fair">{t("openNow")}</Badge>}
        </div>
        <p className="text-sm text-muted">
          {[
            place.cuisine.join(", "),
            place.priceLevel ? "€".repeat(place.priceLevel) : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {place.rating !== undefined ? (
          <p className="flex items-center gap-1.5 text-sm">
            <RatingStars
              rating={place.rating}
              label={t("ratingLabel", {
                rating: place.rating,
                count: place.ratingCount ?? 0,
              })}
            />
            <span className="font-medium">{format.number(place.rating)}</span>
            {place.ratingCount !== undefined && (
              <span className="text-muted">({place.ratingCount})</span>
            )}
          </p>
        ) : (
          place.source === "osm" ? (
            <p>
              <LockedRating />
            </p>
          ) : (
            <p className="text-sm text-muted">{t("noRating")}</p>
          )
        )}
        {place.address && (
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-4 shrink-0" aria-hidden />
            {place.address}
          </p>
        )}
        {place.sourceUrl && place.source !== "demo" && (
          <a
            href={place.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-fit items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            {place.source === "google"
              ? t("openInGoogleMaps")
              : t("viewSource")}
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        {place.description && (
          <Card>
            <h2 className="font-semibold">{t("descriptionTitle")}</h2>
            <p className="mt-2 text-sm text-muted">{place.description}</p>
          </Card>
        )}

        {place.openingHours && place.openingHours.length > 0 && (
          <Card>
            <h2 className="flex items-center gap-2 font-semibold">
              <Clock className="size-4 text-primary" aria-hidden />
              {t("openingHoursTitle")}
            </h2>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-muted">
              {place.openingHours.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Card>
        )}

        <TypicalPrices lat={place.lat} lng={place.lng} />
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-semibold">{t("reviewsTitle")}</h2>
        {place.reviews.length === 0 ? (
          <p className="text-sm text-muted">{t("noReviews")}</p>
        ) : (
          place.reviews.map((review, i) => (
            <Card key={`${review.author}-${i}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{review.author}</span>
                <RatingStars
                  rating={review.rating}
                  label={t("ratingLabel", {
                    rating: review.rating,
                    count: 1,
                  })}
                />
                {review.relativeTime && (
                  <span className="text-xs text-muted">
                    {review.relativeTime}
                  </span>
                )}
                <Badge tone="neutral">{review.source}</Badge>
              </div>
              <p className="mt-2 text-sm text-muted">{review.text}</p>
            </Card>
          ))
        )}
      </section>

      {place.attribution && (
        <p className="text-xs text-muted">{place.attribution}</p>
      )}
    </div>
  );
}
