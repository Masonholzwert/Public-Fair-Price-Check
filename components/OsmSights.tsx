"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Clock, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import type { City } from "@/lib/cities";
import type { OsmSight } from "@/lib/places/osm";

// [id, name, kind, lat, lng, free 0/1, website, hours, wiki 0/1]
type SightRow = [string, string, OsmSight["kind"], number, number, 0 | 1, string, string, 0 | 1];

/**
 * The town's sights: the file built ahead of time from OpenStreetMap
 * (scripts/sights/build.py → public/sights/<cityId>.json), or /api/sights for a
 * town without a file. Overpass refuses requests from Vercel, so the API
 * route fails for towns it has not stored yet.
 */
async function loadSights(cityId: string): Promise<OsmSight[]> {
  const file = await fetch(`/sights/${encodeURIComponent(cityId)}.json`).catch(() => null);
  if (file?.ok) {
    const d = (await file.json()) as { sights: SightRow[] };
    return d.sights.map(([id, name, kind, lat, lng, free, website, hours, wiki]) => ({
      id, name, kind, lat, lng, free: free === 1, website: website || undefined, hours: hours || undefined, wiki: wiki === 1,
    }));
  }
  const r = await fetch(`/api/sights?city=${encodeURIComponent(cityId)}`);
  if (!r.ok) throw new Error(String(r.status));
  return ((await r.json()) as { sights: OsmSight[] }).sights;
}

/**
 * Sights for towns without a hand-made list, from OpenStreetMap (see loadSights). Shows no invented prices:
 * "Free" only when OSM says so, otherwise "see on site".
 */
export default function OsmSights({ city, cityName }: { city: City; cityName: string }) {
  const t = useTranslations("activities");
  const [state, setState] = useState<{ cityId: string; sights: OsmSight[] | null; failed: boolean }>({
    cityId: "",
    sights: null,
    failed: false,
  });

  useEffect(() => {
    let alive = true;
    loadSights(city.id)
      .then((sights) => alive && setState({ cityId: city.id, sights, failed: false }))
      .catch(() => alive && setState({ cityId: city.id, sights: null, failed: true }));
    return () => {
      alive = false;
    };
  }, [city.id]);

  const current = state.cityId === city.id ? state : { sights: null, failed: false };

  if (current.failed || (current.sights && current.sights.length === 0)) {
    return (
      <div className="glass rounded-card p-5 shadow-card">
        <p className="text-muted">{t("noData", { city: cityName })}</p>
      </div>
    );
  }
  if (!current.sights) {
    return (
      <div className="glass rounded-card p-5 shadow-card">
        <p className="text-muted">{t("osm.loading", { city: cityName })}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-muted">{t("osm.intro", { city: cityName })}</p>
      <ul className="space-y-3">
        {current.sights.map((s) => {
          const mapsUrl =
            "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${s.name}, ${cityName}`);
          return (
            <li key={s.id} className="glass rounded-card p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">{s.name}</p>
                <p className={`shrink-0 text-right font-semibold ${s.free ? "text-fair" : "text-sm text-muted"}`}>
                  {s.free ? t("free") : t("priceOnSite")}
                </p>
              </div>
              <p className="mt-1 text-sm text-muted">{t(`osm.kind.${s.kind}`)}</p>
              {s.hours && (
                <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                  <Clock className="size-3.5 shrink-0" aria-hidden />
                  <span className="break-all">{s.hours}</span>
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary underline"
                >
                  {t("openMaps")}
                  <ArrowRight className="size-4" aria-hidden />
                </a>
                {s.website && (
                  <a
                    href={s.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary underline"
                  >
                    {t("website")}
                    <ExternalLink className="size-4" aria-hidden />
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">{t("osm.source")}</p>
    </div>
  );
}
