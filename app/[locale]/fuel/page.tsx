import type { Metadata } from "next";
import { Fuel } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import FuelFinder from "@/components/FuelFinder";
import FuelAttribution from "@/components/FuelAttribution";

export async function generateMetadata(
  props: PageProps<"/[locale]/fuel">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "fuel" });
  return { title: t("title") };
}

export default async function FuelPage({ params }: PageProps<"/[locale]/fuel">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "fuel" });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Fuel className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("intro")}</p>
      </header>
      <FuelFinder />
      <p className="text-xs text-muted">{t("source")}</p>
      <FuelAttribution />
    </div>
  );
}
