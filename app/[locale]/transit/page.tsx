import type { Metadata } from "next";
import { TramFront } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import TransitGuide from "@/components/TransitGuide";


export async function generateMetadata(
  props: PageProps<"/[locale]/transit">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "transit" });
  return { title: t("title") };
}

export default async function TransitPage({ params }: PageProps<"/[locale]/transit">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "transit" });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <TramFront className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
      </header>
      <TransitGuide />
      <p className="text-xs text-muted">
      </p>
    </div>
  );
}
