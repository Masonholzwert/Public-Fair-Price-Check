import { LEGAL } from "@/lib/legal";

// Shared by /support (App Store "Support URL") and /delete-account
// (Google Play "account deletion URL"). Plain server component.
export default function SupportContent({
  de,
  focus,
}: {
  de: boolean;
  focus: "support" | "delete";
}) {
  const mail = (subject: string) =>
    `mailto:${LEGAL.email}?subject=${encodeURIComponent(subject)}`;

  const deleteCard = (
    <section
      id="delete"
      className="rounded-card border border-border bg-surface p-5 text-sm shadow-sm"
    >
      <h2 className="font-semibold">
        {de ? "Konto und Daten löschen" : "Delete your account and data"}
      </h2>
      <p className="mt-2 font-medium">{de ? "In der App (sofort):" : "In the app (instant):"}</p>
      <ol className="mt-1 list-decimal pl-5 text-muted">
        <li>{de ? "Preisotter App öffnen und anmelden." : "Open the Preisotter app and sign in."}</li>
        <li>{de ? "Auf der Startseite „Konto“ antippen." : "On the home screen tap “Account”."}</li>
        <li>{de ? "„Konto löschen“ antippen und bestätigen." : "Tap “Delete account” and confirm."}</li>
      </ol>
      <p className="mt-3 font-medium">{de ? "Ohne App:" : "Without the app:"}</p>
      <p className="mt-1 text-muted">
        {de ? "Schreib eine E-Mail von der Adresse deines Kontos an " : "Send an e-mail from your account's address to "}
        <a className="underline" href={mail(de ? "Konto löschen" : "Delete my account")}>
          {LEGAL.email}
        </a>
        {de ? " mit dem Betreff „Konto löschen“. Wir löschen es innerhalb von 30 Tagen." : " with the subject “Delete my account”. We delete it within 30 days."}
      </p>
      <p className="mt-3 font-medium">{de ? "Was gelöscht wird:" : "What gets deleted:"}</p>
      <p className="mt-1 text-muted">
        {de
          ? "Deine E-Mail-Adresse, dein Passwort, dein Profil (inkl. Premium-Status), alle Favoriten und Preisalarme. Nichts davon wird aufbewahrt. Kurzlebige Server-Logs werden automatisch nach wenigen Tagen gelöscht. Ein laufendes Abo bei Apple oder Google kündigst du bitte zusätzlich dort."
          : "Your e-mail address, password, profile (incl. Premium status), all favorites and price alerts. None of it is kept. Short-lived server logs are deleted automatically after a few days. Please also cancel any running subscription with Apple or Google."}
      </p>
    </section>
  );

  const contactCard = (
    <section className="rounded-card border border-border bg-surface p-5 text-sm shadow-sm">
      <h2 className="font-semibold">{de ? "Kontakt" : "Contact"}</h2>
      <p className="mt-1 text-muted">
        {de ? "Fragen, Fehler oder falsche Preise? Schreib an " : "Questions, bugs or a wrong price? Write to "}
        <a className="underline" href={mail("Preisotter")}>
          {LEGAL.email}
        </a>
        {de ? ". Wir antworten meist innerhalb von 2 Tagen." : ". We usually reply within 2 days."}
      </p>
    </section>
  );

  const faq: [string, string][] = de
    ? [
        ["Woher kommen die Preise?", "Taxi-Tarife und ÖPNV-Preise aus den offiziellen Tarifen der Städte und Verkehrsverbünde, Spritpreise live von der Markttransparenzstelle (Tankerkönig), Restaurants und Studios von Google bzw. OpenStreetMap."],
        ["Ein Preis stimmt nicht.", "Schick uns Stadt, Kategorie und den richtigen Preis (gern mit Quelle), dann korrigieren wir ihn."],
        ["Ich habe mein Passwort vergessen.", "Auf dem Anmeldebildschirm „Passwort vergessen“ antippen. Du bekommst eine E-Mail mit einem Link."],
        ["Kostet die App etwas?", "Die Preis-Checks sind kostenlos. Die Website finanziert sich über Werbung. Premium gibt es optional in der App."],
      ]
    : [
        ["Where do the prices come from?", "Taxi and transit prices from the official tariffs of the cities and transport networks, fuel prices live from the German Market Transparency Unit (Tankerkönig), restaurants and gyms from Google or OpenStreetMap."],
        ["A price is wrong.", "Send us the city, category and the right price (ideally with a source) and we'll fix it."],
        ["I forgot my password.", "On the sign-in screen tap “Forgot password”. You'll get an e-mail with a link."],
        ["Does the app cost money?", "The price checks are free. The website is funded by ads. Premium is optional in the app."],
      ];

  const faqCard = (
    <section className="rounded-card border border-border bg-surface p-5 text-sm shadow-sm">
      <h2 className="font-semibold">{de ? "Häufige Fragen" : "FAQ"}</h2>
      {faq.map(([q, a]) => (
        <div key={q} className="mt-3">
          <p className="font-medium">{q}</p>
          <p className="mt-0.5 text-muted">{a}</p>
        </div>
      ))}
    </section>
  );

  return (
    <div className="mt-4 flex flex-col gap-3">
      {focus === "delete" ? (
        <>
          {deleteCard}
          {contactCard}
        </>
      ) : (
        <>
          {contactCard}
          {faqCard}
          {deleteCard}
        </>
      )}
    </div>
  );
}
