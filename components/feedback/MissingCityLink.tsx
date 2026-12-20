"use client";
// "Your city is missing? Tell us" link under the city lists.
// Only shown where FEATURES.feedback allows it (lib/features.ts).
import { MapPinPlus } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useFeature } from "@/lib/client/macApp";

export default function MissingCityLink({
  query = "",
  onClick,
  className = "",
}: {
  /** what the person typed in the search box (filled into the form) */
  query?: string;
  onClick?: () => void;
  className?: string;
}) {
  const de = useLocale() === "de";
  const on = useFeature("feedback");
  if (!on) return null;
  const city = query.trim();
  return (
    <Link
      href={{ pathname: "/feedback", query: city ? { kind: "city", city } : { kind: "city" } }}
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-primary hover:bg-primary-soft ${className}`}
    >
      <MapPinPlus className="size-4" aria-hidden />
      {city
        ? de
          ? `„${city}“ fehlt? Sag es uns`
          : `“${city}” missing? Tell us`
        : de
          ? "Deine Stadt fehlt? Sag es uns"
          : "Your city is missing? Tell us"}
    </Link>
  );
}
