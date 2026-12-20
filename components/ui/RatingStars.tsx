import { Star, StarHalf } from "lucide-react";

/** 5-star display, rounded to the nearest half star. */
export default function RatingStars({
  rating,
  label,
}: {
  rating: number;
  label: string;
}) {
  const half = Math.round(rating * 2) / 2;
  return (
    <span
      className="inline-flex items-center"
      role="img"
      aria-label={label}
      title={label}
    >
      {[1, 2, 3, 4, 5].map((i) =>
        half >= i ? (
          <Star key={i} className="size-4 fill-bit-high text-bit-high" aria-hidden />
        ) : half >= i - 0.5 ? (
          <span key={i} className="relative inline-flex" aria-hidden>
            <Star className="size-4 text-border" />
            <StarHalf className="absolute inset-0 size-4 fill-bit-high text-bit-high" />
          </span>
        ) : (
          <Star key={i} className="size-4 text-border" aria-hidden />
        )
      )}
    </span>
  );
}
