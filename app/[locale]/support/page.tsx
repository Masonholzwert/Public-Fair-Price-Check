import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import SupportContent from "@/components/legal/SupportContent";

export async function generateMetadata(
  props: PageProps<"/[locale]/support">
): Promise<Metadata> {
  const { locale } = await props.params;
  return { title: locale === "de" ? "Hilfe & Kontakt" : "Help & contact" };
}

export default async function SupportPage({
  params,
}: PageProps<"/[locale]/support">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const de = locale === "de";

  return (
    <article className="mx-auto w-full max-w-xl">
      <h1 className="text-2xl font-bold tracking-tight">
        {de ? "Hilfe & Kontakt" : "Help & contact"}
      </h1>
      <SupportContent de={de} focus="support" />
    </article>
  );
}
