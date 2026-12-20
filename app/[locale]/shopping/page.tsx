import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import ShoppingGuide from "@/components/ShoppingGuide";


export async function generateMetadata(
  props: PageProps<"/[locale]/shopping">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "shopping" });
  return { title: t("title") };
}

export default async function ShoppingPage({ params }: PageProps<"/[locale]/shopping">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "shopping" });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <ShoppingBag className="size-5" aria-hidden />
          </span>
          {t("title")}
        </h1>
      </header>
      <ShoppingGuide />
    </div>
  );
}
