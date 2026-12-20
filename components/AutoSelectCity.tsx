"use client";

import { useEffect } from "react";
import { useCity } from "@/components/CityProvider";

/** On city pages: pick the page's city so the welcome box doesn't appear. */
export default function AutoSelectCity({ cityId }: { cityId: string }) {
  const { hasChosen, setCityId } = useCity();

  useEffect(() => {
    if (!hasChosen) setCityId(cityId);
  }, [hasChosen, cityId, setCityId]);

  return null; // shows nothing
}