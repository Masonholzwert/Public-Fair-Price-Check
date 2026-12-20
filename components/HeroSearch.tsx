"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

/** Large address search on the home page; hands the query to /search. */
export default function HeroSearch({
  placeholder,
  cta,
}: {
  placeholder: string;
  cta: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto flex w-full max-w-xl items-center gap-2 rounded-card border border-border bg-surface p-2 shadow-sm"
    >
      <Search className="ml-2 size-5 shrink-0 text-muted" aria-hidden />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="border-0 bg-transparent px-1 py-2 focus:border-0"
      />
      <Button type="submit" className="shrink-0">
        {cta}
      </Button>
    </form>
  );
}
