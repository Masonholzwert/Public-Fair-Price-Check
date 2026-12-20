import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LEGAL, legalCountry, legalTel } from "@/lib/legal";

export async function generateMetadata(
  props: PageProps<"/[locale]/impressum">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "impressum" });
  return { title: t("title") };
}

// Your name/address/e-mail come from lib/legal.ts (fill in once there).
export default async function ImpressumPage({
  params,
}: PageProps<"/[locale]/impressum">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "impressum" });
  const de = locale === "de";

  return (
    <article className="mx-auto w-full max-w-xl">
      <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
      <p className="mt-4 text-sm text-muted">{t("body")}</p>
      <div className="mt-4 rounded-card border border-border bg-surface p-5 text-sm shadow-sm">
        <div className="flex flex-col gap-1">
          <p>{LEGAL.name}</p>
          {LEGAL.careOf && <p>{LEGAL.careOf}</p>}
          <p>{LEGAL.street}</p>
          <p>{LEGAL.city}</p>
          <p>{legalCountry(locale)}</p>
          {LEGAL.phone && (
            <p className="mt-3">
              {de ? "Telefon" : "Phone"}: <a className="underline" href={legalTel()}>{LEGAL.phone}</a>
            </p>
          )}
          <p className={LEGAL.phone ? "" : "mt-3"}>
            E-Mail: <a className="underline" href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
          </p>
          {LEGAL.vatId && <p className="mt-3">{LEGAL.vatId}</p>}
        </div>
      </div>
      <div className="mt-3 rounded-card border border-border bg-surface p-5 text-sm text-muted shadow-sm">
        <h2 className="font-semibold text-text">
          {de ? "Verantwortlich für den Inhalt (§ 18 Abs. 2 MStV)" : "Responsible for content (§ 18(2) MStV)"}
        </h2>
        <p className="mt-1">{LEGAL.name}, {de ? "Anschrift wie oben" : "address as above"}.</p>
        <h2 className="mt-4 font-semibold text-text">
          {de ? "Hinweis zu Preisen" : "About the prices"}
        </h2>
        <p className="mt-1">
          {de
            ? "Alle Preise sind Richtwerte nach bestem Wissen und ohne Gewähr. Maßgeblich sind die Tarife der jeweiligen Anbieter."
            : "All prices are guide values to the best of our knowledge, without guarantee. The providers' own tariffs apply."}
        </p>
        <h2 className="mt-4 font-semibold text-text">
          {de ? "Verbraucherstreitbeilegung" : "Consumer dispute resolution"}
        </h2>
        <p className="mt-1">
          {de
            ? "Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."
            : "We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board."}
        </p>
      </div>
    </article>
  );
}
