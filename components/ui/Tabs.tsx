"use client";

import type { LucideIcon } from "lucide-react";

export type TabItem = {
  id: string;
  label: string;
  icon?: LucideIcon;
};

export default function Tabs({
  items,
  value,
  onChange,
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      role="tablist"
      className="flex gap-1 rounded-xl border border-border bg-surface p-1"
    >
      {items.map((item) => {
        const active = item.id === value;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-background"
            }`}
          >
            {Icon && <Icon className="size-4" aria-hidden />}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
