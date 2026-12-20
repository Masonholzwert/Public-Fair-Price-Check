import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { TAXI_TARIFFS } from "@/lib/data/taxi-tariff";
import { TRANSIT } from "@/lib/data/transit";
import { seoCity } from "@/lib/seoCities";

type Kind = "taxi" | "transit" | "fuel" | "parking";

/** "More for <city>": links between a city's landing pages (helps visitors and Google). */
export default async function CityPageLinks({
  cityId,
  cityName,
  locale,
  skip,
}: {
  cityId: string;
  cityName: string;
  locale: string;
  skip: Kind;
}) {
  const t = await getTranslations({ locale, namespace: "cityLinks" });
  const has: Record<Kind, boolean> = {
    taxi: !!TAXI_TARIFFS[cityId],
    transit: !!TRANSIT[cityId],
    fuel: !!seoCity(cityId),
    parking: !!seoCity(cityId),
  };
  const kinds = (["fuel", "parking", "taxi", "transit"] as const).filter((k) => k !== skip && has[k]);
  if (kinds.length === 0) return null;

  return (
    <section className="glass rounded-card p-5 shadow-card">
      <h2 className="font-semibold">{t("title", { city: cityName })}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {kinds.map((k) => (
          <Link
            key={k}
            href={`/${k}/${cityId}`}
            className="rounded-full border border-border bg-surface px-3 py-1 text-sm hover:bg-primary-soft"
          >
            {t(k, { city: cityName })}
          </Link>
        ))}
      </div>
    </section>
  );
}
