"use client";

import { Link } from "@/i18n/navigation";
import { useCity } from "@/components/CityProvider";

/** A normal link that also selects the city before navigating. */
export default function SetCityLink({
  cityId,
  href,
  className,
  children,
}: {
  cityId: string;
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { setCityId } = useCity();
  return (
    <Link href={href} onClick={() => setCityId(cityId)} className={className}>
      {children}
    </Link>
  );
}