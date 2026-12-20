  "use client";

import { House, UtensilsCrossed, Receipt, CarTaxiFront, Fuel, TramFront, Landmark } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { PRICE_CHECK_ENABLED } from "@/lib/features";

const tabs = [
  { href: "/", icon: House, key: "home" },
  { href: "/search", icon: UtensilsCrossed, key: "search" },
  { href: "/price-check", icon: Receipt, key: "priceCheck" },
  { href: "/taxi", icon: CarTaxiFront, key: "taxi" },
  { href: "/transit", icon: TramFront, key: "transit" },
  { href: "/fuel", icon: Fuel, key: "fuel" },
  { href: "/activities", icon: Landmark, key: "activities" },
] as const;

const visibleTabs = tabs.filter(
  (t) => PRICE_CHECK_ENABLED || t.href !== "/price-check"
);

/** Phone-width tab bar pinned to the bottom of the screen. */
export default function BottomNav({
  labels,
}: {
  labels: Record<(typeof tabs)[number]["key"], string>;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${visibleTabs.length}, minmax(0, 1fr))` }}
      >
        {visibleTabs.map(({ href, icon: Icon, key }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-w-0 flex-col items-center gap-0.5 py-2 text-[10px] font-medium leading-tight min-[400px]:text-[11px] ${
                active ? "text-primary" : "text-muted"
              }`}
            >
              <Icon className="size-5" aria-hidden />
              <span className="w-full text-center [overflow-wrap:anywhere] [hyphens:auto]">{labels[key]}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
