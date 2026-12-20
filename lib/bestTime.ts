// "Best time to fuel" from REAL recorded prices of one station (Premium).
// Pure function, no network: easy to test (lib/bestTime.test.ts).
//
// Idea: prices in Germany move several times a day in a pattern that repeats.
// For every day we subtract that day's cheapest price, then average per hour.
// Result: "how many cents above the day's low is this hour, usually".

export type PricePoint = { at: string | Date; price: number };

export type BestTime = {
  /** Days with data that were used */
  days: number;
  /** 24 values (0–23 h, German time): cents above the day's low, or null = no data */
  hours: (number | null)[];
  /** Cheapest window, e.g. 19 → 21 means 19:00–21:59 */
  cheapFrom: number;
  cheapTo: number;
  /** Most expensive hour */
  priceyHour: number;
  /** Cents between the priciest and the cheapest hour */
  spreadCt: number;
  /** Hour now (German time) and what to do */
  nowHour: number;
  advice: "now" | "wait" | "ok";
  /** With advice "wait": the hour it usually gets cheaper (today) */
  waitUntil: number | null;
  /** With advice "wait": about how many cents cheaper */
  waitSavesCt: number | null;
};

const MIN_DAYS = 3;

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

/** German date ("2026-12-12") and hour (0–23) of a moment */
export function berlinDayHour(d: Date): { day: string; hour: number } {
  const parts = Object.fromEntries(fmt.formatToParts(d).map((p) => [p.type, p.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) % 24 };
}

export function computeBestTime(points: PricePoint[], now = new Date()): BestTime | null {
  // day → hour → prices
  const byDay = new Map<string, Map<number, number[]>>();
  for (const p of points) {
    if (!(p.price > 0)) continue;
    const { day, hour } = berlinDayHour(new Date(p.at));
    let hours = byDay.get(day);
    if (!hours) byDay.set(day, (hours = new Map()));
    const list = hours.get(hour) ?? [];
    list.push(p.price);
    hours.set(hour, list);
  }

  const sums = new Array<number>(24).fill(0);
  const counts = new Array<number>(24).fill(0);
  let days = 0;
  for (const hours of byDay.values()) {
    if (hours.size < 8) continue; // a day with only a few readings tells us little
    days++;
    const hourAvg = new Map<number, number>();
    for (const [h, list] of hours) hourAvg.set(h, list.reduce((a, b) => a + b, 0) / list.length);
    const low = Math.min(...hourAvg.values());
    for (const [h, avg] of hourAvg) {
      sums[h] += (avg - low) * 100;
      counts[h]++;
    }
  }
  if (days < MIN_DAYS) return null;

  const hours = sums.map((s, h) => (counts[h] > 0 ? Math.round((s / counts[h]) * 10) / 10 : null));
  const known = hours.map((v, h) => ({ v, h })).filter((x): x is { v: number; h: number } => x.v !== null);
  if (known.length < 8) return null;

  // Cheapest window: best run of 1–3 hours between 6 and 22 h (when people
  // actually fuel). Longer windows get a small bonus so "19–21 h" beats "20 h"
  // when the three hours are almost equally cheap.
  let best: { from: number; to: number; score: number } | null = null;
  for (let from = 6; from <= 22; from++) {
    for (let len = 1; len <= 3 && from + len - 1 <= 22; len++) {
      const vals: number[] = [];
      for (let h = from; h < from + len; h++) if (hours[h] !== null) vals.push(hours[h] as number);
      if (vals.length !== len) break;
      const score = vals.reduce((a, b) => a + b, 0) / len - 0.4 * (len - 1);
      if (!best || score < best.score) best = { from, to: from + len - 1, score };
    }
  }
  if (!best) {
    const c = known.reduce((a, b) => (b.v < a.v ? b : a));
    best = { from: c.h, to: c.h, score: c.v };
  }
  const pricey = known.reduce((a, b) => (b.v > a.v ? b : a));
  const cheapestVal = Math.min(...known.map((k) => k.v));

  const nowHour = berlinDayHour(now).hour;
  const nowVal = hours[nowHour];
  let advice: BestTime["advice"] = "ok";
  let waitUntil: number | null = null;
  let waitSavesCt: number | null = null;
  if (nowVal !== null) {
    // Is there a clearly cheaper hour still coming today (until 22 h)?
    let later: { h: number; v: number } | null = null;
    for (let h = nowHour + 1; h <= 22; h++) {
      const v = hours[h];
      if (v !== null && (later === null || v < later.v)) later = { h, v };
    }
    if (nowVal <= cheapestVal + 1.5) advice = "now";
    else if (later && nowVal - later.v >= 2) {
      advice = "wait";
      waitUntil = later.h;
      waitSavesCt = Math.round(nowVal - later.v);
    }
  }

  return {
    days,
    hours,
    cheapFrom: best.from,
    cheapTo: best.to,
    priceyHour: pricey.h,
    spreadCt: Math.round(pricey.v - cheapestVal),
    nowHour,
    advice,
    waitUntil,
    waitSavesCt,
  };
}
