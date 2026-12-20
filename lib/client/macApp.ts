import { useSyncExternalStore } from "react";
import { FEATURES, MAC_APP_MARKER, type FeatureName } from "@/lib/features";

const noSubscribe = () => () => {};

/**
 * True when the page runs inside the Fair Price Mac app (its user agent
 * contains "FairPriceMac/"). Always false on the server and during hydration.
 */
export function useIsMacApp(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => navigator.userAgent.includes(MAC_APP_MARKER),
    () => false
  );
}

/** Is this feature switched on here? (browser side, see FEATURES in lib/features.ts) */
export function useFeature(name: FeatureName): boolean {
  const mac = useIsMacApp();
  const rollout = FEATURES[name];
  if (rollout === "all") return true;
  if (rollout === "mac") return mac;
  return false;
}
