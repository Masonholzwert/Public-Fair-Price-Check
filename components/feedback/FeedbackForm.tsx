"use client";
// Feedback form: "My city is missing" or an idea / bug / anything else.
// Saved in Supabase (table feedback) via /api/feedback, read on /en/admin.
// Only shown where FEATURES.feedback allows it (lib/features.ts).

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Lightbulb, MapPinPlus, MessageSquare, Bug } from "lucide-react";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useFeature } from "@/lib/client/macApp";
import { apiFetch } from "@/lib/client/session";
import { FEEDBACK_KINDS, FEEDBACK_LIMITS, type FeedbackKind } from "@/lib/feedback";

const TEXT = {
  en: {
    intro: "Is your city missing, or do you have an idea? Tell us. We read every message.",
    kinds: { city: "My city is missing", idea: "Idea / wish", bug: "Something is wrong", other: "Other" },
    city: "Which city?",
    cityPlaceholder: "e.g. Bad Homburg",
    message: "Your message",
    messageOptional: "Anything else? (optional)",
    messagePlaceholder: "What should we add or improve?",
    email: "Email (optional, only if you want an answer)",
    send: "Send",
    sending: "Sending …",
    thanks: "Thank you! Your message was sent.",
    thanksCity: "Thank you! We count every request. Cities asked for most come first.",
    another: "Send another one",
    errors: {
      empty: "Please fill in the field above.",
      invalid_email: "This email address looks wrong.",
      too_long: "The text is too long.",
      too_many_links: "Please send at most one link.",
      rate_limited: "You sent a lot of messages. Please try again in an hour.",
      other: "Sending failed. Please try again later.",
    },
    off: "This page is not available yet.",
    backHome: "Back to the start page",
  },
  de: {
    intro: "Fehlt deine Stadt oder hast du eine Idee? Schreib uns. Wir lesen jede Nachricht.",
    kinds: { city: "Meine Stadt fehlt", idea: "Idee / Wunsch", bug: "Etwas stimmt nicht", other: "Sonstiges" },
    city: "Welche Stadt?",
    cityPlaceholder: "z. B. Bad Homburg",
    message: "Deine Nachricht",
    messageOptional: "Noch etwas? (optional)",
    messagePlaceholder: "Was sollen wir ergänzen oder besser machen?",
    email: "E-Mail (optional, nur wenn du eine Antwort möchtest)",
    send: "Senden",
    sending: "Wird gesendet …",
    thanks: "Danke! Deine Nachricht wurde gesendet.",
    thanksCity: "Danke! Wir zählen jeden Wunsch. Die meistgewünschten Städte kommen zuerst.",
    another: "Noch eine Nachricht senden",
    errors: {
      empty: "Bitte fülle das Feld oben aus.",
      invalid_email: "Diese E-Mail-Adresse sieht falsch aus.",
      too_long: "Der Text ist zu lang.",
      too_many_links: "Bitte höchstens einen Link senden.",
      rate_limited: "Du hast viele Nachrichten gesendet. Bitte versuch es in einer Stunde noch einmal.",
      other: "Senden hat nicht geklappt. Bitte später noch einmal versuchen.",
    },
    off: "Diese Seite ist noch nicht verfügbar.",
    backHome: "Zur Startseite",
  },
};

const ICONS = { city: MapPinPlus, idea: Lightbulb, bug: Bug, other: MessageSquare };

export default function FeedbackForm() {
  const locale = useLocale() === "de" ? "de" : "en";
  const t = TEXT[locale];
  const on = useFeature("feedback");
  const params = useSearchParams();
  const startKind = (FEEDBACK_KINDS as readonly string[]).includes(params.get("kind") ?? "")
    ? (params.get("kind") as FeedbackKind)
    : "city";

  const [kind, setKind] = useState<FeedbackKind>(startKind);
  const [city, setCity] = useState(params.get("city")?.slice(0, FEEDBACK_LIMITS.city) ?? "");
  // Links can prefill the text, e.g. "Preis melden" on the fitness page
  const [message, setMessage] = useState(params.get("message")?.slice(0, 500) ?? "");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<FeedbackKind | null>(null);

  if (!on) {
    return (
      <Card className="mt-6 text-sm text-muted">
        {t.off}{" "}
        <Link href="/" className="font-medium text-primary hover:underline">
          {t.backHome}
        </Link>
      </Card>
    );
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (kind === "city" ? !city.trim() : !message.trim()) {
      setError(t.errors.empty);
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          city: kind === "city" ? city : "",
          message,
          email,
          website,
          locale,
        }),
      });
      if (res.ok) {
        setSent(kind);
        setCity("");
        setMessage("");
        return;
      }
      const code = ((await res.json().catch(() => ({}))) as { error?: string }).error ?? "other";
      setError(t.errors[code as keyof typeof t.errors] ?? t.errors.other);
    } catch {
      setError(t.errors.other);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <Card className="mt-6 flex flex-col items-center gap-3 text-center">
        <CheckCircle2 className="size-10 text-primary" aria-hidden />
        <p className="font-medium">{sent === "city" ? t.thanksCity : t.thanks}</p>
        <Button variant="secondary" onClick={() => setSent(null)}>
          {t.another}
        </Button>
      </Card>
    );
  }

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
      <p className="text-sm text-muted">{t.intro}</p>

      <div className="grid grid-cols-2 gap-2" role="radiogroup">
        {FEEDBACK_KINDS.map((k) => {
          const Icon = ICONS[k];
          const active = k === kind;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setKind(k)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition ${
                active ? "border-primary bg-primary-soft text-primary" : "border-border bg-surface hover:bg-primary-soft"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {t.kinds[k]}
            </button>
          );
        })}
      </div>

      <Card className="flex flex-col gap-4">
        {kind === "city" && (
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t.city}
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t.cityPlaceholder}
              maxLength={FEEDBACK_LIMITS.city}
              autoComplete="address-level2"
              autoFocus
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {kind === "city" ? t.messageOptional : t.message}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.messagePlaceholder}
            maxLength={FEEDBACK_LIMITS.message}
            rows={kind === "city" ? 3 : 6}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-base text-text outline-none transition focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {t.email}
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={FEEDBACK_LIMITS.email}
            autoComplete="email"
            placeholder="name@example.com"
          />
        </label>

        {/* Honeypot: hidden from people, bots fill it in */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="hidden"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button type="submit" disabled={busy}>
          {busy ? t.sending : t.send}
        </Button>
      </Card>
    </form>
  );
}
