"use client";

import { Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/**
 * A locked Premium control: looks like the real button, with a lock.
 * Clicking it shows a short "Premium feature" note instead of doing
 * anything, plus a "Get the app" link (Premium is sold only in the phone
 * app; /premium explains that). Pure UI, no API call.
 */
export default function PremiumLock({
  children,
  note,
  className = "",
  small = false,
}: {
  children: ReactNode;
  note: string;
  className?: string;
  /** Smaller chip, e.g. the price alarm bell on a fuel station */
  small?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("premium");
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        className={`inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 font-medium text-amber-800 ${
          small ? "px-2.5 py-0.5 text-xs" : "px-3 py-1 text-sm"
        } ${className}`}
      >
        <Lock className={small ? "size-3" : "size-3.5"} aria-hidden />
        {children}
      </button>
      {open && (
        <span
          role="status"
          className="absolute top-full left-0 z-30 mt-1 w-56 rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-lg"
        >
          {note}{" "}
          <Link
            href="/premium"
            // keep the note open while clicking the link (the button would lose focus first)
            onMouseDown={(e) => e.preventDefault()}
            className="font-semibold text-emerald-300 underline"
          >
            {t("getApp")}
          </Link>
        </span>
      )}
    </span>
  );
}
