import type { Metadata } from "next";
import { SquareParking } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ParkingGuide from "@/components/ParkingGuide";


export async function generateMetadata(
  props: PageProps<"/[locale]/parking">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "parking" });
  return { title: t("title") };
}

export default async function ParkingPage({ params }: PageProps<"/[locale]/parking">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "parking" });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <SquareParking className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
      </header>
      <ParkingGuide />
    </div>
  );
}
