import type { Metadata } from "next";
import { CarTaxiFront } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { frankfurtTaxiTariff } from "@/lib/data/taxi-tariff";
import TaxiForm from "@/components/TaxiForm";

export async function generateMetadata(
  props: PageProps<"/[locale]/taxi">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "taxi" });
  return { title: t("title") };
}

export default async function TaxiPage({ params }: PageProps<"/[locale]/taxi">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "taxi" });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <CarTaxiFront className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("intro")}</p>
      </header>
      <TaxiForm />
      <p className="text-xs text-muted">
      </p>
    </div>
  );
}
