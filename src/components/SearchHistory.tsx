import { History, RotateCcw } from "lucide-react";
import type { PlatformKey, UsernameResult } from "@/lib/types";

export type SearchHistoryItem = {
  id: string;
  username: string;
  platforms: PlatformKey[];
  results: UsernameResult[];
  suggestions: string[];
  checkedAt: number;
};

type SearchHistoryProps = {
  items: SearchHistoryItem[];
  onRerun: (item: SearchHistoryItem) => void;
};

export default function SearchHistory({ items, onRerun }: SearchHistoryProps) {
  return (
    <aside className="panel p-4">
      <h2 className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-dim)]">
        <History size={14} />
        Recent Searches
      </h2>
      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-xs text-[var(--text-dim)]">No search history yet.</p>
        ) : null}
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[var(--line)] bg-black/10 p-3 text-xs"
          >
            <div className="mb-1 flex items-center justify-between">
              <p className="font-semibold">@{item.username}</p>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-[var(--info)]"
                onClick={() => onRerun(item)}
              >
                <RotateCcw size={12} />
                Run
              </button>
            </div>
            <p className="text-[var(--text-dim)]">
              {new Date(item.checkedAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}
