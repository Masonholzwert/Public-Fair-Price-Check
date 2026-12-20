import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import PremiumOffers from "@/components/premium/PremiumOffers";

// Premium offers page (/en/premium, /de/premium).
// Premium is sold only in the phone app: this page explains Premium and
// sends people to the app. No prices, no trial, no checkout on the website.

export async function generateMetadata(
  props: PageProps<"/[locale]/premium">
): Promise<Metadata> {
  const { locale } = await props.params;
  return {
    title: "Preisotter Premium",
    description:
      locale === "de"
        ? "Premium in der Preisotter-App: Preisalarme, beste Tankzeit, Spar-Tracker, Fotos und Bewertungen."
        : "Premium in the Preisotter app: price alarms, best time to fuel, savings tracker, photos and ratings.",
    robots: { index: false }, // not public yet
  };
}

export default async function PremiumPage({ params }: PageProps<"/[locale]/premium">) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PremiumOffers de={locale === "de"} />;
}
