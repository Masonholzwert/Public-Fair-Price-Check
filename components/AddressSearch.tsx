"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, Search } from "lucide-react";
import { useLocale } from "next-intl";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useCity } from "@/components/CityProvider";
import { arrangeSuggestions, loadTownBorder, type AddressScope } from "@/lib/townBorder";

type Result = { label: string; lat: number; lng: number };

// Turns one geocoding result into { label, lat, lng }.
// Accepts the common field names a geocoding provider may use.
function toResult(r: Record<string, unknown>): Result | null {
  const lat = Number(r.lat ?? r.latitude);
  const lng = Number(r.lng ?? r.lon ?? r.longitude);
  const label = String(r.label ?? r.name ?? r.displayName ?? r.display_name ?? "");
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !label) return null;
  return { label, lat, lng };
}

/**
 * Address search: type an address, pick a suggestion, get its coordinates.
 * scope "town" (default): only addresses inside the selected town's border.
 * scope "anywhere": all of Germany, the town's own addresses first.
 */
export default function AddressSearch({
  placeholder,
  buttonLabel,
  noResultsLabel,
  onSelect,
  scope = "town",
}: {
  placeholder: string;
  buttonLabel: string;
  noResultsLabel: string;
  onSelect: (lat: number, lng: number, label: string) => void;
  scope?: AddressScope;
}) {
  const locale = useLocale();
  const { city } = useCity();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);

  const skipNextSearch = useRef(false); // true right after picking a suggestion
  const requestId = useRef(0);          // to ignore old, slow answers
  const inputRef = useRef<HTMLInputElement>(null);

  // Asks the server for addresses matching the text
  const search = useCallback(
    async (q: string) => {
      const id = ++requestId.current;
      setSearching(true);
      try {
        // Ask for more than we show: some get dropped by the town border
        const [res, border] = await Promise.all([
          fetch(
            `/api/geocode?q=${encodeURIComponent(q)}&lang=${locale}&city=${city.id}&scope=${scope}&limit=12`
          ),
          loadTownBorder(city.id),
        ]);
        const data = await res.json();
        const list = Array.isArray(data.results) ? data.results : [];
        if (id !== requestId.current) return; // a newer search is running
        const valid = list
          .map(toResult)
          .filter((r: Result | null): r is Result => r !== null);
        setResults(arrangeSuggestions(valid, scope, city, border));
      } catch {
        if (id === requestId.current) setResults([]);
      } finally {
        if (id === requestId.current) {
          setSearching(false);
          setSearched(true);
        }
      }
    },
    [locale, city, scope]
  );

  // Search automatically while typing (300 ms after the last key press)
  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false;
      return;
    }
    const q = query.trim();
    if (q.length < 3) return;
    const timer = setTimeout(() => search(q), 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  // The Search button / Enter key still works too
  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 3) return;
    search(q);
  }

  function choose(r: Result) {
    skipNextSearch.current = true; // don't search again for the chosen label
    requestId.current++;           // and ignore a search still on its way
    setSearching(false);
    inputRef.current?.blur();      // hides the phone keyboard
    setQuery(r.label);
    setResults([]);
    setSearched(false);
    onSelect(r.lat, r.lng, r.label);
  }

  // Only show suggestions while at least 3 letters are typed
  const typedEnough = query.trim().length >= 3;
  const showList = typedEnough && results.length > 0;
  const showNoResults = typedEnough && searched && !searching && results.length === 0;

  return (
    <div className="relative flex flex-col gap-2">
      <form
        onSubmit={onSubmit}
        className="flex w-full items-center gap-2 rounded-card border border-border bg-surface p-2 shadow-sm"
      >
        <Search className="ml-2 size-5 shrink-0 text-muted" aria-hidden />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setResults([]); // Esc closes the list
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className="border-0 bg-transparent px-1 py-2 focus:border-0"
        />
        <Button type="submit" disabled={searching} className="shrink-0">
          {buttonLabel}
        </Button>
      </form>

      {/* Suggestion dropdown, floats over the content below */}
      {showList && (
        <ul className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          {results.map((r) => (
            <li key={`${r.lat},${r.lng}`}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(r)}
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm hover:bg-primary-soft"
              >
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      {showNoResults && <p className="text-sm text-muted">{noResultsLabel}</p>}
    </div>
  );
}