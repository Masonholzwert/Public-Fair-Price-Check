// Shared rules for the feedback form ("my city is missing" + ideas/bugs).
// Used by the website form, the API and the admin page.

export const FEEDBACK_KINDS = ["city", "idea", "bug", "other"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const FEEDBACK_LIMITS = {
  city: 80,
  message: 2000,
  email: 200,
  /** max. messages from one internet connection per hour / per day */
  perHour: 5,
  perDay: 20,
};

export type FeedbackEntry = {
  id: number;
  created_at: string;
  kind: FeedbackKind;
  city: string | null;
  message: string | null;
  email: string | null;
  source: "web" | "mac" | "app";
  locale: string | null;
  done: boolean;
};

/** "  bad  homburg " → "Bad Homburg" (so the admin list can count the same city together) */
export function normalizeCity(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("de")
    .replace(/(^|[\s\-(])(\p{L})/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("de"));
}
