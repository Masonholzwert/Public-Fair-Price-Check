import type { Metadata } from "next";
import { Landmark } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ActivitiesGuide from "@/components/ActivitiesGuide";


export async function generateMetadata(
  props: PageProps<"/[locale]/activities">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "activities" });
  return { title: t("title") };
}

export default async function ActivitiesPage({ params }: PageProps<"/[locale]/activities">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "activities" });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Landmark className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
      </header>
      <ActivitiesGuide />
            <p className="text-xs text-muted">
      </p>
    </div>
  );
}
