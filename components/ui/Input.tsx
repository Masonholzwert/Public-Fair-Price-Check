import type { ComponentProps, SelectHTMLAttributes } from "react";

export const fieldCls =
  "w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-base text-text outline-none transition focus:border-primary";

export default function Input({
  className = "",
  ...props
}: ComponentProps<"input">) {
  return <input className={`${fieldCls} ${className}`} {...props} />;
}

export function Select({
  className = "",
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${fieldCls} ${className}`} {...props} />;
}
