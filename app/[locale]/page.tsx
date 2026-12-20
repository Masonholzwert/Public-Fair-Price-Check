import { Receipt, CarTaxiFront, Fuel, UtensilsCrossed, TramFront, Landmark, Dumbbell, ShoppingBag, SquareParking } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PRICE_CHECK_ENABLED } from "@/lib/features";
import CityName from "@/components/CityName";
import TodayDeals from "@/components/extras/TodayDeals";


const checks = [
  { href: "/price-check", icon: Receipt, title: "priceCheckTitle", desc: "priceCheckDesc" },
  { href: "/taxi", icon: CarTaxiFront, title: "taxiTitle", desc: "taxiDesc" },
  { href: "/fuel", icon: Fuel, title: "fuelTitle", desc: "fuelDesc" },
  { href: "/search?tab=restaurants", icon: UtensilsCrossed, title: "restaurantsTitle", desc: "restaurantsDesc" },
  { href: "/transit", icon: TramFront, title: "transitTitle", desc: "transitDesc" },
  { href: "/activities", icon: Landmark, title: "activitiesTitle", desc: "activitiesDesc" },
  { href: "/fitness", icon: Dumbbell, title: "fitnessTitle", desc: "fitnessDesc" },
  { href: "/shopping", icon: ShoppingBag, title: "shoppingTitle", desc: "shoppingDesc" },
  { href: "/parking", icon: SquareParking, title: "parkingTitle", desc: "parkingDesc" },
] as const;

const visibleChecks = checks.filter(
  (c) => PRICE_CHECK_ENABLED || c.href !== "/price-check"
);

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "home" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  return (
    <div className="flex flex-col gap-8">
      <section className="pt-6 text-center">
           <p className="text-sm font-semibold text-primary"><CityName /></p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-muted">{t("subtitle")}</p>
      </section>

      {/* Mac app first: FEATURES.homeDeals */}
      <TodayDeals />

      <section className="grid gap-4 sm:grid-cols-2">
        {visibleChecks.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="group glass rounded-card p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="size-6" aria-hidden />
                </span>
                <div className="flex-1">
                  <h2 className="font-semibold">{t(c.title)}</h2>
                  <p className="mt-1 text-sm text-muted">{t(c.desc)}</p>
                  <p className="mt-2 text-sm font-medium text-primary group-hover:underline">
                    {t("open")}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
