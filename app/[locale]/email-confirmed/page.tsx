"use client";
// Page from the "Confirm your email" link. Supabase has already confirmed
// the email when someone lands here; we only show the result.
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const TEXT = {
  de: {
    okTitle: "E-Mail bestätigt ✓",
    okText: "Danke! Öffne jetzt die Preisotter App und melde dich mit deiner E-Mail und deinem Passwort an.",
    errTitle: "Link nicht mehr gültig",
    errText:
      "Dieser Link wurde schon benutzt oder ist abgelaufen. Hast du deine E-Mail schon bestätigt? Dann melde dich einfach in der App an.",
  },
  en: {
    okTitle: "Email confirmed ✓",
    okText: "Thanks! Now open the Preisotter app and sign in with your email and password.",
    errTitle: "Link no longer valid",
    errText:
      "This link was already used or has expired. Already confirmed your email? Then just sign in in the app.",
  },
};

export default function EmailConfirmedPage() {
  const params = useParams<{ locale: string }>();
  const t = params.locale === "de" ? TEXT.de : TEXT.en;
  const [failed, setFailed] = useState<boolean | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    setFailed(!!(hash.get("error") || query.get("error")));
    // The link also contains a login token – remove it from the address bar
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (failed === null) return null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 py-12 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-3xl">
        {failed ? "⚠️" : "✅"}
      </div>
      <h1 className="text-2xl font-bold tracking-tight">{failed ? t.errTitle : t.okTitle}</h1>
      <p className="text-slate-600">{failed ? t.errText : t.okText}</p>
    </div>
  );
}
