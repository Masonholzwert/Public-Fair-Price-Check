"use client";

import { useState } from "react";
import { Apple, ExternalLink, Leaf, MapPin, Salad, Store, Tractor } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { FoodKind, FoodPlace } from "@/lib/client/nearbyChains";
import { OlliLoading } from "@/components/olli/Olli";

const KINDS: { kind: FoodKind; icon: typeof Leaf }[] = [
  { kind: "bio", icon: Leaf },
  { kind: "farm", icon: Tractor },
  { kind: "market", icon: Store },
  { kind: "eat", icon: Salad },
];

/**
 * Where to buy or eat healthy food in the selected town: organic and health
 * food shops, farm shops and greengrocers, weekly markets, salad/vegan places.
 * Built from OpenStreetMap into public/gyms/<cityId>.json (scripts/gyms/build.py).
 * food: undefined while loading.
 */
export default function HealthyFood({
  food,
  near = [],
  cityName,
}: {
  food: FoodPlace[] | undefined;
  near?: FoodPlace[]; // closest places outside the town, used only when `food` is empty
  cityName: string;
}) {
  const t = useTranslations("fitness.food");
  const format = useFormatter();
  const showNear = food !== undefined && food.length === 0 && near.length > 0;
  const list = showNear ? near : food;
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="glass rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <Apple className="size-5 text-primary" aria-hidden />
        {t("title", { city: cityName })}
      </p>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>

      {food === undefined && <OlliLoading className="mt-4" text={t("loading")} />}
      {showNear && (
        <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-3 text-sm">
          {t("nearIntro", { city: cityName })}
        </p>
      )}
      {food && food.length === 0 && near.length === 0 && (
        <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-3 text-sm">
          {t("empty", { city: cityName })}{" "}
          <Link href="/restaurants" className="font-medium text-primary underline">
            {t("toRestaurants")}
          </Link>
        </p>
      )}

      {list &&
        KINDS.map(({ kind, icon: Icon }) => {
          const places = list.filter((f) => f.kind === kind);
          if (places.length === 0) return null;
          return (
            <div key={kind} className="mt-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Icon className="size-4 text-primary" aria-hidden />
                {t(`kinds.${kind}`)}
              </p>
              <ul className="mt-2 space-y-2">
                {places.map((f) => {
                  const key = `${kind}:${f.name}:${f.lat}`;
                  const isOpen = open === key;
                  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${f.name} ${f.address || f.town || cityName}`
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
                        onClick={() => setOpen(isOpen ? null : key)}
                        aria-expanded={isOpen}
                        className="w-full px-4 py-2.5 text-left"
                      >
                        <p className="font-medium">{f.name}</p>
                        <p className="flex items-center gap-1 text-xs text-muted">
                          <MapPin className="size-3.5 shrink-0" aria-hidden />
                          {f.km !== undefined
                            ? t("nearPlace", {
                                km: format.number(f.km, { maximumFractionDigits: 1 }),
                                town: f.town ?? "",
                              })
                            : f.address || cityName}
                        </p>
                      </button>
                      {isOpen && (
                        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border px-4 py-2.5 text-sm">
                          {f.website && (
                            <a
                              href={f.website}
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
            </div>
          );
        })}
      <p className="mt-3 text-xs text-muted">{t("note")}</p>
    </div>
  );
}
