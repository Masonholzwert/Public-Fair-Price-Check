"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Favorite } from "@/lib/client/favorites";
import { placeName } from "@/lib/client/memo";

/**
 * "Your favorites" row (Premium). OpenStreetMap favorites have their
 * name stored. Google favorites only have the id, so their name is
 * loaded live (max. 8, only for Premium users).
 */
export default function FavoritesStrip({ items, title }: { items: Favorite[]; title?: string }) {
  const tp = useTranslations("premium");
  const locale = useLocale();
  const shown = items.slice(0, 8);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const missing = shown.filter((f) => !f.label && !names[f.ref_id]);
    if (missing.length === 0) return;
    let alive = true;
    Promise.all(
      missing.map(async (f) => {
        const res = await placeName(f.ref_id, locale).catch(() => null);
        const data = res?.ok ? (res.data as { place?: { name?: string } }) : null;
        return [f.ref_id, (data?.place?.name as string) ?? ""] as const;
      })
    ).then((pairs) => {
      if (alive) setNames((n) => ({ ...n, ...Object.fromEntries(pairs.filter(([, v]) => v)) }));
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, locale]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1 text-sm font-medium">
        <Heart className="size-4 fill-rose-500 text-rose-500" aria-hidden />
        {title ?? tp("yourFavorites")}:
      </span>
      {shown.map((f) => (
        <Link
          key={f.ref_id}
          href={`/restaurants/${f.ref_id}`}
          className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-sm text-rose-700 hover:bg-rose-100"
        >
          {f.label || names[f.ref_id] || tp("savedPlace")}
        </Link>
      ))}
    </div>
  );
}
