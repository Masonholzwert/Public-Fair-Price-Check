import { Suspense } from "react";
import PlaceDetail from "@/components/places/PlaceDetail";
import Skeleton from "@/components/ui/Skeleton";

/**
 * Static shell; PlaceDetail reads the dynamic [id] param on the client,
 * which must happen inside a Suspense boundary (cacheComponents).
 */
export default function RestaurantDetailPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <PlaceDetail />
      </Suspense>
    </div>
  );
}
