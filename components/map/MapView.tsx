"use client";

import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import PlacePhoto from "@/components/places/PlacePhoto";
import LockedRating from "@/components/places/LockedRating";

export type MapMarker = {
  rating?: number;
  ratingCount?: number;
  id: string;
  lat: number;
  lng: number;
  label: string;
  kind: "address" | "fuel" | "restaurant";  
  photoUrl?: string;
  photoAttribution?: string;
  /** Normal mode: show the blurred Premium photo + rating teaser in the popup */
  locked?: boolean;
};

const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const markerColors: Record<MapMarker["kind"], string> = {
  address: "#0e9f6e",
  fuel: "#2563eb",
  restaurant: "#d97706",
};

// Inline pin icons instead of Leaflet's default PNG markers, whose asset
// paths break under bundlers.
function pinIcon(kind: MapMarker["kind"]): L.DivIcon {
  const color = markerColors[kind];
  const size = kind === "address" ? 18 : 14;
  return L.divIcon({
    className: "",
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2.5px solid #fff;box-shadow:0 1px 4px rgba(15,23,42,.4)"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

/** Keeps the view on the chosen address and fixes sizing after the map
 * container becomes visible (tab switches, Activity restores). */
function KeepInSync({ center }: { center: [number, number] }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center);
  }, [map, center]);

  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 100);
    return () => clearTimeout(t);
  }, [map]);

  return null;
}

export default function MapView({
  center,
  radiusKm,
  markers,
}: {
  center: { lat: number; lng: number };
  radiusKm: number;
  markers: MapMarker[];
}) {
  const tileUrl = process.env.NEXT_PUBLIC_MAP_TILE_URL || OSM_TILES;

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={14}
      scrollWheelZoom={false}
      className="h-64 w-full sm:h-80"
    >
      <TileLayer url={tileUrl} attribution={OSM_ATTRIBUTION} />
      <KeepInSync center={[center.lat, center.lng]} />
      <Circle
        center={[center.lat, center.lng]}
        radius={radiusKm * 1000}
        pathOptions={{ color: "#0e9f6e", weight: 1, fillOpacity: 0.05 }}
      />
      {markers.map((m) => (
        <Marker
          key={`${m.kind}-${m.id}`}
          position={[m.lat, m.lng]}
          icon={pinIcon(m.kind)}
        >
          <Popup>
            {m.locked ? (
              <div className="flex w-48 flex-col gap-1.5">
                <PlacePhoto locked seed={m.id} alt={m.label} className="h-28 w-full rounded-lg" />
                <p className="!m-0 font-semibold">{m.label}</p>
                <LockedRating className="text-xs" />
              </div>
            ) : (
              m.label
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
