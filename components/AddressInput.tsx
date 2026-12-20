"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { useLocale } from "next-intl";
import { fieldCls } from "@/components/ui/Input";
import { useCity } from "@/components/CityProvider";
import { arrangeSuggestions, loadTownBorder, type AddressScope } from "@/lib/townBorder";

export type Suggestion = { label: string; lat: number; lng: number };

/**
 * Text field with address suggestions while typing.
 * scope "town" (default): only addresses inside the selected town's border.
 * scope "anywhere": all of Germany, the town's own addresses first.
 */
export default function AddressInput({
  value,
  onChange,
  onPick,
  placeholder,
  required,
  scope = "town",
}: {
  value: string;
  onChange: (value: string) => void;
  /** Called with the suggestion the user picked (its exact coordinates). */
  onPick?: (s: Suggestion) => void;
  placeholder?: string;
  required?: boolean;
  scope?: AddressScope;
}) {
  const locale = useLocale();
  const { city } = useCity();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Text of the suggestion just picked: no new list for it (otherwise the
  // list pops up again on phones right after tapping a place).
  const pickedRef = useRef<string | null>(null);

  // Ask for suggestions 300 ms after typing stops (fewer requests).
  useEffect(() => {
    const q = value.trim();
    let cancelled = false;
    if (pickedRef.current !== null && value === pickedRef.current) {
      setSuggestions([]);
      return;
    }
    pickedRef.current = null;
    const timer = setTimeout(async () => {
      if (q.length < 3) {
        setSuggestions([]);
        return;
      }
      try {
        // Ask for more than we show: some get dropped by the town border
        const [res, border] = await Promise.all([
          fetch(
            `/api/geocode?q=${encodeURIComponent(q)}&lang=${locale}&city=${city.id}&scope=${scope}&limit=12`
          ),
          loadTownBorder(city.id),
        ]);
        const data = await res.json();
        const list: Suggestion[] = Array.isArray(data.results) ? data.results : [];
        if (!cancelled) setSuggestions(arrangeSuggestions(list, scope, city, border));
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, locale, city, scope]);

  // Close the list when clicking outside the field.
  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div ref={boxRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        // Close when leaving the field (a short delay lets a tap on a suggestion land first)
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder={placeholder}
        aria-label={placeholder}
        required={required}
        autoComplete="off"
        className={fieldCls}
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 z-20 mt-1 overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          {suggestions.map((s) => (
            <li key={`${s.lat},${s.lng}`}>
              <button
                type="button"
                // Keep the field from losing focus before the tap is handled
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  pickedRef.current = s.label;
                  onChange(s.label);
                  onPick?.(s);
                  setSuggestions([]);
                  setOpen(false);
                  inputRef.current?.blur(); // hides the phone keyboard too
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-primary-soft"
              >
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}