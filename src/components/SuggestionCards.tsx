type SuggestionCardsProps = {
  username: string;
  suggestions: string[];
  onSelect?: (username: string) => void;
};

export default function SuggestionCards({
  username,
  suggestions,
  onSelect,
}: SuggestionCardsProps) {
  if (suggestions.length === 0) return null;

  return (
    <div className="panel p-4">
      <h2 className="text-sm font-semibold text-[var(--text-dim)]">Alternatives for @{username}</h2>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {suggestions.map((suggestion, index) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onSelect?.(suggestion)}
            className="reveal rounded-xl border border-[var(--line)] bg-black/15 px-3 py-3 text-left transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            style={{ animationDelay: `${(index + 1) * 50}ms` }}
          >
            @{suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
