"use client";

import { useEffect } from "react";
import { isStaleCodeError, reloadOnce } from "@/lib/client/crashRecovery";

/**
 * Catches "old page, new site" errors that happen outside React rendering
 * (for example while loading the next page's code) and reloads once.
 */
export default function CrashGuard() {
  useEffect(() => {
    const onError = (e: ErrorEvent) => {
      if (isStaleCodeError(e.error ?? e.message)) reloadOnce();
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      if (isStaleCodeError(e.reason)) reloadOnce();
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
