"use client";
// Page from the "Reset password" email: the user picks a new password here.
// Supabase puts a one-time login token in the link (after the #). We use it
// once to save the new password and then remove it from the address bar.
import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";

const TEXT = {
  de: {
    title: "Neues Passwort",
    intro: "Wähle ein neues Passwort für dein Preisotter Konto.",
    password: "Neues Passwort",
    repeat: "Passwort wiederholen",
    hint: "Mindestens 6 Zeichen",
    save: "Passwort speichern",
    saving: "Speichern …",
    mismatch: "Die Passwörter stimmen nicht überein.",
    tooShort: "Das Passwort muss mindestens 6 Zeichen haben.",
    failed: "Das hat nicht geklappt. Fordere in der App einen neuen Link an.",
    linkInvalid: "Dieser Link ist ungültig oder abgelaufen. Tippe in der App erneut auf „Passwort vergessen?“.",
    done: "Fertig! Dein Passwort wurde geändert. Öffne die App und melde dich mit dem neuen Passwort an.",
  },
  en: {
    title: "New password",
    intro: "Choose a new password for your Preisotter account.",
    password: "New password",
    repeat: "Repeat password",
    hint: "At least 6 characters",
    save: "Save password",
    saving: "Saving …",
    mismatch: "The passwords don't match.",
    tooShort: "The password needs at least 6 characters.",
    failed: "That didn't work. Please request a new link in the app.",
    linkInvalid: "This link is invalid or has expired. Tap “Forgot password?” in the app again.",
    done: "Done! Your password was changed. Open the app and sign in with your new password.",
  },
};

export default function ResetPasswordPage() {
  const params = useParams<{ locale: string }>();
  const t = params.locale === "de" ? TEXT.de : TEXT.en;

  const [token, setToken] = useState<string | null>(null);
  const [linkOk, setLinkOk] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const access = hash.get("access_token");
    setToken(access);
    setLinkOk(!!access && !hash.get("error"));
    // Don't leave the token in the address bar / browser history
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) return setError(t.tooShort);
    if (password !== repeat) return setError(t.mismatch);
    setStatus("saving");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`, {
        method: "PUT",
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("done");
    } catch {
      setStatus("idle");
      setError(t.failed);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>

      {linkOk === false && <p className="rounded-xl bg-red-50 p-4 text-red-700">{t.linkInvalid}</p>}

      {status === "done" && <p className="rounded-xl bg-primary-soft p-4 text-primary">{t.done}</p>}

      {linkOk && status !== "done" && (
        <form onSubmit={save} className="flex flex-col gap-3 rounded-2xl border border-black/5 bg-white/80 p-6 shadow-sm">
          <p className="text-sm text-slate-500">{t.intro}</p>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            {t.password}
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.hint}
              className="rounded-xl border border-slate-200 px-3 py-2 font-normal"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            {t.repeat}
            <input
              type="password"
              autoComplete="new-password"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 font-normal"
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={status === "saving"}
            className="rounded-xl bg-primary px-4 py-3 font-semibold text-white disabled:opacity-60"
          >
            {status === "saving" ? t.saving : t.save}
          </button>
        </form>
      )}
    </div>
  );
}
