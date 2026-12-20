"use client";

import { useEffect, useState } from "react";
import { Clock, Lock } from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import RatingStars from "@/components/ui/RatingStars";
import LockedRating from "@/components/places/LockedRating";
import PlacePhoto from "@/components/places/PlacePhoto";
import PremiumLock from "@/components/ui/PremiumLock";
import { apiFetch } from "@/lib/client/session";
import { memoJson } from "@/lib/client/memo";
import type { ShopDetails } from "@/lib/places/google";
import type { Shop } from "@/lib/client/townShops";

/**
 * Premium details of one opened shop: Google rating, open now, opening hours
 * and a photo (one paid lookup, only when the shop is opened).
 * Everyone else sees the same block blurred with a lock, like the
 * restaurants. Premium is sold only in the app, so the lock says "get the app".
 */
export function ShopExtras({ shop, premium }: { shop: Shop; premium: boolean }) {
  return premium ? <PremiumDetails shop={shop} /> : <LockedDetails shop={shop} />;
}

/** Small banner at the top of the page for Normal mode / website visitors. */
export function ShopPremiumHint() {
  const t = useTranslations("shopping.premium");
  const tp = useTranslations("premium");
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-sm text-amber-900">
      <span>{t("hint")}</span>
      <PremiumLock note={tp("lockedNote")} small>
        Premium
      </PremiumLock>
    </div>
  );
}

function LockedDetails({ shop }: { shop: Shop }) {
  const t = useTranslations("shopping.premium");
  const tp = useTranslations("premium");
  return (
    <div className="flex gap-3 border-t border-border px-4 py-3">
      <PlacePhoto
        alt={shop.name}
        seed={`${shop.name}${shop.lat}`}
        locked
        compact
        className="size-16 shrink-0 rounded-lg"
      />
      <div className="min-w-0 flex-1 space-y-1.5 text-sm">
        <LockedRating className="flex-wrap" />
        <p className="flex items-center gap-1.5 text-muted">
          <Clock className="size-3.5 shrink-0" aria-hidden />
          <span className="blur-[3px] select-none" aria-hidden>
            Mo–Sa 07:00–22:00
          </span>
          <Lock className="size-3 text-amber-700" aria-hidden />
        </p>
        <PremiumLock note={tp("lockedNote")} small>
          {t("unlock")}
        </PremiumLock>
      </div>
    </div>
  );
}

type State =
  | { status: "loading" }
  | { status: "done"; details: ShopDetails | null }
  | { status: "error" };

function PremiumDetails({ shop }: { shop: Shop }) {
  const t = useTranslations("shopping.premium");
  const tPlaces = useTranslations("places");
  const format = useFormatter();
  const locale = useLocale();
  const [state, setState] = useState<State>({ status: "loading" });
  const [showWeek, setShowWeek] = useState(false);

  useEffect(() => {
    let alive = true;
    const url = `/api/shops/details?${new URLSearchParams({
      name: shop.name,
      lat: String(shop.lat),
      lng: String(shop.lng),
      lang: locale === "en" ? "en" : "de",
    })}`;
    memoJson(url, () => apiFetch(url))
      .then((r) => {
        if (!alive) return;
        if (r.ok) setState({ status: "done", details: (r.data as { details: ShopDetails | null }).details });
        else setState({ status: "error" });
      })
      .catch(() => alive && setState({ status: "error" }));
    return () => {
      alive = false;
    };
  }, [shop.name, shop.lat, shop.lng, locale]);

  if (state.status === "loading") {
    return <p className="border-t border-border px-4 py-3 text-sm text-muted">{t("loading")}</p>;
  }
  if (state.status === "error" || !state.details) {
    return (
      <p className="border-t border-border px-4 py-3 text-sm text-muted">
        {state.status === "error" ? t("error") : t("notFound")}
      </p>
    );
  }

  const d = state.details;
  // Google lists Monday first; JS counts Sunday as 0
  const today = d.openingHours?.[(new Date().getDay() + 6) % 7];
  return (
    <div className="flex gap-3 border-t border-border px-4 py-3">
      {d.photo && (
        <PlacePhoto photo={d.photo} alt={shop.name} className="size-16 shrink-0 rounded-lg" />
      )}
      <div className="min-w-0 flex-1 space-y-1.5 text-sm">
        {d.rating !== undefined && (
          <p className="flex items-center gap-1.5">
            <RatingStars
              rating={d.rating}
              label={tPlaces("ratingLabel", { rating: d.rating, count: d.ratingCount ?? 0 })}
            />
            <span className="font-medium">{format.number(d.rating)}</span>
            {d.ratingCount !== undefined && <span className="text-muted">({d.ratingCount})</span>}
          </p>
        )}
        {d.openNow !== undefined && (
          <p className={`font-medium ${d.openNow ? "text-primary" : "text-rose-600"}`}>
            {d.openNow ? t("openNow") : t("closedNow")}
          </p>
        )}
        {today && (
          <button
            type="button"
            onClick={() => setShowWeek((s) => !s)}
            aria-expanded={showWeek}
            className="flex items-center gap-1.5 text-left text-muted hover:text-text"
          >
            <Clock className="size-3.5 shrink-0" aria-hidden />
            {showWeek ? t("hideWeek") : today}
          </button>
        )}
        {showWeek && (
          <ul className="space-y-0.5 text-xs text-muted">
            {d.openingHours!.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        <p className="text-[11px] text-muted">{d.attribution}</p>
      </div>
    </div>
  );
}
