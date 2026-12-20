"use client";

import { useTranslations } from "next-intl";

/** Attribution required by the Tankerkönig terms (CC BY 4.0). */
export default function FuelAttribution() {
  const t = useTranslations("fuel");
  return (
    <p className="text-xs text-muted">
      {t.rich("attribution", {
        link: (chunks) => (
          <a
            href="https://creativecommons.tankerkoenig.de"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {chunks}
          </a>
        ),
      })}
    </p>
  );
}
