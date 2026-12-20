import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import SearchClient from "@/components/search/SearchClient";
import Skeleton from "@/components/ui/Skeleton";

export async function generateMetadata(
  props: PageProps<"/[locale]/search">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "search" });
  return { title: t("title") };
}

export default async function SearchPage({
  params,
}: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "search" });

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Search className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("intro")}</p>
      </header>
      {/* SearchClient reads the URL query, which requires a Suspense boundary. */}
      <Suspense fallback={<Skeleton className="h-16" />}>
        <SearchClient />
      </Suspense>
    </div>
  );
}
