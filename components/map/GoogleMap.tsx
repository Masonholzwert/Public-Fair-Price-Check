"use client";

import { useEffect, useRef, useState } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
} from "@vis.gl/react-google-maps";
import type { MapMarker } from "@/components/map/Map";

// Pin color per marker type (same colors as the app).
const COLORS: Record<string, string> = {
  address: "#0F172A",
  fuel: "#D97706",
  restaurant: "#0E9F6E",
};

/**
 * Moves the existing map to a new address instead of building a new map.
 * Google bills every new map that is created ("map load"), so before this
 * each new address cost one more map load.
 */
function FollowCenter({
  center,
  onMove,
}: {
  center: { lat: number; lng: number };
  onMove: () => void;
}) {
  const map = useMap();
  const first = useRef(true);
  useEffect(() => {
    if (!map) return;
    if (first.current) {
      first.current = false; // the first position comes from defaultCenter
      return;
    }
    map.setCenter(center);
    map.setZoom(15); // same as a fresh map
    onMove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, center.lat, center.lng]);
  return null;
}

/** Google map with pins. Used instead of the OpenStreetMap map when a Google Maps key is set. */
export default function GoogleMap({
  center,
  markers,
}: {
  center: { lat: number; lng: number };
  markers: MapMarker[];
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;
  const [selected, setSelected] = useState<MapMarker | null>(null);

  if (!apiKey || !mapId) {
    return <p className="p-4 text-sm text-muted">Google Maps is not set up.</p>;
  }

  return (
    <APIProvider apiKey={apiKey}>
      <div className="h-80 w-full">
        <Map
          defaultCenter={center}
          defaultZoom={15}
          mapId={mapId}
          gestureHandling="greedy"
        >
          <FollowCenter center={center} onMove={() => setSelected(null)} />
          {markers.map((m) => (
            <AdvancedMarker
              key={m.id}
              position={{ lat: m.lat, lng: m.lng }}
              title={m.label}
              onClick={() => setSelected(m)}
            >
              <Pin
                background={COLORS[m.kind] ?? "#0E9F6E"}
                borderColor="#FFFFFF"
                glyphColor="#FFFFFF"
              />
            </AdvancedMarker>
          ))}

          {selected && (
            <InfoWindow
              position={{ lat: selected.lat, lng: selected.lng }}
              onCloseClick={() => setSelected(null)}
            >
                            <div className="w-48">
                {selected.photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.photoUrl}
                    alt={selected.label}
                    className="mb-2 h-28 w-full rounded-lg object-cover"
                  />
                )}
                <p className="font-semibold">{selected.label}</p>
                                {selected.rating !== undefined && (
                  <p className="mt-1 flex items-center gap-1 text-sm">
                    <span className="text-amber-500">★</span>
                    <span className="font-medium">{selected.rating.toFixed(1)}</span>
                    {selected.ratingCount !== undefined && (
                      <span className="text-gray-500">({selected.ratingCount})</span>
                    )}
                  </p>
                )}
                {selected.photoAttribution && (
                  <p className="mt-1 text-xs text-gray-500">
                    Photo: {selected.photoAttribution}
                  </p>
                )}
              </div>
            </InfoWindow>
          )}
        </Map>
      </div>
    </APIProvider>
  );
}