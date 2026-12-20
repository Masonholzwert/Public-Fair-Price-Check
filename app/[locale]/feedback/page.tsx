import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import FeedbackForm from "@/components/feedback/FeedbackForm";
import { FEATURES } from "@/lib/features";

export async function generateMetadata(
  props: PageProps<"/[locale]/feedback">
): Promise<Metadata> {
  const { locale } = await props.params;
  return {
    title: locale === "de" ? "Feedback & Stadt vorschlagen" : "Feedback & suggest a city",
    // Hidden from Google until the feature is handed over ("all")
    robots: FEATURES.feedback === "all" ? undefined : { index: false, follow: false },
  };
}

export default async function FeedbackPage({ params }: PageProps<"/[locale]/feedback">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const de = locale === "de";

  return (
    <article className="mx-auto w-full max-w-xl">
      <h1 className="text-2xl font-bold tracking-tight">
        {de ? "Feedback & Stadt vorschlagen" : "Feedback & suggest a city"}
      </h1>
      <Suspense fallback={null}>
        <FeedbackForm />
      </Suspense>
    </article>
  );
}
