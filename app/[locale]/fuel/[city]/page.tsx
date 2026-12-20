import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fuel } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import FuelFinder from "@/components/FuelFinder";
import FuelAttribution from "@/components/FuelAttribution";
import CityPageProvider from "@/components/CityPageProvider";
import CityPageLinks from "@/components/CityPageLinks";
import { PRERENDER_CITIES, biggestCities, seoCity } from "@/lib/seoCities";

const LOCALES = ["de", "en"] as const;

// Main cities are built at deploy time, smaller ones on first visit.
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PRERENDER_CITIES.map((c) => ({ locale, city: c.id })));
}

export async function generateMetadata(
  props: PageProps<"/[locale]/fuel/[city]">
): Promise<Metadata> {
  const { locale, city: cityId } = await props.params;
  const city = seoCity(cityId);
  if (!city) return {};
  const t = await getTranslations({ locale, namespace: "seoFuel" });
  const name = city.name[locale === "de" ? "de" : "en"];
  return {
    title: t("metaTitle", { city: name }),
    description: t("metaDescription", { city: name }),
    alternates: {
      canonical: `/${locale}/fuel/${cityId}`,
      languages: { de: `/de/fuel/${cityId}`, en: `/en/fuel/${cityId}` },
    },
  };
}

export default async function FuelCityPage({ params }: PageProps<"/[locale]/fuel/[city]">) {
  const { locale, city: cityId } = await params;
  setRequestLocale(locale);
  const city = seoCity(cityId);
  if (!city) notFound();

  const lang = locale === "de" ? "de" : "en";
  const name = city.name[lang];
  const t = await getTranslations({ locale, namespace: "seoFuel" });
  const tf = await getTranslations({ locale, namespace: "fuel" });

  const faq = [
    { q: t("faqQ1", { city: name }), a: t("faqA1") },
    { q: t("faqQ2"), a: t("faqA2") },
    { q: t("faqQ3", { city: name }), a: t("faqA3", { city: name }) },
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
            <Fuel className="size-5" aria-hidden />
          </span>
          {t("title", { city: name })}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("intro", { city: name })}</p>
      </header>

      <CityPageProvider cityId={city.id}>
        <FuelFinder />
      </CityPageProvider>
      <p className="text-xs text-muted">{tf("source")}</p>
      <FuelAttribution />

      <section className={box}>
        <h2 className="font-semibold">{t("faqTitle")}</h2>
        {faq.map((f) => (
          <div key={f.q} className="mt-3">
            <h3 className="text-sm font-semibold">{f.q}</h3>
            <p className="mt-1 text-sm text-muted">{f.a}</p>
          </div>
        ))}
      </section>

      <CityPageLinks cityId={city.id} cityName={name} locale={locale} skip="fuel" />

      <section className={box}>
        <h2 className="font-semibold">{t("otherCities")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {biggestCities(city.id).map((c) => (
            <Link
              key={c.id}
              href={`/fuel/${c.id}`}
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
