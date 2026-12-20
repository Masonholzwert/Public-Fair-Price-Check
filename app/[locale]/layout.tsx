import Image from "next/image";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, Nunito } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import NavLinks from "@/components/NavLinks";
import BottomNav from "@/components/BottomNav";
import { CityProvider } from "@/components/CityProvider";
import "../globals.css";
import CityPicker from "@/components/CityPicker";
import CityWelcome from "@/components/CityWelcome";
import FuelAlertWatcher from "@/components/premium/FuelAlertWatcher";
import FeedbackFooterLink from "@/components/feedback/FeedbackFooterLink";
import CrashGuard from "@/components/CrashGuard";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

// Browser page translation (Chrome/Safari "Translate"), ad scripts and some
// extensions move or wrap text on the page behind React's back. When React
// later updates that spot it tries to remove a node that is no longer there
// and the whole site crashes ("NotFoundError: removeChild"). This tiny guard
// turns those impossible removals/inserts into no-ops instead of a crash.
const DOM_GUARD = `(function(){if(typeof Node!=="function"||!Node.prototype)return;var r=Node.prototype.removeChild;Node.prototype.removeChild=function(c){if(c.parentNode!==this){return c}return r.apply(this,arguments)};var i=Node.prototype.insertBefore;Node.prototype.insertBefore=function(n,ref){if(ref&&ref.parentNode!==this){return i.call(this,n,null)}return i.apply(this,arguments)}})();`;

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Rounded, extra-bold face used only for the "Preisotter" wordmark in the header.
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["900"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(
  props: LayoutProps<"/[locale]">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "common" });
  return {
    // Makes canonical/alternate links absolute (Google ignores relative ones).
    // Site address from lib/site.ts (www.preisotter.com unless overridden).
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${t("appName")} – ${t("slogan")}`,
      template: `%s · ${t("appName")}`,
    },
    description: t("tagline"),
    applicationName: t("appName"),
    manifest: "/manifest.webmanifest",
    // Share preview (WhatsApp, iMessage, social). A plain file in public/:
    // app/[locale]/opengraph-image.png came out as "/-/opengraph-image.png" (404).
    openGraph: {
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: t("appName") }],
      siteName: t("appName"),
      title: `${t("appName")} – ${t("slogan")}`,
      description: t("tagline"),
      type: "website",
      locale: locale === "de" ? "de_DE" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f8fa",
};

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "nav" });
  const tFooter = await getTranslations({ locale, namespace: "footer" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const navLabels = {
    home: t("home"),
    search: t("search"),
    priceCheck: t("priceCheck"),
    taxi: t("taxi"),
    fuel: t("fuel"),
    transit: t("transit"),
    activities: t("activities"),
    fitness: t("fitness"),
    shopping: t("shopping"),
    parking: t("parking"),
  };

  return (
    <html lang={locale} className={`${inter.variable} ${nunito.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: DOM_GUARD }} />
        {/* Google AdSense: site ownership check + ads. Must stay in <head>
            of every page as a plain script tag (AdSense reads the raw HTML). */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6985200419583005"
          crossOrigin="anonymous"
        />
      </head>
      <body className="flex min-h-full flex-col bg-background font-sans text-text">
        <NextIntlClientProvider>
  <CityProvider>
              <CityWelcome />
          
          <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur">
            {/* Row 1: logo + city on the left, language on the right */}
            <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-3 md:pb-2">
              <div className="flex min-w-0 items-center gap-3">
                <Link
                  href="/"
                  className="flex shrink-0 items-center gap-2 font-semibold tracking-tight"
                >
                  <Image src="/logo-mark.png" alt="" width={32} height={32} className="size-8" priority />
                  {/* Very small phones: logo only, so the city picker and language button fit */}
                  <span className="sr-only font-wordmark text-[22px] leading-none font-black tracking-[-0.02em] text-[#0f3d2e] min-[360px]:not-sr-only">
                    Preis<span className="text-primary">Otter</span>
                  </span>
                </Link>
                <CityPicker />
              </div>
              {/* usePathname suspends on routes with unknown dynamic
                  params (cacheComponents), hence the Suspense wrappers. */}
              <div className="flex shrink-0 items-center gap-2">
                <Suspense fallback={null}>
                  <LocaleSwitcher label={t("switchLocale")} />
                </Suspense>
              </div>
            </div>
            {/* Row 2 (tablet/desktop only): the section links get their own
                line so they never crowd or overlap the city picker. */}
            <div className="mx-auto hidden max-w-[1100px] px-2 pb-2 md:block">
              <Suspense fallback={null}>
                <NavLinks labels={navLabels} />
              </Suspense>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-6 pb-24 md:pb-8">
            {children}
            <FuelAlertWatcher />
          </main>

          <footer className="border-t border-border bg-surface pb-20 md:pb-0">
            <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted">
              <span>
                <span className="font-semibold text-text">{tCommon("slogan")}</span> · {tFooter("note")}
              </span>
              <span className="flex gap-4">
                <Link href="/impressum" className="hover:underline">
                  {tFooter("impressum")}
                </Link>
                <Link href="/datenschutz" className="hover:underline">
                  {tFooter("privacy")}
                </Link>
                <Link href="/support" className="hover:underline">
                  {tFooter("support")}
                </Link>
                <FeedbackFooterLink label="Feedback" />
              </span>
            </div>
          </footer>

          <CrashGuard />
          <Suspense fallback={null}>
            <BottomNav labels={navLabels} />
          </Suspense>
             </CityProvider>
        </NextIntlClientProvider>
        {/* Cookie-free page-view counts (Vercel Web Analytics, no personal data stored) */}
        <Analytics />
      </body>
    </html>
  );
}
