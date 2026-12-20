"use client";

import { useLocale } from "next-intl";
import { useCity } from "@/components/CityProvider";

/** Shows the name of the selected city, in the current language. */
export default function CityName() {
  const locale = useLocale();
  const { city } = useCity();
  return <>{locale === "de" ? city.name.de : city.name.en}</>;
}