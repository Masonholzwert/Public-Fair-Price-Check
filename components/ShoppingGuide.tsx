"use client";

import { OlliHop, OlliLoading } from "@/components/olli/Olli";
import { useState } from "react";
import {
  Apple,
  Beef,
  Croissant,
  ExternalLink,
  Gift,
  Hammer,
  Leaf,
  type LucideIcon,
  MapPin,
  Monitor,
  Recycle,
  Shirt,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  Store,
  Footprints,
  Wine,
  Building2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCity } from "@/components/CityProvider";
import { useTownShops, type Shop } from "@/lib/client/townShops";
import { usePlanInfo } from "@/lib/client/session";
import { ShopExtras, ShopPremiumHint } from "@/components/shopping/ShopExtras";
import {
  FOOD_KINDS,
  OTHER_KINDS,
  chainById,
  type PriceTier,
  type ShopKind,
  type ShopSection,
} from "@/lib/data/shopping";

const ICONS: Record<ShopKind, LucideIcon> = {
  discount: ShoppingCart,
  supermarket: ShoppingBasket,
  organic: Leaf,
  fresh: Apple,
  bakery: Croissant,
  butcher: Beef,
  drinks: Wine,
  kiosk: Store,
  variety: Gift,
  clothes: Shirt,
  secondhand: Recycle,
  shoes: Footprints,
  drugstore: Sparkles,
  electronics: Monitor,
  home: Hammer,
  department: Building2,
};

const SHOW_FIRST = 5; // shops per kind before "show all"

const tierOf = (s: Shop): PriceTier | undefined => chainById(s.chainId)?.tier;

/**
 * Shopping page: every supermarket, food shop, clothes and everyday shop
 * inside the selected town (OpenStreetMap, public/shops/<cityId>.json),
 * split into "Food & supermarkets" and "Clothes & more", cheaper kinds and
 * cheaper chains first.
 */
export default function ShoppingGuide() {
  const t = useTranslations("shopping");
  const tOlli = useTranslations("olli");
  const locale = useLocale() as "de" | "en";
  const { city } = useCity();
  const cityName = locale === "de" ? city.name.de : city.name.en;
  const data = useTownShops(city.id);
  const [section, setSection] = useState<ShopSection>("food");
  const [openKinds, setOpenKinds] = useState<Set<ShopKind>>(new Set());
  const [openShop, setOpenShop] = useState<string | null>(null);
  // Premium: rating, opening hours and a photo per shop. Everyone else
  // (website, free app) sees them locked, like the restaurants.
  const info = usePlanInfo();
  const premium = info?.plan === "premium";

  const kinds: readonly ShopKind[] = section === "food" ? FOOD_KINDS : OTHER_KINDS;
  const shops = data?.shops ?? [];
  const inSection = shops.filter((s) => kinds.includes(s.kind));

  // Food: which discounters / supermarkets the town has, cheapest first
  const chainCounts = new Map<string, number>();
  for (const s of shops) {
    if (s.chainId && (s.kind === "discount" || s.kind === "supermarket" || s.kind === "organic")) {
      chainCounts.set(s.chainId, (chainCounts.get(s.chainId) ?? 0) + 1);
    }
  }
  const grocers = [...chainCounts.entries()]
    .map(([id, n]) => ({ chain: chainById(id)!, n }))
    .sort((a, b) => a.chain.tier - b.chain.tier || b.n - a.n);

  const tabBtn = (s: ShopSection, Icon: LucideIcon) => (
    <button
      type="button"
      onClick={() => setSection(s)}
      aria-pressed={section === s}
      className={`flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition ${
        section === s ? "bg-primary text-white shadow-card" : "text-muted hover:text-text"
      }`}
    >
      <Icon className="size-4" aria-hidden />
      {t(`tabs.${s}`)}
    </button>
  );

  return (
    <div className="space-y-4">
      <p className="text-muted">{t("intro", { city: cityName })}</p>

      <div className="glass flex gap-1 rounded-full p-1 shadow-card" role="group">
        {tabBtn("food", ShoppingCart)}
        {tabBtn("other", Shirt)}
      </div>

      {data && info && !premium && <ShopPremiumHint />}

      {data === undefined && <OlliLoading text={t("loading")} />}
      {data === null && (
        <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">
          {t("noData", { city: cityName })}
        </p>
      )}

      {/* Cheapest grocers in town */}
      {data && section === "food" && grocers.length > 0 && (
        <div className="glass rounded-card p-5 shadow-card">
          <p className="font-semibold">{t("grocersTitle", { city: cityName })}</p>
          <p className="mt-1 text-sm text-muted">{t("grocersIntro")}</p>
          {/* Olli hops with his bag to the cheapest shop in town */}
          <OlliHop
            trigger={`${city.id}:${grocers[0].chain.id}`}
            label={tOlli("shopCheapest", { shop: grocers[0].chain.name })}
            tip={tOlli("tipShop", { shop: grocers[0].chain.name })}
          >
            <ul className="mt-1 flex flex-wrap gap-2">
              {grocers.map(({ chain, n }, i) => (
                <li
                  key={chain.id}
                  data-olli-target={i === 0 ? "" : undefined}
                  className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-sm"
                >
                  <span className="font-medium">{chain.name}</span>
                  {n > 1 && <span className="text-muted">×{n}</span>}
                  <TierBadge tier={chain.tier} />
                </li>
              ))}
            </ul>
          </OlliHop>
        </div>
      )}

      {data && inSection.length === 0 && (
        <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">
          {t("emptySection", { city: cityName })}
        </p>
      )}

      {data &&
        kinds.map((kind) => {
          const list = inSection
            .filter((s) => s.kind === kind)
            // cheaper chains first, then the file's order (closest to the centre)
            .map((s, i) => ({ s, i }))
            .sort((a, b) => (tierOf(a.s) ?? 2) - (tierOf(b.s) ?? 2) || a.i - b.i)
            .map(({ s }) => s);
          if (list.length === 0) return null;
          const total = data.counts[kind] ?? list.length;
          const expanded = openKinds.has(kind);
          const shown = expanded ? list : list.slice(0, SHOW_FIRST);
          const Icon = ICONS[kind];
          return (
            <div key={kind} className="glass rounded-card p-5 shadow-card">
              <p className="flex items-center gap-2 font-semibold">
                <Icon className="size-5 text-primary" aria-hidden />
                {t(`kinds.${kind}`)}
                <span className="text-sm font-normal text-muted">({total})</span>
              </p>
              <p className="mt-1 text-sm text-muted">{t(`tips.${kind}`)}</p>
              <ul className="mt-3 space-y-2">
                {shown.map((s) => {
                  const key = `${s.name}:${s.lat}:${s.lng}`;
                  const isOpen = openShop === key;
                  const tier = tierOf(s);
                  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${s.name} ${s.address || cityName}`
                  )}`;
                  return (
                    <li
                      key={key}
                      className={`overflow-hidden rounded-xl border bg-surface transition ${
                        isOpen ? "border-primary" : "border-border"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenShop(isOpen ? null : key)}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left"
                      >
                        <span className="min-w-0">
                          <span className="block font-medium">{s.name}</span>
                          <span className="flex items-center gap-1 text-xs text-muted">
                            <MapPin className="size-3.5 shrink-0" aria-hidden />
                            {s.address || cityName}
                          </span>
                        </span>
                        {tier && <TierBadge tier={tier} />}
                      </button>
                      {isOpen && info && <ShopExtras shop={s} premium={premium} />}
                      {isOpen && (
                        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border px-4 py-2.5 text-sm">
                          {s.website && (
                            <a
                              href={s.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-primary underline"
                            >
                              {t("website")}
                              <ExternalLink className="size-4" aria-hidden />
                            </a>
                          )}
                          <a
                            href={maps}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-primary underline"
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
              {list.length > SHOW_FIRST && (
                <button
                  type="button"
                  onClick={() => {
                    const next = new Set(openKinds);
                    if (expanded) next.delete(kind);
                    else next.add(kind);
                    setOpenKinds(next);
                  }}
                  className="mt-3 text-sm font-medium text-primary underline"
                >
                  {expanded ? t("showFewer") : t("showAll", { count: list.length })}
                </button>
              )}
              {expanded && total > list.length && (
                <p className="mt-2 text-xs text-muted">{t("moreInTown", { count: total - list.length })}</p>
              )}
            </div>
          );
        })}

      {data && <p className="text-xs text-muted">{t("note")}</p>}
    </div>
  );
}

function TierBadge({ tier }: { tier: PriceTier }) {
  const t = useTranslations("shopping.tiers");
  const style =
    tier === 1
      ? "bg-primary-soft text-primary"
      : tier === 2
        ? "bg-surface text-muted border border-border"
        : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200";
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {"€".repeat(tier)} {t(String(tier))}
    </span>
  );
}
