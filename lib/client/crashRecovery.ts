// Helpers that keep the site usable when something goes wrong in the browser.
//
// The most common "crash, please reload" case: the site was updated while a
// tab was still open. The old page then asks for code files that no longer
// exist ("ChunkLoadError"). Loading the page fresh fixes it, so we do that
// automatically (once, so a real outage can't cause a reload loop).

const RELOAD_KEY = "fp-crash-reload-at";

/** True when the error means "old page, new site": a fresh load fixes it. */
export function isStaleCodeError(error: unknown): boolean {
  const text =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === "string"
        ? error
        : "";
  return /ChunkLoadError|Loading (CSS )?chunk|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to load chunk/i.test(
    text
  );
}

/** False when we already reloaded in the last 30 seconds (avoids loops). */
export function canAutoReload(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0);
    return Date.now() - last >= 30_000;
  } catch {
    return false; // storage blocked: the guard can't work, so don't auto-reload
  }
}

/** Reloads the page, but at most once per 30 seconds. Returns false if skipped. */
export function reloadOnce(): boolean {
  if (!canAutoReload()) return false;
  try {
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}
