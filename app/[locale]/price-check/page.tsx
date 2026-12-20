import type { Metadata } from "next";
import { Receipt } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { items } from "@/lib/data/items";
import { zones } from "@/lib/data/zones";
import PriceCheckForm from "@/components/PriceCheckForm";
import { redirect } from "next/navigation";
import { PRICE_CHECK_ENABLED } from "@/lib/features";

export async function generateMetadata(
  props: PageProps<"/[locale]/price-check">
): Promise<Metadata> {
  const { locale } = await props.params;
  if (!PRICE_CHECK_ENABLED) redirect(`/${locale}`);
  const t = await getTranslations({ locale, namespace: "priceCheck" });
  return { title: t("title") };
}

export default async function PriceCheckPage({
  params,
}: PageProps<"/[locale]/price-check">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "priceCheck" });

  const itemOptions = items.map((i) => ({
    id: i.id,
    category: i.category,
    name: locale === "de" ? i.nameDe : i.nameEn,
    unit: i.unit,
  }));
  const zoneOptions = zones.map((z) => ({
    id: z.id,
    name: locale === "de" ? z.nameDe : z.nameEn,
  }));

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Receipt className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("intro")}</p>
      </header>
      <PriceCheckForm items={itemOptions} zones={zoneOptions} />
      <p className="text-xs text-muted">{t("legalNote")}</p>
    </div>
  );
}
