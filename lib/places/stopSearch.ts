// Ranking for the destination field of the route search: how well a stop or
// town matches the typed words first, distance only breaks ties
// (Mason: "the to should be anywhere but make the list more adapt to the search word").

export const foldText = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss");

const words = (s: string) => foldText(s).split(/[^a-z0-9]+/).filter(Boolean);

export const queryWords = (q: string): string[] => words(q);

// Short forms people type, as they are written out in station names
const SHORT: Record<string, string[]> = {
  hbf: ["hauptbahnhof", "hbf"],
  bf: ["bahnhof", "bf"],
  bhf: ["bahnhof", "bhf"],
  str: ["strasse", "str"],
};

/**
 * Score of a stop (name + its town) for the typed words, or null when not
 * every word matches. Every word must start a word of the stop name or of
 * its town ("frankf west" → "Frankfurt (Main) West"). Words found in the
 * stop name itself count more than words only found in the town.
 */
export function matchScore(
  q: string[],
  name: string,
  town: string,
  isTrain = false
): number | null {
  if (q.length === 0) return 0;
  const own = words(name);
  const all = [...own, ...words(town)];
  let score = 0;
  for (const typed of q) {
    const forms = SHORT[typed] ?? [typed];
    if (forms.some((w) => own.includes(w))) score += 3;
    else if (forms.some((w) => own.some((x) => x.startsWith(w)))) score += 2;
    else if (forms.some((w) => all.some((x) => x.startsWith(w)))) score += 1;
    else if (typed.length >= 3 && foldText(name).includes(typed)) score += 0.5;
    else return null;
  }
  // Same match: a station beats a bus stop
  if (isTrain) score += 0.5;
  return score;
}
