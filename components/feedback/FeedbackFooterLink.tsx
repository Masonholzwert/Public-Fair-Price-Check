"use client";
// "Feedback" link in the footer. Only where FEATURES.feedback allows it.
import { Link } from "@/i18n/navigation";
import { useFeature } from "@/lib/client/macApp";

export default function FeedbackFooterLink({ label }: { label: string }) {
  if (!useFeature("feedback")) return null;
  return (
    <Link href="/feedback" className="hover:underline">
      {label}
    </Link>
  );
}
