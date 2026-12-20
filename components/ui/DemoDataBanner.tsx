"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";

/** Small notice shown whenever results come from demo or limited data. */
export default function DemoDataBanner({ text }: { text?: string }) {
  const t = useTranslations("common");
  return (
    <p className="flex items-start gap-2 rounded-xl border border-bit-high/30 bg-bit-high/10 px-3 py-2 text-sm text-bit-high">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      {text ?? t("demoData")}
    </p>
  );
}
