import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SquareParking } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ParkingGuide from "@/components/ParkingGuide";
import CityPageProvider from "@/components/CityPageProvider";
import CityPageLinks from "@/components/CityPageLinks";
import { PRERENDER_CITIES, biggestCities, seoCity } from "@/lib/seoCities";
import { CITY_CENTRE_HOURLY, STREET_PAID_FROM, parkingPrices } from "@/lib/data/parking";

const LOCALES = ["de", "en"] as const;

// Main cities are built at deploy time, smaller ones on first visit.
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PRERENDER_CITIES.map((c) => ({ locale, city: c.id })));
}

export async function generateMetadata(
  props: PageProps<"/[locale]/parking/[city]">
): Promise<Metadata> {
  const { locale, city: cityId } = await props.params;
  const city = seoCity(cityId);
  if (!city) return {};
  const t = await getTranslations({ locale, namespace: "seoParking" });
  const name = city.name[locale === "de" ? "de" : "en"];
  return {
    title: t("metaTitle", { city: name }),
    description: t("metaDescription", { city: name }),
    alternates: {
      canonical: `/${locale}/parking/${cityId}`,
      languages: { de: `/de/parking/${cityId}`, en: `/en/parking/${cityId}` },
    },
  };
}

export default async function ParkingCityPage({ params }: PageProps<"/[locale]/parking/[city]">) {
  const { locale, city: cityId } = await params;
  setRequestLocale(locale);
  const city = seoCity(cityId);
  if (!city) notFound();

  const lang = locale === "de" ? "de" : "en";
  const name = city.name[lang];
  const t = await getTranslations({ locale, namespace: "seoParking" });
  const eur = (n: number) =>
    new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 2,
    }).format(n);

  // Only name a street price where parking surely costs money (study city or 50,000+ people);
  // smaller towns are often free, and the guide below decides that from the town's own data.
  const surelyPaid = CITY_CENTRE_HOURLY[city.id] !== undefined || (city.population ?? 0) >= STREET_PAID_FROM;
  const street = parkingPrices(city.id, city.population).street;
  const faq = [
    {
      q: t("faqQ1", { city: name }),
      a: surelyPaid
        ? t("faqA1Paid", { city: name, from: eur(street[0]), to: eur(street[1]) })
        : t("faqA1", { city: name }),
    },
    { q: t("faqQ2", { city: name }), a: t("faqA2", { city: name }) },
    { q: t("faqQ3"), a: t("faqA3") },
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const box = "glass rounded-card p-5 shadow-card";

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <SquareParking className="size-5" aria-hidden />
          </span>
          {t("title", { city: name })}
        </h1>
      </header>

      <CityPageProvider cityId={city.id}>
        <ParkingGuide />
      </CityPageProvider>

      <section className={box}>
        <h2 className="font-semibold">{t("faqTitle")}</h2>
        {faq.map((f) => (
          <div key={f.q} className="mt-3">
            <h3 className="text-sm font-semibold">{f.q}</h3>
            <p className="mt-1 text-sm text-muted">{f.a}</p>
          </div>
        ))}
      </section>

      <CityPageLinks cityId={city.id} cityName={name} locale={locale} skip="parking" />

      <section className={box}>
        <h2 className="font-semibold">{t("otherCities")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {biggestCities(city.id).map((c) => (
            <Link
              key={c.id}
              href={`/parking/${c.id}`}
              className="rounded-full border border-border bg-surface px-3 py-1 text-sm hover:bg-primary-soft"
            >
              {c.name[lang]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
