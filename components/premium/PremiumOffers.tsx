"use client";

import { Check, CircleCheck, Minus, Smartphone, Star } from "lucide-react";
import Card from "@/components/ui/Card";
import { useFeature } from "@/lib/client/macApp";
import { usePlanInfo } from "@/lib/client/session";
import { APP_STORE_URL, PLAY_STORE_URL } from "@/lib/appLinks";

// Premium is sold ONLY in the Preisotter phone app (Apple / Google).
// The website never sells it or starts a trial: this page explains what
// Premium adds and sends people to the app. Prices live in the app.

const T = {
  en: {
    heroTitle: "Preisotter Premium",
    heroText: "Premium is only available in the Preisotter app.",
    compareTitle: "Free vs. Premium",
    free: "Free",
    premium: "Premium",
    rows: [
      ["Taxi, fuel and transit prices", true],
      ["Restaurants and gyms nearby", true],
      ["Photos, ratings and live map", false],
      ["Favorites, filters and compare", false],
      ["Price alarm on your phone when fuel gets cheap", false],
      ["Best time to fuel, from real prices", false],
      ["Savings tracker: see what you saved", false],
      ["Insider tips and day planner", false],
    ] as [string, boolean][],
    appTitle: "Get Premium in the app",
    appText: "Download the Preisotter app on your phone and start Premium there.",
    appStore: "App Store",
    playStore: "Google Play",
    appSoon: "The app is coming soon to the App Store and Google Play.",
    active: "Premium is active",
    activeUntil: "Until {date}",
    notAvailable: "This page isn't available yet.",
  },
  de: {
    heroTitle: "Preisotter Premium",
    heroText: "Premium gibt es nur in der Preisotter-App.",
    compareTitle: "Kostenlos vs. Premium",
    free: "Kostenlos",
    premium: "Premium",
    rows: [
      ["Taxi-, Sprit- und ÖPNV-Preise", true],
      ["Restaurants und Fitnessstudios in der Nähe", true],
      ["Fotos, Bewertungen und Live-Karte", false],
      ["Favoriten, Filter und Vergleich", false],
      ["Preisalarm aufs Handy, wenn Sprit günstig ist", false],
      ["Beste Tankzeit aus echten Preisen", false],
      ["Spar-Tracker: sieh, was du gespart hast", false],
      ["Insider-Tipps und Tagesplaner", false],
    ] as [string, boolean][],
    appTitle: "Premium gibt's in der App",
    appText: "Lade dir die Preisotter-App aufs Handy und starte Premium dort.",
    appStore: "App Store",
    playStore: "Google Play",
    appSoon: "Die App kommt bald in den App Store und zu Google Play.",
    active: "Premium ist aktiv",
    activeUntil: "Bis {date}",
    notAvailable: "Diese Seite ist noch nicht verfügbar.",
  },
};

function fill(text: string, values: Record<string, string>) {
  return Object.entries(values).reduce((t, [k, v]) => t.split(`{${k}}`).join(v), text);
}

export default function PremiumOffers({ de }: { de: boolean }) {
  const t = de ? T.de : T.en;
  const on = useFeature("premiumModes");
  const info = usePlanInfo();
  const locale = de ? "de-DE" : "en-GB";
  const stores = [
    { name: t.appStore, url: APP_STORE_URL },
    { name: t.playStore, url: PLAY_STORE_URL },
  ].filter((s) => s.url);

  if (!on) {
    return (
      <article className="mx-auto w-full max-w-xl">
        <p className="text-muted">{t.notAvailable}</p>
      </article>
    );
  }

  const isPremium = info?.loggedIn && info.plan === "premium";

  return (
    <article className="mx-auto flex w-full max-w-xl flex-col gap-4">
      {/* Green banner */}
      <div className="flex flex-col items-center gap-2 rounded-card bg-gradient-to-br from-[#119b6e] to-[#0c7f5a] p-8 text-center text-white shadow-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-mark.png" alt="" width={64} height={64} className="mb-1" />
        <h1 className="text-2xl font-extrabold tracking-tight">{t.heroTitle}</h1>
        <p className="text-white/90">{t.heroText}</p>
      </div>

      {isPremium && (
        <Card className="border-2 border-primary">
          <p className="flex items-center gap-2 font-semibold">
            <CircleCheck className="size-5 text-primary" aria-hidden />
            {t.active}
          </p>
          {info?.premiumUntil && (
            <p className="mt-1 text-sm text-muted">
              {fill(t.activeUntil, {
                date: new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(info.premiumUntil)),
              })}
            </p>
          )}
        </Card>
      )}

      {/* Free vs. Premium */}
      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <Star className="size-5 text-primary" aria-hidden />
          {t.compareTitle}
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs font-bold text-muted">
              <th className="pb-2 text-left font-normal" />
              <th className="w-20 pb-2 text-center">{t.free}</th>
              <th className="w-20 pb-2 text-center text-primary">{t.premium}</th>
            </tr>
          </thead>
          <tbody>
            {t.rows.map(([label, free]) => (
              <tr key={label} className="border-t border-border">
                <td className="py-2 pr-2">{label}</td>
                <td className="py-2 text-center">
                  {free ? (
                    <Check className="mx-auto size-5 text-primary" aria-label="yes" />
                  ) : (
                    <Minus className="mx-auto size-5 text-muted" aria-label="no" />
                  )}
                </td>
                <td className="py-2 text-center">
                  <CircleCheck className="mx-auto size-5 text-primary" aria-label="yes" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Get the app */}
      {!isPremium && (
        <Card className="flex flex-col items-center gap-3 text-center">
          <Smartphone className="size-8 text-primary" aria-hidden />
          <h2 className="text-lg font-semibold">{t.appTitle}</h2>
          <p className="text-sm text-muted">{t.appText}</p>
          {stores.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-2">
              {stores.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gloss-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Smartphone className="size-4" aria-hidden />
                  {s.name}
                </a>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm">{t.appSoon}</p>
          )}
        </Card>
      )}
    </article>
  );
}
