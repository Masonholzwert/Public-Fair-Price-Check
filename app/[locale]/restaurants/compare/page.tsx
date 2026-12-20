import { Suspense } from "react";
import { Columns3 } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import CompareClient from "@/components/places/CompareClient";
import Skeleton from "@/components/ui/Skeleton";

export default async function ComparePage({
  params,
}: PageProps<"/[locale]/restaurants/compare">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "places" });

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Columns3 className="size-5" aria-hidden />
          </span>
          {t("compareTitle")}
        </h1>
      </header>
      {/* CompareClient reads the URL query, which requires Suspense. */}
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <CompareClient />
      </Suspense>
    </div>
  );
}
