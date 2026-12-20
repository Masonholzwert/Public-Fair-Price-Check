"use client";

import { UtensilsCrossed, Receipt, CarTaxiFront, Fuel, TramFront, Landmark, Dumbbell, ShoppingBag, SquareParking } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { PRICE_CHECK_ENABLED } from "@/lib/features";


const links = [
  { href: "/search", icon: UtensilsCrossed, key: "search" },
  { href: "/price-check", icon: Receipt, key: "priceCheck" },
  { href: "/taxi", icon: CarTaxiFront, key: "taxi" },
  { href: "/transit", icon: TramFront, key: "transit" },
  { href: "/fuel", icon: Fuel, key: "fuel" },
  { href: "/activities", icon: Landmark, key: "activities" },
  { href: "/fitness", icon: Dumbbell, key: "fitness" },
  { href: "/shopping", icon: ShoppingBag, key: "shopping" },
  { href: "/parking", icon: SquareParking, key: "parking" },
] as const;

const visibleLinks = links.filter(
  (l) => PRICE_CHECK_ENABLED || l.href !== "/price-check"
);

/** Desktop top-bar links with active state. */
export default function NavLinks({
  labels,
}: {
  labels: Record<(typeof links)[number]["key"], string>;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 overflow-x-auto text-sm [scrollbar-width:none]">
      {visibleLinks.map(({ href, icon: Icon, key }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-medium transition ${
              active
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-primary-soft hover:text-text"
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {labels[key]}
          </Link>
        );
      })}
    </nav>
  );
}
