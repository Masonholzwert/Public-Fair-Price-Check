"use client";

import { ExternalLink, Heart, Lock, MapPin } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PlaceSummary } from "@/lib/places/types";
import Badge from "@/components/ui/Badge";
import RatingStars from "@/components/ui/RatingStars";
import PlacePhoto from "@/components/places/PlacePhoto";
import LockedRating from "@/components/places/LockedRating";

export default function PlaceCard({
  place,
  selected,
  selectionFull,
  onToggleCompare,
  favorite,
}: {
  place: PlaceSummary;
  selected: boolean;
  selectionFull: boolean;
  onToggleCompare: (id: string) => void;
  /** Premium extra (Mac app): heart button. Undefined = not shown. */
  favorite?: { locked: boolean; loggedIn: boolean; on: boolean; toggle: () => void };
}) {
  const t = useTranslations("places");
  const tp = useTranslations("premium");
  const format = useFormatter();

  return (
    <article className="flex gap-4 rounded-card border border-border bg-surface p-4 shadow-sm">
      <PlacePhoto
        photo={place.photos[0]}
        seed={place.id}
        locked={place.source === "osm"}
        alt={t("photoAlt", { name: place.name })}
        className="size-24 shrink-0 rounded-xl sm:size-28"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/restaurants/${place.id}`}
            className="font-semibold hover:underline"
          >
            {place.name}
          </Link>
          {place.openNow === true && <Badge tone="fair">{t("openNow")}</Badge>}
        </div>

        <p className="truncate text-sm text-muted">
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

        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          {t("distance", { km: format.number(place.distanceKm) })}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-1 text-sm">
          <label className="flex cursor-pointer items-center gap-1.5 font-medium">
            <input
              type="checkbox"
              checked={selected}
              disabled={!selected && selectionFull}
              onChange={() => onToggleCompare(place.id)}
              className="size-4 accent-primary"
            />
            {t("compare")}
          </label>
          {favorite && (
            <button
              type="button"
              onClick={favorite.locked || !favorite.loggedIn ? undefined : favorite.toggle}
              disabled={favorite.locked || !favorite.loggedIn}
              title={
                favorite.locked
                  ? tp("lockedNote")
                  : !favorite.loggedIn
                    ? tp("loginToSave")
                    : favorite.on
                      ? tp("unsave")
                      : tp("save")
              }
              aria-pressed={favorite.on}
              className={`flex items-center gap-1 font-medium disabled:cursor-not-allowed ${
                favorite.locked ? "text-amber-700" : favorite.on ? "text-rose-600" : "text-muted hover:text-rose-600"
              }`}
            >
              {favorite.locked ? (
                <Lock className="size-3.5" aria-hidden />
              ) : (
                <Heart className={`size-4 ${favorite.on ? "fill-rose-500" : ""}`} aria-hidden />
              )}
              {tp("favorites")}
            </button>
          )}
          {place.source === "google" && place.sourceUrl && (
            <a
              href={place.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-primary hover:underline"
            >
              {t("openInGoogleMaps")}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
