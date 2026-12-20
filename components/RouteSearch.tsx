"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  Route as RouteIcon,
  Bus,
  MapPin,
  TrainFront,
  TramFront,
} from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import {
  pickableCities,
  searchCitiesNear,
  type City,
} from "@/lib/cities";
import { DEUTSCHLANDTICKET_PRICE, tripPriceHint } from "@/lib/data/transit";
import { bahnUrl, googleMapsTransitUrl, type RouteEnd } from "@/lib/routeLinks";
import type { TownStop } from "@/lib/places/types";
import { townStopsFromFile, type TownStopsFile } from "@/lib/places/stopNames";
import { foldText, matchScore, queryWords } from "@/lib/places/stopSearch";
import type { TransitRoute } from "@/lib/transitRoutes";
import { routePrice } from "@/lib/routeVisual";
import { DticketChip, PriceTag, RouteBar, RouteTimeline } from "@/components/RouteVisual";
import { useIsMacApp } from "@/lib/client/macApp";

type Lang = "de" | "en";

/** Start or destination: a town, and in it one exact stop (or none = the whole town). */
type End = { city: City; stop: TownStop | null };

/** What the API gets: the stop's coordinates, or the town id. */
const endParam = (e: End) =>
  e.stop ? `${e.stop.lat.toFixed(6)},${e.stop.lng.toFixed(6)}` : e.city.id;

const endLink = (e: End): RouteEnd =>
  e.stop
    ? { label: e.stop.name, lat: e.stop.lat, lng: e.stop.lng, exact: true }
    : { label: e.city.name.de, ...e.city.center, exact: false };

/** Reads a trip handed over in the URL (from the taxi check); null if none. */
function tripFromUrl(search: string, start: City, cities: City[]): { from: End; to: End } | null {
  const q = new URLSearchParams(search);
  const point = (key: string): TownStop | null => {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(q.get(key) ?? "");
    if (!m) return null;
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    // Germany only, like the API
    if (lat < 47 || lat > 55.2 || lng < 5.5 || lng > 15.5) return null;
    const name = (q.get(`${key}Name`) ?? "").slice(0, 120).trim() || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    return { name, kind: "bus", lat, lng };
  };
  const a = point("from");
  const b = point("to");
  if (!a || !b) return null;
  let near = start;
  let best = Infinity;
  for (const c of cities) {
    const km = kmBetween(b, c.center);
    if (km < best) [near, best] = [c, km];
  }
  return { from: { city: start, stop: a }, to: { city: near, stop: b } };
}

const StopIcon = ({ kind }: { kind: TownStop["kind"] }) => {
  const Icon = kind === "bus" ? Bus : kind === "tram" ? TramFront : TrainFront;
  return <Icon className="size-4 shrink-0 text-primary" aria-hidden />;
};

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss");

// Stops of a town: a static file built from OpenStreetMap (public/stops),
// loaded once per page visit.
const stopsCache = new Map<string, Promise<TownStop[]>>();
function loadStops(cityId: string): Promise<TownStop[]> {
  let p = stopsCache.get(cityId);
  if (!p) {
    p = fetch(`/stops/${encodeURIComponent(cityId)}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((file: TownStopsFile) => townStopsFromFile(file));
    p.catch(() => stopsCache.delete(cityId)); // try again next time
    stopsCache.set(cityId, p);
  }
  return p;
}

function useTownStops(cityId: string | null, active: boolean) {
  const [state, setState] = useState<{
    id: string;
    stops: TownStop[] | null;
    failed: boolean;
  } | null>(null);
  useEffect(() => {
    if (!cityId || !active) return;
    let live = true;
    loadStops(cityId).then(
      (stops) => live && setState({ id: cityId, stops, failed: false }),
      () => live && setState({ id: cityId, stops: null, failed: true }),
    );
    return () => {
      live = false;
    };
  }, [cityId, active]);
  if (!cityId || state?.id !== cityId) return { stops: null, failed: false };
  return state;
}

const listClass =
  "absolute z-20 mt-1 max-h-[26rem] w-full overflow-y-auto rounded-xl border border-border bg-white shadow-card";
const rowClass =
  "flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-primary/10";
const noteClass = "px-3 py-2 text-sm text-muted";

/**
 * Picks one stop inside ONE town: every bus stop and station within the
 * town's real boundary, with timetable names, and nothing outside it.
 */
function StopField({
  label,
  city,
  value,
  onChange,
  lang,
}: {
  label: string;
  city: City;
  value: TownStop | null;
  onChange: (s: TownStop | null) => void;
  lang: Lang;
}) {
  const t = useTranslations("transit.route");
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const query = fold(useDeferredValue(text).trim());
  const { stops, failed } = useTownStops(city.id, open || value !== null);
  const whole = t("wholeTown", { city: city.name[lang] });

  const shown = (stops ?? []).filter(
    (s) => !query || fold(s.name).includes(query) || fold(s.part ?? "").includes(query),
  );
  const pick = (s: TownStop | null) => {
    onChange(s);
    setText("");
    setOpen(false);
  };

  return (
    <label className="relative block">
      <span className="text-xs font-medium text-muted">{label}</span>
      <input
        value={open ? text : value ? value.name : whole}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          setText("");
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={t("stopPlaceholder", { city: city.name[lang] })}
        className="mt-1 w-full rounded-xl border border-border bg-white/70 px-3 py-2"
        autoComplete="off"
      />
      {open && (
        <ul className={listClass}>
          <li className="px-3 pb-1 pt-2 text-xs font-medium text-muted">
            {stops
              ? t("stopsIn", { city: city.name[lang], count: stops.length })
              : t("stations", { city: city.name[lang] })}
          </li>
          {!query && (
            <li>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(null)}
                className={rowClass}
              >
                <MapPin className="size-4 shrink-0 text-muted" aria-hidden />
                <span className="flex-1">{whole}</span>
              </button>
            </li>
          )}
          {!stops && !failed && <li className={noteClass}>{t("stopsLoading")}</li>}
          {failed && <li className={noteClass}>{t("stopsFailed")}</li>}
          {stops && shown.length === 0 && (
            <li className={noteClass}>{t("stopsNone", { city: city.name[lang] })}</li>
          )}
          {shown.map((s) => (
            <li key={`${s.name}|${s.lat},${s.lng}`}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(s)}
                className={rowClass}
              >
                <StopIcon kind={s.kind} />
                <span className="flex-1">{s.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </label>
  );
}

const kmBetween = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const dLat = (a.lat - b.lat) * 111;
  const dLng = (a.lng - b.lng) * 111 * Math.cos((a.lat * Math.PI) / 180);
  return Math.sqrt(dLat * dLat + dLng * dLng);
};

/** Towns whose stops the destination list loads: the nearest ones around the start. */
const NEARBY_KM = 30;
const NEARBY_MAX = 40;

type Hit =
  | { kind: "stop"; stop: TownStop; city: City; km: number }
  | { kind: "town"; city: City; km: number };

/** Stops of the towns around the start (static files, loaded once each). */
function useNearbyStops(cities: City[], origin: { lat: number; lng: number }, active: boolean) {
  const [state, setState] = useState<{ key: string; list: { stop: TownStop; city: City }[] } | null>(null);
  const key = `${origin.lat.toFixed(3)},${origin.lng.toFixed(3)}`;
  useEffect(() => {
    if (!active) return;
    let live = true;
    const near = cities
      .map((c) => ({ c, km: kmBetween(origin, c.center) }))
      .filter((x) => x.km <= NEARBY_KM)
      .sort((a, b) => a.km - b.km)
      .slice(0, NEARBY_MAX);
    Promise.all(
      near.map(({ c }) =>
        loadStops(c.id).then(
          (stops) => stops.map((stop) => ({ stop, city: c })),
          () => [], // a town without a stop file: skip it
        ),
      ),
    ).then((parts) => live && setState({ key, list: parts.flat() }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, active, cities]);
  return state?.key === key ? state.list : null;
}

// Every train and tram station of Germany (one static file, ~150 KB zipped).
let stationsPromise: Promise<{ stop: TownStop; cityId: string }[]> | null = null;
function loadStations() {
  if (!stationsPromise) {
    stationsPromise = fetch("/stops/_stations.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((rows: [string, string, TownStop["kind"], number, number][]) =>
        rows.map(([name, cityId, kind, lat, lng]) => ({ stop: { name, kind, lat, lng }, cityId })),
      );
    stationsPromise.catch(() => (stationsPromise = null));
  }
  return stationsPromise;
}

/** Towns the typed words point at ("frankfurt konsta" → Frankfurt): their bus stops get searched too. */
function townsNamed(cities: City[], q: string[]): City[] {
  const long = q.filter((w) => w.length >= 3);
  if (long.length === 0) return [];
  return cities
    .filter((c) => queryWords(c.name.de).some((tw) => long.some((w) => tw.startsWith(w))))
    .sort((a, b) => (b.population ?? 0) - (a.population ?? 0))
    .slice(0, 2);
}

/**
 * Destination: any station, stop or town in Germany. The list follows the
 * typed words (best match first, distance breaks ties); with nothing typed
 * it shows the stops around the start, nearest first.
 */
function DestinationField({
  label,
  value,
  onChange,
  cities,
  origin,
  exclude,
  lang,
}: {
  label: string;
  value: End | null;
  onChange: (e: End | null) => void;
  cities: City[];
  origin: { lat: number; lng: number };
  /** The start stop: not offered as destination */
  exclude: TownStop | null;
  lang: Lang;
}) {
  const t = useTranslations("transit.route");
  const format = useFormatter();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const raw = useDeferredValue(text).trim();
  const q = queryWords(raw);
  const nearby = useNearbyStops(cities, origin, open);

  const byId = useMemo(() => new Map(cities.map((c) => [c.id, c])), [cities]);
  const [stations, setStations] = useState<{ stop: TownStop; city: City }[] | null>(null);
  const [named, setNamed] = useState<{ key: string; list: { stop: TownStop; city: City }[] }>({
    key: "",
    list: [],
  });
  const typing = open && raw.length >= 2;
  useEffect(() => {
    if (!typing || stations) return;
    let live = true;
    loadStations().then(
      (rows) =>
        live &&
        setStations(
          rows.flatMap(({ stop, cityId }) => {
            const city = byId.get(cityId);
            return city ? [{ stop, city }] : [];
          }),
        ),
      () => live && setStations([]),
    );
    return () => {
      live = false;
    };
  }, [typing, stations, byId]);
  const towns = typing ? townsNamed(cities, q) : [];
  const townKey = towns.map((c) => c.id).join(",");
  useEffect(() => {
    if (!townKey) return;
    let live = true;
    const list = townKey.split(",").map((id) => byId.get(id)!);
    Promise.all(
      list.map((c) =>
        loadStops(c.id).then(
          (stops) => stops.map((stop) => ({ stop, city: c })),
          () => [],
        ),
      ),
    ).then((parts) => live && setNamed({ key: townKey, list: parts.flat() }));
    return () => {
      live = false;
    };
  }, [townKey, byId]);

  const seen = new Set<string>();
  const hits: (Hit & { score: number })[] = [];
  const addStop = (stop: TownStop, city: City) => {
    if (exclude && stop.lat === exclude.lat && stop.lng === exclude.lng) return;
    const key = `${city.id}|${foldText(stop.name)}`;
    if (seen.has(key)) return;
    // The same station twice (e.g. tram and train stop of "Konstablerwache")
    const f = foldText(stop.name);
    const twin = hits.some(
      (h) =>
        h.kind === "stop" &&
        h.city.id === city.id &&
        kmBetween(h.stop, stop) < 0.3 &&
        (foldText(h.stop.name).endsWith(f) || f.endsWith(foldText(h.stop.name))),
    );
    if (twin) return;
    const score = matchScore(q, stop.name, city.name.de, stop.kind === "train");
    if (score === null) return;
    seen.add(key);
    hits.push({ kind: "stop", stop, city, km: kmBetween(origin, stop), score });
  };
  for (const { stop, city } of nearby ?? []) addStop(stop, city);
  if (typing) {
    for (const { stop, city } of named.key === townKey ? named.list : []) addStop(stop, city);
    for (const { stop, city } of stations ?? []) addStop(stop, city);
    for (const c of searchCitiesNear(cities, raw, origin, 6)) {
      const score = matchScore(q, c.name.de, "");
      if (score !== null) hits.push({ kind: "town", city: c, km: kmBetween(origin, c.center), score });
    }
  }
  // Match first; distance pulls nearby stops up a little (a "Schule" 2 km away
  // before a "Schulzentrum" 50 km away), and decides between equal matches.
  const rank = (h: { score: number; km: number }) => h.score - 0.5 * Math.log10(1 + h.km);
  hits.sort((a, b) => rank(b) - rank(a) || a.km - b.km);
  const shown = hits.slice(0, 40);
  const loading = open && (!nearby || (typing && !stations));

  const label_ = (e: End) => (e.stop ? e.stop.name : t("wholeTown", { city: e.city.name[lang] }));
  const km = (v: number) =>
    v < 1
      ? `${format.number(Math.round((v * 1000) / 50) * 50)} m`
      : `${format.number(v, { maximumFractionDigits: v < 10 ? 1 : 0 })} km`;
  const pick = (e: End) => {
    onChange(e);
    setText("");
    setOpen(false);
  };

  return (
    <label className="relative block">
      <span className="text-xs font-medium text-muted">{label}</span>
      <input
        value={open ? text : value ? label_(value) : ""}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          setText("");
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={t("destPlaceholder")}
        className="mt-1 w-full rounded-xl border border-border bg-white/70 px-3 py-2"
        autoComplete="off"
      />
      {open && (
        <ul className={listClass}>
          <li className="px-3 pb-1 pt-2 text-xs font-medium text-muted">
            {typing ? t("destBest") : t("destNearest")}
          </li>
          {shown.length === 0 && (
            <li className={noteClass}>{loading ? t("stopsLoading") : t("destNone")}</li>
          )}
          {shown.map((h) => (
            <li key={h.kind === "stop" ? `s|${h.city.id}|${h.stop.name}` : `t|${h.city.id}`}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  pick(h.kind === "stop" ? { city: h.city, stop: h.stop } : { city: h.city, stop: null })
                }
                className={rowClass}
              >
                {h.kind === "stop" ? (
                  <StopIcon kind={h.stop.kind} />
                ) : (
                  <MapPin className="size-4 shrink-0 text-muted" aria-hidden />
                )}
                <span className="flex-1">
                  {h.kind === "stop" ? h.stop.name : t("wholeTown", { city: h.city.name[lang] })}
                  {h.kind === "stop" && !foldText(h.stop.name).includes(foldText(h.city.name.de).split(" ")[0]) && (
                    <span className="text-muted">, {h.city.name[lang]}</span>
                  )}
                </span>
                <span className="shrink-0 text-xs text-muted">{km(h.km)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </label>
  );
}

/** Exact station where the first ride starts and the last one ends. */
function RideStations({ route }: { route: TransitRoute }) {
  const t = useTranslations("transit.route");
  const rides = route.legs.filter((l) => l.mode === "transit");
  const board = rides[0]?.fromStop;
  const exit = rides[rides.length - 1]?.toStop;
  if (!board && !exit) return null;
  return (
    <p className="mt-1 flex items-start gap-1 text-sm">
      <TrainFront className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <span>
        {board && t("boardAt", { stop: board })}
        {board && exit && " · "}
        {exit && t("exitAt", { stop: exit })}
      </span>
    </p>
  );
}

export default function RouteSearch({ start }: { start: City }) {
  const t = useTranslations("transit.route");
  const format = useFormatter();
  const lang = useLocale() as Lang;
  const cities = pickableCities(useIsMacApp());

  // Start: always the selected town (change it with the city picker at the top).
  const [fromStop, setFromStop] = useState<{ cityId: string; stop: TownStop | null }>({
    cityId: start.id,
    stop: null,
  });
  const from: End = {
    city: start,
    stop: fromStop.cityId === start.id ? fromStop.stop : null,
  };
  const [toCity, setToCity] = useState<City | null>(null);
  const [toStop, setToStop] = useState<TownStop | null>(null);
  const to: End | null = toCity ? { city: toCity, stop: toStop } : null;

  const [state, setState] = useState<
    | { s: "idle" }
    | { s: "loading" }
    | { s: "done"; routes: TransitRoute[]; from: End; to: End }
    | { s: "error"; code: string; from: End; to: End }
  >({ s: "idle" });

  const eur = (v: number) =>
    format.number(v, { style: "currency", currency: "EUR" });
  const time = (iso?: string) =>
    iso
      ? format.dateTime(new Date(iso), { hour: "2-digit", minute: "2-digit" })
      : "–";

  const same = !to || endParam(from) === endParam(to);
  const fromNow = from;
  const toNow = to;

  async function search(from: End = fromNow, to: End | null = toNow) {
    if (!to || endParam(from) === endParam(to)) return;
    setState({ s: "loading" });
    try {
      const res = await fetch(
        `/api/transit-route?from=${endParam(from)}&to=${endParam(to)}&lang=${lang}`,
      );
      const json = await res.json();
      if (!res.ok)
        setState({ s: "error", code: json.error ?? "upstream_failed", from, to });
      else setState({ s: "done", routes: json.routes ?? [], from, to });
    } catch {
      setState({ s: "error", code: "upstream_failed", from, to });
    }
  }

  // Opened from the taxi check (/transit?from=lat,lng&fromName=…&to=…&toName=…):
  // fill in both addresses and search right away.
  useEffect(() => {
    const trip = tripFromUrl(window.location.search, start, cities);
    if (!trip) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the link
    setFromStop({ cityId: start.id, stop: trip.from.stop });
    setToCity(trip.to.city);
    setToStop(trip.to.stop);
    document.getElementById("route-search")?.scrollIntoView({ behavior: "smooth", block: "start" });
    void search(trip.from, trip.to);
    // only once per page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = state.s === "done" || state.s === "error" ? state : null;
  const hint = shown ? tripPriceHint(shown.from.city.id, shown.to.city.id) : null;

  return (
    <div id="route-search" className="glass scroll-mt-20 rounded-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-semibold">
        <RouteIcon className="size-5 text-primary" aria-hidden />
        {t("title")}
      </p>
      <p className="mt-1 text-sm text-muted">{t("intro")}</p>

      <div className="mt-3 grid gap-2">
        <StopField
          key={start.id}
          label={t("fromStop", { city: start.name[lang] })}
          city={start}
          value={from.stop}
          onChange={(stop) => setFromStop({ cityId: start.id, stop })}
          lang={lang}
        />
        <DestinationField
          label={t("to")}
          value={to}
          onChange={(e) => {
            setToCity(e?.city ?? null);
            setToStop(e?.stop ?? null);
          }}
          cities={cities}
          origin={from.stop ?? start.center}
          exclude={from.stop}
          lang={lang}
        />
        <button
          type="button"
          onClick={() => search()}
          disabled={same || state.s === "loading"}
          className="mt-1 rounded-xl bg-primary px-4 py-2 font-medium text-white disabled:opacity-50"
        >
          {state.s === "loading" ? t("searching") : t("search")}
        </button>
      </div>

      {shown && (
        <div className="mt-4 space-y-3">
          {state.s === "done" && state.routes.length === 0 && (
            <p className="text-sm text-muted">{t("none")}</p>
          )}
          {state.s === "error" && (
            <p className="text-sm text-muted">
              {state.code === "rate_limited" ? t("rateLimited") : t("error")}
            </p>
          )}
          {state.s === "done" &&
            state.routes.map((r, i) => (
              <details
                key={i}
                className="rounded-xl border border-border bg-white/60 p-3"
              >
                <summary className="cursor-pointer list-none">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      {time(r.dep)} – {time(r.arr)}
                    </span>
                    <PriceTag price={routePrice(r, hint)} />
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {t("summary", {
                      minutes: r.minutes,
                      transfers: r.transfers,
                    })}
                  </p>
                  <RideStations route={r} />
                  <RouteBar route={r} />
                  <DticketChip route={r} />
                </summary>
                <RouteTimeline route={r} time={time} />
              </details>
            ))}

          {hint && (
            <div className="rounded-xl bg-primary/5 p-3 text-sm">
              {hint.kind === "sameNetwork" && (
                <p>
                  {t("hintSameNetwork", { network: hint.network })}
                  {hint.range &&
                    " " +
                      t("hintRange", {
                        min: eur(hint.range[0]),
                        max: eur(hint.range[1]),
                      })}
                </p>
              )}
              {hint.kind === "sameCity" && (
                <p>{t("hintSameNetwork", { network: hint.network })}</p>
              )}
              {hint.kind === "crossNetwork" && <p>{t("hintCross")}</p>}
              <p className="mt-1 text-muted">
                {t("hintDticket", { price: eur(DEUTSCHLANDTICKET_PRICE) })}
              </p>
              {(hint.kind === "sameNetwork" || hint.kind === "sameCity") && (
                <a
                  href={hint.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-primary underline"
                >
                  {t("networkPrices", { network: hint.network })}
                </a>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3 text-sm">
            <a
              href={googleMapsTransitUrl(endLink(shown.from), endLink(shown.to))}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              {t("openMaps")}
            </a>
            <a
              href={bahnUrl(endLink(shown.from), endLink(shown.to))}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline"
            >
              {t("openBahn")}
            </a>
          </div>
          {state.s === "done" && state.routes.length > 0 && (
            <p className="text-xs text-muted">{t("source")}</p>
          )}
        </div>
      )}
    </div>
  );
}
