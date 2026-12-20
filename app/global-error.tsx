"use client";

// Last line of defence: shown when even the page frame (header, city picker)
// breaks. It has no access to the site's styles or translations, so it is
// kept plain and bilingual.

import { useEffect, useState } from "react";
import { canAutoReload, isStaleCodeError, reloadOnce } from "@/lib/client/crashRecovery";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // Errors only render in the browser, so sessionStorage is available here.
  const [reloading] = useState(() => isStaleCodeError(error) && canAutoReload());
  const [en] = useState(
    () => typeof window !== "undefined" && window.location.pathname.startsWith("/en")
  );

  useEffect(() => {
    console.error(error);
    if (reloading) reloadOnce();
  }, [error, reloading]);

  const text = en
    ? {
        title: "Something went wrong",
        body: reloading ? "Loading the latest version…" : "Please try again.",
        retry: "Try again",
        reload: "Reload page",
      }
    : {
        title: "Da ist etwas schiefgelaufen",
        body: reloading ? "Neueste Version wird geladen…" : "Bitte versuche es noch einmal.",
        retry: "Nochmal versuchen",
        reload: "Seite neu laden",
      };

  const button = {
    padding: "10px 16px",
    borderRadius: 12,
    border: "1px solid #d0d5dd",
    background: "#fff",
    font: "inherit",
    cursor: "pointer",
  } as const;

  return (
    <html lang={en ? "en" : "de"}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f7f8fa",
          color: "#0f172a",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: 16,
        }}
      >
        <title>{text.title}</title>
        <div style={{ textAlign: "center", maxWidth: 360 }}>
          <h1 style={{ fontSize: 20, margin: 0 }}>{text.title}</h1>
          <p style={{ color: "#64748b" }}>{text.body}</p>
          {!reloading && (
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <button style={{ ...button, background: "#0e9f6e", color: "#fff", border: 0 }} onClick={() => retry()}>
                {text.retry}
              </button>
              <button style={button} onClick={() => window.location.reload()}>
                {text.reload}
              </button>
            </div>
          )}
        </div>
      </body>
    </html>
  );
}
