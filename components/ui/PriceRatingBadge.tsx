import { CircleCheck, CircleAlert, Flag } from "lucide-react";

export type PriceRating = "fair" | "bit_high" | "above_normal";

const styles: Record<PriceRating, { cls: string; Icon: typeof CircleCheck }> = {
  fair: { cls: "border-fair/30 bg-fair/10 text-fair", Icon: CircleCheck },
  bit_high: {
    cls: "border-bit-high/30 bg-bit-high/10 text-bit-high",
    Icon: CircleAlert,
  },
  above_normal: {
    cls: "border-above-normal/30 bg-above-normal/10 text-above-normal",
    Icon: Flag,
  },
};

export default function PriceRatingBadge({
  rating,
  label,
}: {
  rating: PriceRating;
  label: string;
}) {
  const { cls, Icon } = styles[rating];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${cls}`}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </span>
  );
}
