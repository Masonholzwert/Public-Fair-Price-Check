import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CarTaxiFront } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CITIES } from "@/lib/cities";
import { TAXI_TARIFFS, estimateFare } from "@/lib/data/taxi-tariff";
import { getTransit } from "@/lib/data/transit";
import SetCityLink from "@/components/SetCityLink";
import AutoSelectCity from "@/components/AutoSelectCity";
import CityPageLinks from "@/components/CityPageLinks";

const LOCALES = ["de", "en"] as const;
const EXAMPLE_KM = [3, 5, 10];

// Rough city driving time: about 20 km/h plus 3 minutes
const minutesFor = (km: number) => Math.round(km * 3 + 3);

// Build all pages at build time: every language × every city with a tariff
export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    CITIES.filter((c) => TAXI_TARIFFS[c.id]).map((c) => ({ locale, city: c.id }))
  );
}

function load(cityId: string) {
  const city = CITIES.find((c) => c.id === cityId);
  const tariff = TAXI_TARIFFS[cityId];
  return city && tariff ? { city, tariff } : null;
}

export async function generateMetadata(
  props: PageProps<"/[locale]/taxi/[city]">
): Promise<Metadata> {
  const { locale, city: cityId } = await props.params;
  const data = load(cityId);
  if (!data) return {};
  const t = await getTranslations({ locale, namespace: "seoTaxi" });
  const name = data.city.name[locale === "de" ? "de" : "en"];
  const eur = (v: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(v);

  return {
    title: t("metaTitle", { city: name }),
    description: t("metaDescription", { city: name, base: eur(data.tariff.baseFare) }),
    alternates: {
      canonical: `/${locale}/taxi/${cityId}`,
      languages: { de: `/de/taxi/${cityId}`, en: `/en/taxi/${cityId}` },
    },
  };
}

export default async function TaxiCityPage({ params }: PageProps<"/[locale]/taxi/[city]">) {
  const { locale, city: cityId } = await params;
  setRequestLocale(locale);
  const data = load(cityId);
  if (!data) notFound();

  const { city, tariff } = data;
  const lang = locale === "de" ? "de" : "en";
  const name = city.name[lang];
  const t = await getTranslations({ locale, namespace: "seoTaxi" });

  const eur = (v: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(v);
  const eurWhole = (v: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(Math.round(v));

  // Example trips with your normal taxi formula
  const examples = EXAMPLE_KM.map((km) => ({
    km,
    min: minutesFor(km),
    price: estimateFare(km, minutesFor(km), cityId).baseEstimate,
  }));
  const airport = getTransit(cityId)?.airport;
  const airportPrice = airport
    ? estimateFare(airport.taxiKm, airport.taxiMin, cityId).baseEstimate
    : null;
  const fiveKm = examples.find((e) => e.km === 5)!;

  // Text for each km tier, e.g. "Up to km 3" / "From km 4"
  const tierRows = tariff.tiers.map((tier, i) => {
    const prevKm = i > 0 ? (tariff.tiers[i - 1].upToKm ?? 0) : 0;
    const label =
      tier.upToKm === null
        ? prevKm === 0
          ? t("perKmAll")
          : t("fromKm", { km: prevKm + 1 })
        : t("upToKm", { km: tier.upToKm });
    return { label, price: tier.perKm };
  });

  // FAQ, also as structured data for Google
  const faq = [
    {
      q: t("faqQ1", { city: name }),
      a: t("faqA1", { base: eur(tariff.baseFare), price: eurWhole(fiveKm.price) }),
    },
    { q: t("faqQ2", { city: name }), a: t("faqA2", { city: name }) },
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
      <AutoSelectCity cityId={cityId} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <CarTaxiFront className="size-5" aria-hidden />
          </span>
          {t("title", { city: name })}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("intro", { city: name })}</p>
      </header>

      {/* Official tariff */}
      <section className={box}>
        <h2 className="font-semibold">{t("tariffTitle")}</h2>
        <dl className="mt-3 divide-y divide-border text-sm">
          <div className="flex justify-between py-2">
            <dt>{t("baseFare")}</dt>
            <dd className="font-semibold">{eur(tariff.baseFare)}</dd>
          </div>
          {tierRows.map((row) => (
            <div key={row.label} className="flex justify-between py-2">
              <dt>{row.label}</dt>
              <dd className="font-semibold">{t("perKm", { price: eur(row.price) })}</dd>
            </div>
          ))}
          <div className="flex justify-between py-2">
            <dt>{t("waiting")}</dt>
            <dd className="font-semibold">{t("perHour", { price: eur(tariff.perHourWaiting) })}</dd>
          </div>
        </dl>
        {tariff.validFrom !== "–" && (
          <p className="mt-2 text-xs text-muted">
            {t("validFrom", {
              date: new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
                new Date(tariff.validFrom)
              ),
            })}
          </p>
        )}
      </section>

      {/* Example prices */}
      <section className={box}>
        <h2 className="font-semibold">{t("examplesTitle")}</h2>
        <ul className="mt-3 divide-y divide-border text-sm">
          {examples.map((e) => (
            <li key={e.km} className="flex justify-between py-2">
              <span>{t("exampleTrip", { km: e.km, min: e.min })}</span>
              <span className="font-semibold">{t("approx", { price: eurWhole(e.price) })}</span>
            </li>
          ))}
          {airport && airportPrice !== null && (
            <li className="flex justify-between py-2">
              <span>{t("airportTrip", { airport: airport.name })}</span>
              <span className="font-semibold">{t("approx", { price: eurWhole(airportPrice) })}</span>
            </li>
          )}
        </ul>
        <p className="mt-2 text-xs text-muted">{t("examplesNote")}</p>
      </section>

      {/* Call to action */}
      <section className={`${box} text-center`}>
        <h2 className="font-semibold">{t("ctaTitle")}</h2>
        <SetCityLink
          cityId={cityId}
          href="/taxi"
          className="gloss-primary mt-3 inline-flex rounded-xl px-5 py-3 font-semibold text-white"
        >
          {t("ctaButton", { city: name })}
        </SetCityLink>
      </section>

      {/* FAQ */}
      <section className={box}>
        <h2 className="font-semibold">{t("faqTitle")}</h2>
        {faq.map((f) => (
          <div key={f.q} className="mt-3">
            <h3 className="text-sm font-semibold">{f.q}</h3>
            <p className="mt-1 text-sm text-muted">{f.a}</p>
          </div>
        ))}
      </section>

      <CityPageLinks cityId={cityId} cityName={name} locale={locale} skip="taxi" />


      {/* Links to all other cities */}
      <section className={box}>
        <h2 className="font-semibold">{t("otherCities")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CITIES.filter((c) => c.id !== cityId && TAXI_TARIFFS[c.id])
            .sort((a, b) => a.name[lang].localeCompare(b.name[lang], locale))
            .map((c) => (
              <Link
                key={c.id}
                href={`/taxi/${c.id}`}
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