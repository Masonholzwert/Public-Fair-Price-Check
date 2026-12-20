import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LEGAL, legalCountry } from "@/lib/legal";

export async function generateMetadata(
  props: PageProps<"/[locale]/datenschutz">
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return { title: t("title") };
}

// Covers the website AND the Preisotter phone app (one policy for both,
// link this page in the App Store / Google Play listing).
// Starting point written with care, not legal advice: have it checked
// (e.g. with a generator like e-recht24 or a lawyer) before going big.
export default async function PrivacyPage({
  params,
}: PageProps<"/[locale]/datenschutz">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "privacy" });
  const de = locale === "de";
  const contact = [LEGAL.name, LEGAL.careOf, LEGAL.street, LEGAL.city, legalCountry(locale), LEGAL.phone, LEGAL.email]
    .filter(Boolean)
    .join(", ");

  const sections: { h: string; p: string[] }[] = de
    ? [
        {
          h: "Verantwortlicher",
          p: [contact],
        },
        {
          h: "Worum es geht",
          p: [
            "Diese Erklärung gilt für die Website Preisotter und die Preisotter App (iPhone und Android). Wir verarbeiten so wenig Daten wie möglich. Auf der Website zeigen wir Werbung von Google AdSense (siehe „Werbung“). Darüber hinaus nutzen wir keine Analyse- oder Tracking-Tools, und wir verkaufen keine Daten.",
          ],
        },
        {
          h: "Hosting und Server-Logs",
          p: [
            "Die Website und ihre Schnittstellen laufen bei Vercel Inc. (USA). Beim Aufruf werden technisch notwendige Daten (IP-Adresse, Zeitpunkt, aufgerufene Seite, Browser) kurzzeitig in Server-Logs verarbeitet, um die Seite auszuliefern und Fehler zu finden. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO. Für Übermittlungen in die USA gelten das EU-US Data Privacy Framework bzw. Standardvertragsklauseln.",
            "Reichweitenmessung: Wir zählen Seitenaufrufe mit Vercel Web Analytics, um zu sehen, welche Seiten genutzt werden. Dabei werden keine Cookies gesetzt und keine personenbezogenen Daten gespeichert; Besucher werden nur über einen täglich wechselnden, anonymen Wert unterschieden, der nicht auf dich zurückführbar ist. Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer verbesserten Website).",
          ],
        },
        {
          h: "Benutzerkonto (App und Website)",
          p: [
            "Für ein Konto speichern wir deine E-Mail-Adresse, ein verschlüsseltes Passwort, das Erstellungsdatum und ggf. deinen Premium-Status. Dazu kommen Daten, die du selbst anlegst: Favoriten (z. B. Tankstellen oder Orte als ID mit Stadt und Koordinaten) und Preisalarme. Gespeichert wird bei Supabase (Rechenzentrum Frankfurt, EU).",
            "Rechtsgrundlage ist die Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO). Die Daten bleiben gespeichert, bis du dein Konto löschst. Du kannst dein Konto jederzeit in der App unter Konto → Konto löschen löschen; dabei werden auch Favoriten und Alarme gelöscht.",
            "Für Bestätigungs- und Passwort-E-Mails nutzen wir den E-Mail-Versand von Supabase.",
          ],
        },
        {
          h: "Standort (GPS)",
          p: [
            "Deinen Standort fragen wir nur nach deiner ausdrücklichen Zustimmung ab (Browser- bzw. Systemabfrage), z. B. für Tankstellen in der Nähe. Die Koordinaten werden nur für diese Suche an unseren Server geschickt und nicht deinem Konto zugeordnet oder dauerhaft gespeichert.",
          ],
        },
        {
          h: "Dienste von Drittanbietern",
          p: [
            "Für die Preis-Checks leitet unser Server Suchanfragen weiter. Dabei geht deine IP-Adresse nicht an diese Dienste, nur der Suchinhalt (Adresse oder Koordinaten):",
            "• Tankerkönig / Markttransparenzstelle für Kraftstoffe: Spritpreise (Koordinaten).",
            "• Photon (komoot, Deutschland) und OpenRouteService (HeiGIT, Deutschland): Adresssuche und Taxi-Strecke.",
            "• OpenStreetMap / Overpass: Restaurants und Fitnessstudios.",
            "• Google Places (Google Ireland Ltd.): Restaurants, Fitnessstudios und Fotos.",
            "Kartenansichten laden Kartenbilder direkt in deinem Browser bzw. deiner App, entweder von Google Maps (Google Ireland Ltd., mit Datenübermittlung in die USA) oder von OpenStreetMap. Dabei sieht der Kartenanbieter deine IP-Adresse.",
          ],
        },
        {
          h: "Werbung (Google AdSense)",
          p: [
            "Auf der Website zeigen wir Anzeigen über Google AdSense, einen Dienst der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland.",
            "Beim Aufruf einer Seite lädt dein Browser Skripte von Google. Google kann dabei Cookies und ähnliche Techniken nutzen und Daten wie IP-Adresse, Browser- und Geräteangaben sowie die aufgerufene Seite verarbeiten, um Anzeigen auszuliefern, ihre Häufigkeit zu begrenzen, Betrug zu verhindern und Anzeigen zu messen. Dabei können Daten in die USA übermittelt werden (EU-US Data Privacy Framework bzw. Standardvertragsklauseln).",
            "Personalisierte Anzeigen und das Speichern von Informationen auf deinem Gerät erfolgen nur mit deiner Einwilligung über das Einwilligungsfenster beim ersten Besuch (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Du kannst die Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen. Ohne Einwilligung zeigt Google höchstens nicht personalisierte Anzeigen.",
            "Mehr dazu: policies.google.com/privacy und policies.google.com/technologies/ads. Personalisierte Werbung kannst du auch unter adssettings.google.com abschalten.",
          ],
        },
        {
          h: "Lokale Speicherung und Cookies",
          p: [
            "Einstellungen wie Stadt, Sprache, Spritsorte oder gespeicherte Fahrten werden nur auf deinem Gerät gespeichert (localStorage bzw. App-Speicher). Wenn du angemeldet bist, speichern wir deine Anmeldung auf deinem Gerät, damit du angemeldet bleibst. Unsere eigenen Funktionen setzen keine Tracking- oder Werbe-Cookies; Cookies von Google AdSense siehe „Werbung“.",
          ],
        },
        {
          h: "Premium (falls angeboten)",
          p: [
            "Zahlungen für Premium in der App laufen über Apple bzw. Google. Wir erhalten dabei keine Zahlungsdaten, nur die Information, ob ein Abo aktiv ist.",
          ],
        },
        {
          h: "Kinder",
          p: ["Das Angebot richtet sich nicht an Kinder unter 16 Jahren."],
        },
        {
          h: "Deine Rechte",
          p: [
            "Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO). Schreib uns dazu an die oben genannte E-Mail-Adresse. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, z. B. beim Hessischen Beauftragten für Datenschutz und Informationsfreiheit.",
          ],
        },
        {
          h: "Stand",
          p: [LEGAL.privacyUpdated],
        },
      ]
    : [
        {
          h: "Controller",
          p: [contact],
        },
        {
          h: "What this covers",
          p: [
            "This policy covers the Preisotter website and the Preisotter app (iPhone and Android). We process as little data as possible. The website shows ads from Google AdSense (see “Advertising”). Apart from that we use no analytics or tracking tools, and we never sell data.",
          ],
        },
        {
          h: "Hosting and server logs",
          p: [
            "The website and its API run on Vercel Inc. (USA). When you visit, technically necessary data (IP address, time, page, browser) is briefly processed in server logs to deliver the page and find errors. Legal basis: Art. 6(1)(f) GDPR. Transfers to the USA are covered by the EU-US Data Privacy Framework or standard contractual clauses.",
            "Audience measurement: we count page views with Vercel Web Analytics to see which pages are used. No cookies are set and no personal data is stored; visitors are only told apart by an anonymous value that changes daily and cannot be traced back to you. Legal basis: Art. 6(1)(f) GDPR (legitimate interest in improving the website).",
          ],
        },
        {
          h: "User account (app and website)",
          p: [
            "For an account we store your e-mail address, an encrypted password, the creation date and, if any, your Premium status. Plus data you create yourself: favorites (e.g. stations or places as an ID with city and coordinates) and price alerts. It is stored with Supabase (data center in Frankfurt, EU).",
            "Legal basis is performance of a contract (Art. 6(1)(b) GDPR). The data is kept until you delete your account. You can delete your account at any time in the app under Account → Delete account; this also deletes your favorites and alerts.",
            "Confirmation and password e-mails are sent through Supabase's e-mail service.",
          ],
        },
        {
          h: "Location (GPS)",
          p: [
            "We only request your location after your explicit consent (browser or system prompt), e.g. for nearby fuel stations. The coordinates are sent to our server for that search only and are not linked to your account or stored permanently.",
          ],
        },
        {
          h: "Third-party services",
          p: [
            "For the price checks our server forwards search requests. Your IP address is not passed on to these services, only the search content (address or coordinates):",
            "• Tankerkönig / German Market Transparency Unit for Fuels: fuel prices (coordinates).",
            "• Photon (komoot, Germany) and OpenRouteService (HeiGIT, Germany): address search and taxi route.",
            "• OpenStreetMap / Overpass: restaurants and gyms.",
            "• Google Places (Google Ireland Ltd.): restaurants, gyms and photos.",
            "Map views load map images directly in your browser or app, either from Google Maps (Google Ireland Ltd., with transfer to the USA) or from OpenStreetMap. The map provider sees your IP address.",
          ],
        },
        {
          h: "Advertising (Google AdSense)",
          p: [
            "The website shows ads through Google AdSense, a service of Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland.",
            "When you open a page, your browser loads scripts from Google. Google may use cookies and similar technologies and process data such as your IP address, browser and device details and the page you visit, to serve ads, limit how often you see them, prevent fraud and measure ads. Data may be transferred to the USA (EU-US Data Privacy Framework or standard contractual clauses).",
            "Personalized ads and storing information on your device only happen with your consent via the consent window on your first visit (Art. 6(1)(a) GDPR, § 25(1) TDDDG). You can withdraw your consent at any time for the future. Without consent, Google shows non-personalized ads at most.",
            "More: policies.google.com/privacy and policies.google.com/technologies/ads. You can also turn off personalized ads at adssettings.google.com.",
          ],
        },
        {
          h: "Local storage and cookies",
          p: [
            "Settings like city, language, fuel type or saved trips are stored only on your device (localStorage or app storage). If you are logged in, your login is stored on your device so you stay logged in. Our own features set no tracking or advertising cookies; for Google AdSense cookies see “Advertising”.",
          ],
        },
        {
          h: "Premium (if offered)",
          p: [
            "Payments for Premium in the app are handled by Apple or Google. We receive no payment details, only whether a subscription is active.",
          ],
        },
        {
          h: "Children",
          p: ["The service is not aimed at children under 16."],
        },
        {
          h: "Your rights",
          p: [
            "You have the right to access, rectification, erasure, restriction of processing, data portability and objection (Art. 15–21 GDPR). Write to the e-mail address above. You can also complain to a data protection authority, e.g. the Hessian Commissioner for Data Protection and Freedom of Information.",
          ],
        },
        {
          h: "Last updated",
          p: [LEGAL.privacyUpdated],
        },
      ];

  return (
    <article className="mx-auto w-full max-w-xl">
      <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
      <div className="mt-4 flex flex-col gap-3">
        {sections.map((s) => (
          <section
            key={s.h}
            className="rounded-card border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="font-semibold">{s.h}</h2>
            {s.p.map((line, i) => (
              <p key={i} className="mt-1 text-sm text-muted">
                {line}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
