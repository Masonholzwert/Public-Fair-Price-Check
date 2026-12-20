import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import SupportContent from "@/components/legal/SupportContent";

export async function generateMetadata(
  props: PageProps<"/[locale]/delete-account">
): Promise<Metadata> {
  const { locale } = await props.params;
  return { title: locale === "de" ? "Konto löschen" : "Delete account" };
}

export default async function DeleteAccountPage({
  params,
}: PageProps<"/[locale]/delete-account">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const de = locale === "de";

  return (
    <article className="mx-auto w-full max-w-xl">
      <h1 className="text-2xl font-bold tracking-tight">
        {de ? "Konto löschen" : "Delete account"}
      </h1>
      <SupportContent de={de} focus="delete" />
    </article>
  );
}
