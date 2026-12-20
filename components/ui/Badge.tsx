import type { HTMLAttributes } from "react";

type Tone = "neutral" | "primary" | "fair" | "bit-high" | "above-normal";

const tones: Record<Tone, string> = {
  neutral: "border-border bg-background text-muted",
  primary: "border-primary/30 bg-primary-soft text-primary",
  fair: "border-fair/30 bg-fair/10 text-fair",
  "bit-high": "border-bit-high/30 bg-bit-high/10 text-bit-high",
  "above-normal": "border-above-normal/30 bg-above-normal/10 text-above-normal",
};

export default function Badge({
  tone = "neutral",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}
      {...props}
    />
  );
}
