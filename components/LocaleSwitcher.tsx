"use client";

import { Languages } from "lucide-react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export default function LocaleSwitcher({ label }: { label: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "de" ? "en" : "de";

  return (
    <Link
      href={pathname}
      locale={other}
      aria-label={label}
      className="flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-primary-soft hover:text-text"
    >
      <Languages className="size-3.5" aria-hidden />
      {/* Full name from tablet width up; on phones just "EN"/"DE" so the header fits. */}
      <span className="hidden sm:inline">{label}</span>
      <span className="sm:hidden" aria-hidden>{other.toUpperCase()}</span>
    </Link>
  );
}
