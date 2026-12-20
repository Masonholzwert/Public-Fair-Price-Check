import { useSyncExternalStore } from "react";

// Germany's 12-Uhr-Regel (since 1 Apr 2026): stations may raise prices only
// once a day, at noon. The Bundestag abolished it from 1 Jan 2027 (Dec 2026),
// so after that the usual daily pattern (cheapest in the evening) applies again.
export const NOON_RULE_ENDS = Date.UTC(2026, 11, 31, 23, 0); // 1 Jan 2027, 00:00 Berlin

export function noonRuleActive(nowMs: number = Date.now()): boolean {
  return nowMs < NOON_RULE_ENDS;
}

const noSubscribe = () => () => {};

/**
 * React hook: is the noon rule in force right now? Read in the browser only
 * (the server/prerender can't use the clock), so the server HTML shows the
 * usual pattern and the browser switches on load.
 */
export function useNoonRule(): boolean {
  return useSyncExternalStore(noSubscribe, () => noonRuleActive(), () => false);
}
