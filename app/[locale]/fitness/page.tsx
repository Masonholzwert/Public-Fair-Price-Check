import type { Metadata } from "next";
import { Dumbbell } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import FitnessGuide from "@/components/FitnessGuide";


export async function generateMetadata(
  props: PageProps<"/[locale]/fitness">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "fitness" });
  return { title: t("title") };
}

export default async function FitnessPage({ params }: PageProps<"/[locale]/fitness">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "fitness" });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Dumbbell className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
      </header>
      <FitnessGuide />
    </div>
  );
}
