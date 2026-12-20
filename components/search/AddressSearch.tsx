"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin, Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";

export type SelectedLocation = {
  lat: number;
  lng: number;
  label: string;
};

type AddressResult = SelectedLocation;

const DEBOUNCE_MS = 300;
const MIN_CHARS = 3;

export default function AddressSearch({
  initialQuery,
  onSelect,
}: {
  initialQuery?: string;
  onSelect: (location: SelectedLocation) => void;
}) {
  const t = useTranslations("search");
  const tCommon = useTranslations("common");
  const locale = useLocale();

  const [query, setQuery] = useState(initialQuery ?? "");
  const [results, setResults] = useState<AddressResult[] | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  // Suggestions only update for the latest keystroke; older responses are dropped.
  const requestSeq = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  function onQueryChange(value: string) {
    setQuery(value);
    // Below the threshold there is nothing to suggest.
    if (value.trim().length < MIN_CHARS) {
      setResults(null);
      setOpen(false);
    }
  }

  useEffect(() => {
    const q = query.trim();
    if (q.length < MIN_CHARS) return;

    const seq = ++requestSeq.current;
    const timer = setTimeout(async () => {
      setPending(true);
      try {
        const res = await fetch(
          `/api/geocode?q=${encodeURIComponent(q)}&lang=${locale}`
        );
        if (!res.ok) throw new Error(`geocode failed (${res.status})`);
        const data = await res.json();
        if (seq === requestSeq.current) {
          setResults(data.results);
          setOpen(true);
          setError(null);
        }
      } catch {
        if (seq === requestSeq.current) setError(tCommon("error"));
      } finally {
        if (seq === requestSeq.current) setPending(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query, locale, tCommon]);

  // Close the suggestion list when tapping elsewhere.
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function choose(r: AddressResult) {
    setQuery(r.label);
    setOpen(false);
    setError(null);
    onSelect(r);
  }

  // GPS is only requested after the user confirms the explanation (DSGVO).
  function requestLocation() {
    if (!navigator.geolocation) {
      setError(t("geoError"));
      setConsentOpen(false);
      return;
    }
    setPending(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPending(false);
        setConsentOpen(false);
        choose({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: t("myLocation"),
        });
      },
      () => {
        setPending(false);
        setError(t("geoError"));
      },
      { timeout: 10000 }
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div ref={containerRef} className="relative">
        <div className="flex items-center gap-2 rounded-card border border-border bg-surface p-2 shadow-sm">
          <Search className="ml-2 size-5 shrink-0 text-muted" aria-hidden />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => results && setOpen(true)}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className="border-0 bg-transparent px-1 py-2 focus:border-0"
          />
          <Button
            type="button"
            variant="secondary"
            className="shrink-0"
            onClick={() => setConsentOpen((v) => !v)}
            aria-label={t("useLocation")}
          >
            <LocateFixed className="size-4" aria-hidden />
            <span className="hidden sm:inline">{t("useLocation")}</span>
          </Button>
        </div>

        {open && results && (
          <ul className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-card border border-border bg-surface shadow-md">
            {results.length === 0 && (
              <li className="px-4 py-3 text-sm text-muted">{t("noResults")}</li>
            )}
            {results.map((r, i) => (
              <li key={`${r.lat}-${r.lng}-${i}`}>
                <button
                  onClick={() => choose(r)}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-primary-soft"
                >
                  <MapPin className="size-4 shrink-0 text-muted" aria-hidden />
                  {r.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {query.trim().length > 0 && query.trim().length < MIN_CHARS && (
        <p className="text-xs text-muted">{t("minChars")}</p>
      )}
      {pending && <p className="text-xs text-muted">{tCommon("loading")}</p>}
      {error && (
        <p className="rounded-xl border border-above-normal/40 bg-above-normal/10 p-3 text-sm text-above-normal">
          {error}
        </p>
      )}

      {consentOpen && (
        <Card>
          <h2 className="font-semibold">{t("consentTitle")}</h2>
          <p className="mt-1 text-sm text-muted">{t("consentBody")}</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button onClick={requestLocation} disabled={pending}>
              <MapPin className="size-4" aria-hidden />
              {pending ? tCommon("loading") : t("consentAccept")}
            </Button>
            <Button variant="secondary" onClick={() => setConsentOpen(false)}>
              {t("consentCancel")}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
