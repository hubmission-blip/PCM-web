"use client";

import { cn } from "@/lib/utils";
import type { Category } from "@/lib/types";

interface Props {
  categories: Category[];
  selectedId?: string;
  onSelect: (id: string | undefined) => void;
  showAll?: boolean;
}

export function CategoryChips({ categories, selectedId, onSelect, showAll = true }: Props) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-2">
      {showAll && (
        <button
          onClick={() => onSelect(undefined)}
          className={cn(
            "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition",
            !selectedId ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-700 hover:bg-ink-100/70"
          )}
        >
          전체
        </button>
      )}
      {categories.map((c) => {
        const active = selectedId === c.id;
        return (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={cn(
              "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition",
              active ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-700 hover:bg-ink-100/70"
            )}
          >
            <span className="mr-1">{c.emoji}</span>
            {c.name}
          </button>
        );
      })}
    </div>
  );
}
