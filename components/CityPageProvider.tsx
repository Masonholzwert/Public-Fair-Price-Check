"use client";

import { useEffect } from "react";
import { CityContext, useCity } from "@/components/CityProvider";
import { getCity } from "@/lib/cities";

/**
 * City landing pages (/fuel/<city>, /parking/<city>): the tools inside always
 * show the page's city, also in the server-rendered HTML that Google reads.
 * Opening a city page also makes it the visitor's city, so the header and the
 * normal tool pages match what they just looked at.
 */
export default function CityPageProvider({
  cityId,
  children,
}: {
  cityId: string;
  children: React.ReactNode;
}) {
  const outer = useCity();
  const { setCityId } = outer;
  const current = outer.city.id;

  useEffect(() => {
    if (current !== cityId) setCityId(cityId);
    // Only when the page's city changes, not when the visitor picks another one here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityId]);

  return (
    <CityContext.Provider value={{ ...outer, city: getCity(cityId), hasChosen: true }}>
      {children}
    </CityContext.Provider>
  );
}
