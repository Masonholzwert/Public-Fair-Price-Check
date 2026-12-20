// Stops of a town: built from OpenStreetMap by scripts/stops/build.py (GitHub
// Actions) into public/stops/<cityId>.json, named here like RMV/DB timetables.

import type { TownStop } from "./types";

export const normStop = (s: string): string =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Timetable-style name, like RMV and DB print them: "<Town>-<Part> <Stop>",
 * or "<Town> <Stop>" in the main part. Names that already carry the town are
 * kept (exported for tests).
 */
export function timetableName(raw: string, town: string, part?: string): string {
  const t = normStop(town);
  const n = normStop(raw);
  // Already carries the town: "Niddatal-Assenheim Bahnhof", "Frankfurt (Main) Konstablerwache"
  const core = t.split(" ").filter((w) => w.length >= 4 && !["main", "oder", "hohe", "rhein"].includes(w));
  const head = n.split(" ").slice(0, 2);
  if (n.startsWith(t) || core.some((w) => head.includes(w))) return raw;
  let rest = raw;
  let prefix = town;
  if (part && normStop(part) !== t) {
    prefix = `${town}-${part}`;
    if (n.startsWith(normStop(part))) rest = raw.slice(part.length).replace(/^[\s,-]+/, "");
  }
  return rest ? `${prefix} ${rest}` : prefix;
}


/** File written by scripts/stops/build.py: [name, part, kind, lat, lng] per stop. */
export type TownStopsFile = {
  town: string;
  stops: [string, string, TownStop["kind"], number, number][];
};

/** Timetable names, one entry per name, trains first (exported for tests). */
export function townStopsFromFile(file: TownStopsFile): TownStop[] {
  const byName = new Map<string, TownStop>();
  for (const [raw, part, kind, lat, lng] of file.stops) {
    // DB station names are official already ("Assenheim (Oberhess)")
    const name = kind === "train" ? raw : timetableName(raw, file.town, part || undefined);
    const key = normStop(name);
    const known = byName.get(key);
    if (!known || (known.kind !== "train" && kind === "train")) {
      byName.set(key, { name, part: part || undefined, kind, lat, lng });
    }
  }
  const order = { train: 0, tram: 1, bus: 2 };
  return [...byName.values()].sort(
    (a, b) => order[a.kind] - order[b.kind] || a.name.localeCompare(b.name, "de")
  );
}
