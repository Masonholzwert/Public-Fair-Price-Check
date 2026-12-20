"use client";

// Shown instead of the page when something in it breaks, so the header,
// city picker and navigation keep working and nobody has to reload by hand.

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { canAutoReload, isStaleCodeError, reloadOnce } from "@/lib/client/crashRecovery";

export default function PageError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations("crash");
  // Errors only render in the browser, so sessionStorage is available here.
  const [reloading] = useState(() => isStaleCodeError(error) && canAutoReload());

  useEffect(() => {
    console.error(error);
    // Site was updated while this tab was open: a fresh load fixes it.
    if (reloading) reloadOnce();
  }, [error, reloading]);

  return (
    <Card className="mx-auto mt-6 max-w-md text-center">
      <h1 className="text-lg font-semibold">{t("title")}</h1>
      <p className="mt-2 text-sm text-muted">{reloading ? t("reloading") : t("text")}</p>
      {!reloading && (
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button onClick={() => retry()}>{t("retry")}</Button>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            {t("reload")}
          </Button>
        </div>
      )}
    </Card>
  );
}
