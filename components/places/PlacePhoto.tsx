"use client";

import { EyeOff, UtensilsCrossed } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Place photos come from changing third-party or demo URLs, so a plain
 * img tag is used instead of next/image (no fixed host to allowlist).
 *
 * No photo (Normal mode / OpenStreetMap): a blurred "something is behind
 * here" teaser with a crossed-out eye. It's pure CSS – no image is loaded,
 * so it costs no API calls. The colors change per place (seed) so the
 * cards don't all look the same.
 */

// Warm "food photo" color sets: [background, blob 1, blob 2, blob 3]
const PALETTES = [
  ["#7c4a2d", "#e0a96d", "#c2410c", "#fde68a"],
  ["#3f3a2f", "#a3a380", "#d97706", "#f5f5dc"],
  ["#4a2c2a", "#d6a77a", "#9f1239", "#fcd9b8"],
  ["#2f3e46", "#84a98c", "#cad2c5", "#e9c46a"],
  ["#5c3d2e", "#b85c38", "#e0c097", "#2d2424"],
  ["#283618", "#606c38", "#dda15e", "#fefae0"],
];

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function LockedPhoto({
  seed,
  alt,
  className,
  compact,
}: {
  seed: string;
  alt: string;
  className: string;
  compact: boolean;
}) {
  const t = useTranslations("places");
  const h = hash(seed);
  const [bg, a, b, c] = PALETTES[h % PALETTES.length];
  // Blob positions also vary a little per place
  const x1 = 15 + (h % 30);
  const y1 = 20 + ((h >> 3) % 40);
  const x2 = 55 + ((h >> 5) % 35);
  const y2 = 40 + ((h >> 7) % 45);

  return (
    <div
      role="img"
      aria-label={`${alt} – ${t("photoPremium")}`}
      title={t("photoPremium")}
      className={`relative isolate overflow-hidden ${className}`}
      style={{ backgroundColor: bg }}
    >
      <div
        aria-hidden
        className="absolute -inset-4 scale-110 blur-xl"
        style={{
          backgroundImage: [
            `radial-gradient(circle at ${x1}% ${y1}%, ${a} 0, transparent 45%)`,
            `radial-gradient(circle at ${x2}% ${y2}%, ${b} 0, transparent 40%)`,
            `radial-gradient(circle at 50% 95%, ${c} 0, transparent 50%)`,
            `linear-gradient(160deg, ${bg}, ${a})`,
          ].join(","),
        }}
      />
      <div aria-hidden className="absolute inset-0 bg-white/10" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-white">
        <span
          className={`flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm ${
            compact ? "size-7" : "size-9"
          }`}
        >
          <EyeOff className={compact ? "size-4" : "size-5"} aria-hidden />
        </span>
        {!compact && (
          <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-sm">
            Premium
          </span>
        )}
      </div>
    </div>
  );
}

export default function PlacePhoto({
  photo,
  alt,
  className = "",
  seed,
  locked = false,
  compact = false,
}: {
  photo?: { url: string; attribution?: string };
  alt: string;
  className?: string;
  /** Usually the place id: picks the colors of the blurred teaser */
  seed?: string;
  /** true in Normal mode (OpenStreetMap): show the blurred Premium teaser */
  locked?: boolean;
  /** Small thumbnail: only the eye icon, no "Premium" label */
  compact?: boolean;
}) {
  if (!photo && locked) {
    return <LockedPhoto seed={seed ?? alt} alt={alt} className={className} compact={compact} />;
  }
  if (!photo) {
    return (
      <div
        className={`flex items-center justify-center bg-primary-soft text-primary ${className}`}
      >
        <UtensilsCrossed className="size-8" aria-hidden />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.url}
      alt={alt}
      loading="lazy"
      className={`object-cover ${className}`}
    />
  );
}
