import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TramFront } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CITIES } from "@/lib/cities";
import { DEUTSCHLANDTICKET_PRICE, TRANSIT, type TicketId } from "@/lib/data/transit";
import { TAXI_TARIFFS, estimateFare } from "@/lib/data/taxi-tariff";
import SetCityLink from "@/components/SetCityLink";
import AutoSelectCity from "@/components/AutoSelectCity";
import CityPageLinks from "@/components/CityPageLinks";

const LOCALES = ["de", "en"] as const;
const TICKET_ORDER: TicketId[] = ["single", "shortTrip", "day", "groupDay"];

// Build all pages at build time: every language × every city with transit data
export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    CITIES.filter((c) => TRANSIT[c.id]).map((c) => ({ locale, city: c.id }))
  );
}

function load(cityId: string) {
  const city = CITIES.find((c) => c.id === cityId);
  const transit = TRANSIT[cityId];
  return city && transit ? { city, transit } : null;
}

export async function generateMetadata(
  props: PageProps<"/[locale]/transit/[city]">
): Promise<Metadata> {
  const { locale, city: cityId } = await props.params;
  const data = load(cityId);
  if (!data) return {};
  const t = await getTranslations({ locale, namespace: "seoTransit" });
  const name = data.city.name[locale === "de" ? "de" : "en"];
  const eur = (v: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(v);
  const single = data.transit.tickets.single;

  return {
    title: t("metaTitle", { city: name }),
    description: t("metaDescription", {
      city: name,
      network: data.transit.network,
      single: single !== undefined ? eur(single) : "–",
    }),
    alternates: {
      canonical: `/${locale}/transit/${cityId}`,
      languages: { de: `/de/transit/${cityId}`, en: `/en/transit/${cityId}` },
    },
  };
}

export default async function TransitCityPage({
  params,
}: PageProps<"/[locale]/transit/[city]">) {
  const { locale, city: cityId } = await params;
  setRequestLocale(locale);
  const data = load(cityId);
  if (!data) notFound();

  const { city, transit } = data;
  const lang = locale === "de" ? "de" : "en";
  const name = city.name[lang];
  const t = await getTranslations({ locale, namespace: "seoTransit" });
  const tTickets = await getTranslations({ locale, namespace: "transit.tickets" });

  const eur = (v: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(v);
  const eurWhole = (v: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(Math.round(v));

  const { single, day } = transit.tickets;

  // From how many rides is the day ticket cheaper than single tickets?
  const dayWorthFrom =
    single !== undefined && day !== undefined ? Math.floor(day / single) + 1 : null;

  // Airport: ticket vs. taxi with the normal taxi formula
  const airport = transit.airport;
  const airportTaxi =
    airport && TAXI_TARIFFS[cityId]
      ? estimateFare(airport.taxiKm, airport.taxiMin, cityId).baseEstimate
      : null;

  // FAQ, also as structured data for Google
  const faq = [
    ...(single !== undefined
      ? [
          {
            q: t("faqQ1", { city: name }),
            a: t("faqA1", { city: name, single: eur(single), network: transit.network }),
          },
        ]
      : []),
    ...(dayWorthFrom !== null && day !== undefined
      ? [
          {
            q: t("faqQ2", { city: name }),
            a: t("faqA2", { day: eur(day), rides: dayWorthFrom }),
          },
        ]
      : []),
    {
      q: t("faqQ3", { city: name }),
      a: t("faqA3", { city: name, price: eur(DEUTSCHLANDTICKET_PRICE) }),
    },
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
  const chip =
    "rounded-full border border-border bg-surface px-3 py-1 text-sm hover:bg-primary-soft";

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
            <TramFront className="size-5" aria-hidden />
          </span>
          {t("title", { city: name })}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {t("intro", { city: name, network: transit.network })}
        </p>
      </header>

      {/* Ticket prices */}
      <section className={box}>
        <h2 className="font-semibold">{t("ticketsTitle")}</h2>
        <dl className="mt-3 divide-y divide-border text-sm">
          {TICKET_ORDER.map((id) => {
            const price = transit.tickets[id];
            if (price === undefined) return null;
            return (
              <div key={id} className="flex justify-between py-2">
                <dt>
                  {tTickets(id)}
                  {id === "groupDay" && (
                    <span className="text-muted">
                      {" "}
                      {t("groupSize", { count: transit.groupSize })}
                    </span>
                  )}
                </dt>
                <dd className="font-semibold">{eur(price)}</dd>
              </div>
            );
          })}
          <div className="flex justify-between py-2">
            <dt>{t("dticket")}</dt>
            <dd className="font-semibold">{t("perMonth", { price: eur(DEUTSCHLANDTICKET_PRICE) })}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-muted">
          {t("validFrom", {
            date: new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
              new Date(transit.validFrom)
            ),
          })}
        </p>
      </section>

      {/* When is the day ticket worth it? */}
      {dayWorthFrom !== null && (
        <section className={box}>
          <h2 className="font-semibold">{t("dayWorthTitle")}</h2>
          <p className="mt-2 text-sm">{t("dayWorthText", { rides: dayWorthFrom })}</p>
        </section>
      )}

      {/* Airport */}
      {airport && (
        <section className={box}>
          <h2 className="font-semibold">{t("airportTitle", { airport: airport.name })}</h2>
          <dl className="mt-3 divide-y divide-border text-sm">
            <div className="flex justify-between py-2">
              <dt>{t("airportTrain", { lines: airport.lines, minutes: airport.minutes })}</dt>
              <dd className="font-semibold">{eur(airport.price)}</dd>
            </div>
            {airportTaxi !== null && (
              <div className="flex justify-between py-2">
                <dt>{t("airportTaxi")}</dt>
                <dd className="font-semibold">{t("approx", { price: eurWhole(airportTaxi) })}</dd>
              </div>
            )}
          </dl>
          {!airport.cityTicketValid && (
            <p className="mt-2 text-sm text-bit-high">{t("airportWarning")}</p>
          )}
        </section>
      )}

      {/* Call to action */}
      <section className={`${box} text-center`}>
        <h2 className="font-semibold">{t("ctaTitle")}</h2>
        <SetCityLink
          cityId={cityId}
          href="/transit"
          className="gloss-primary mt-3 inline-flex rounded-xl px-5 py-3 font-semibold text-white"
        >
          {t("ctaButton", { city: name })}
        </SetCityLink>
        {TAXI_TARIFFS[cityId] && (
          <p className="mt-3 text-sm">
            <Link href={`/taxi/${cityId}`} className="text-primary underline">
              {t("taxiLink", { city: name })}
            </Link>
          </p>
        )}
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

      <CityPageLinks cityId={cityId} cityName={name} locale={locale} skip="transit" />


      {/* Links to all other cities */}
      <section className={box}>
        <h2 className="font-semibold">{t("otherCities")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CITIES.filter((c) => c.id !== cityId && TRANSIT[c.id])
            .sort((a, b) => a.name[lang].localeCompare(b.name[lang], locale))
            .map((c) => (
              <Link key={c.id} href={`/transit/${c.id}`} className={chip}>
                {c.name[lang]}
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}