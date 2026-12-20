import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

const variants: Record<Variant, string> = {
  primary:
    "gloss-primary text-white font-semibold hover:brightness-105 disabled:opacity-50 disabled:shadow-none",
  secondary:
    "glass shadow-card font-medium hover:shadow-card-hover disabled:opacity-50",
  ghost: "font-medium hover:bg-primary-soft disabled:opacity-50",
};

export default function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition active:scale-[0.98] ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
