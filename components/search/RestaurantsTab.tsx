"use client";

import { useState } from "react";
import { Columns3 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { PlacesSearchResponse } from "@/lib/places/types";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import DemoDataBanner from "@/components/ui/DemoDataBanner";
import PlaceCard from "@/components/places/PlaceCard";
import PremiumLock from "@/components/ui/PremiumLock";
import FavoritesStrip from "@/components/places/FavoritesStrip";
import { usePlanInfo } from "@/lib/client/session";
import { useFavorites } from "@/lib/client/favorites";
import { useCity } from "@/components/CityProvider";
import { useFeature } from "@/lib/client/macApp";
import {
  CUISINE_GROUP_EMOJI,
  groupByCuisine,
  type CuisineGroupId,
} from "@/lib/places/cuisineGroups";
import type { PlaceSummary } from "@/lib/places/types";
import { OlliEmpty, OlliLoading } from "@/components/olli/Olli";

// Premium extras (Mac app only for now): Normal compares 2, Premium 3
const MAX_COMPARE = 3;
const MAX_COMPARE_NORMAL = 2;

export default function RestaurantsTab({
  data,
  pending,
  error,
  origin,
}: {
  data: PlacesSearchResponse | null;
  pending: boolean;
  error: string | null;
  origin: { lat: number; lng: number };
}) {
  const t = useTranslations("places");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const tp = useTranslations("premium");
  const { city } = useCity();
  const info = usePlanInfo();
  const extras = info?.modesActive === true; // only in the Mac app
  const premium = info?.plan === "premium";
  const maxCompare = extras && !premium ? MAX_COMPARE_NORMAL : MAX_COMPARE;
  const favs = useFavorites(["restaurant"], extras && premium);
  const [openNow, setOpenNow] = useState(false);
  const [priceLevel, setPriceLevel] = useState<number | null>(null);
  // New (Mac app only for now): sections by kind of restaurant
  const sectionsOn = useFeature("cuisineSections");
  const tc = useTranslations("cuisineGroups");
  const [kind, setKind] = useState<CuisineGroupId | null>(null);

  function toggleCompare(id: string) {
    setSelectedIds((ids) =>
      ids.includes(id)
        ? ids.filter((x) => x !== id)
        : ids.length < maxCompare
          ? [...ids, id]
          : ids
    );
  }

  function openComparison() {
    const params = new URLSearchParams({
      ids: selectedIds.join(","),
      lat: String(origin.lat),
      lng: String(origin.lng),
    });
    router.push(`/restaurants/compare?${params}`);
  }

  if (pending) {
    return (
      <div className="flex flex-col gap-2" aria-busy>
        <OlliLoading text={tCommon("loading")} />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    );
  }

  if (error) {
    return (
      <p className="rounded-xl border border-above-normal/40 bg-above-normal/10 p-3 text-sm text-above-normal">
        {error}
      </p>
    );
  }

  if (!data) return null;

  if (data.places.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-border bg-surface px-6 py-8">
        <OlliEmpty>
          <span className="font-semibold text-text">{t("empty")}</span>
        </OlliEmpty>
      </div>
    );
  }

  // Premium filters (only applied when switched on)
  const shown = data.places.filter(
    (p) =>
      (!openNow || p.openNow === true) && (priceLevel === null || p.priceLevel === priceLevel)
  );

  const sections = sectionsOn ? groupByCuisine(shown) : [];
  // If the picked kind is gone (other filter or new search), show all again
  const activeKind = kind && sections.some((s) => s.id === kind) ? kind : null;
  const visibleSections = activeKind ? sections.filter((s) => s.id === activeKind) : sections;

  function renderCard(place: PlaceSummary) {
    return (
      <PlaceCard
        key={place.id}
        place={place}
        selected={selectedIds.includes(place.id)}
        selectionFull={selectedIds.length >= maxCompare}
        favorite={
          extras
            ? {
                locked: !premium,
                loggedIn: favs.loggedIn,
                on: favs.isFavorite("restaurant", place.id),
                toggle: () =>
                  favs.toggle({
                    kind: "restaurant",
                    ref_id: place.id,
                    label: place.name,
                    city_id: city.id,
                    lat: place.lat,
                    lng: place.lng,
                  }),
              }
            : undefined
        }
        onToggleCompare={toggleCompare}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {data.source === "demo" && <DemoDataBanner />}

      {extras && premium && favs.items.length > 0 && <FavoritesStrip items={favs.items} />}

      {extras && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tp("filters")}>
          <span className="text-sm font-medium">{tp("filters")}:</span>
          {premium ? (
            <>
              <FilterChip on={openNow} onClick={() => setOpenNow((v) => !v)}>
                {tp("openNow")}
              </FilterChip>
              {[1, 2, 3].map((lvl) => (
                <FilterChip
                  key={lvl}
                  on={priceLevel === lvl}
                  onClick={() => setPriceLevel((v) => (v === lvl ? null : lvl))}
                >
                  {"€".repeat(lvl)}
                </FilterChip>
              ))}
            </>
          ) : (
            <>
              <PremiumLock note={tp("lockedNote")}>{tp("openNow")}</PremiumLock>
              <PremiumLock note={tp("lockedNote")}>€ · €€ · €€€</PremiumLock>
            </>
          )}
        </div>
      )}

      <p className="text-xs text-muted">{t("compareHint")}</p>
      {extras && !premium && (
        <PremiumLock note={tp("lockedNote")} className="self-start text-xs">
          {tp("compareMore")}
        </PremiumLock>
      )}

      {shown.length === 0 && <p className="text-sm text-muted">{tp("noMatches")}</p>}

      {sectionsOn && sections.length > 1 && (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tc("label")}>
          <FilterChip on={activeKind === null} onClick={() => setKind(null)}>
            {tc("all")} ({shown.length})
          </FilterChip>
          {sections.map((sec) => (
            <FilterChip
              key={sec.id}
              on={activeKind === sec.id}
              onClick={() => setKind(activeKind === sec.id ? null : sec.id)}
            >
              {CUISINE_GROUP_EMOJI[sec.id]} {tc(sec.id)} ({sec.places.length})
            </FilterChip>
          ))}
        </div>
      )}

      {sectionsOn ? (
        visibleSections.map((sec) => (
          <section key={sec.id} className="flex flex-col gap-2" aria-labelledby={`kind-${sec.id}`}>
            <h3 id={`kind-${sec.id}`} className="mt-2 flex items-center gap-2 text-base font-semibold">
              <span aria-hidden>{CUISINE_GROUP_EMOJI[sec.id]}</span>
              {tc(sec.id)}
              <span className="text-sm font-normal text-muted">({sec.places.length})</span>
            </h3>
            <div className="grid gap-3 lg:grid-cols-2">{sec.places.map(renderCard)}</div>
          </section>
        ))
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">{shown.map(renderCard)}</div>
      )}

      <p className="text-xs text-muted">{data.attribution}</p>

      {selectedIds.length >= 2 && (
        <div className="fixed inset-x-0 bottom-16 z-20 flex justify-center px-4 md:bottom-6">
          <Button onClick={openComparison} className="shadow-lg">
            <Columns3 className="size-4" aria-hidden />
            {t("compareCount", { count: selectedIds.length })}
          </Button>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-sm font-medium transition ${
        on ? "bg-primary text-white" : "border border-border bg-surface text-muted hover:bg-primary-soft"
      }`}
    >
      {children}
    </button>
  );
}
