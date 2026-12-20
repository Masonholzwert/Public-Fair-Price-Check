"use client";

import { Lock, Star } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Normal mode: ratings come only with Premium (Google). Shows blurred
 * stars and a lock instead – pure CSS, no API call.
 */
export default function LockedRating({ className = "" }: { className?: string }) {
  const t = useTranslations("places");
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-sm ${className}`}
      title={t("ratingPremium")}
    >
      <span className="flex items-center gap-0.5 blur-[2.5px] select-none" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" />
        ))}
        <span className="ml-1 font-medium text-slate-700">4.5</span>
        <span className="text-muted">(999)</span>
      </span>
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
        <Lock className="size-3" aria-hidden />
        Premium
      </span>
      <span className="sr-only">{t("ratingPremium")}</span>
    </span>
  );
}
