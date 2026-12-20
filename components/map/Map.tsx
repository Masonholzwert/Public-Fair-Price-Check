"use client";

import dynamic from "next/dynamic";
import Skeleton from "@/components/ui/Skeleton";

/**
 * Leaflet touches `window` on import, so the real map is loaded client-side
 * only. `ssr: false` is allowed here because this file is a client component.
 */
const Map = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full sm:h-80" />,
});

export default Map;
export type { MapMarker,  } from "./MapView";
