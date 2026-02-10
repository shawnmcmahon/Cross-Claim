import { ExternalLink } from "lucide-react";
import { PLATFORM_MAP } from "@/lib/platforms";
import type { UsernameResult } from "@/lib/types";

type ResultsGridProps = {
  results: UsernameResult[];
  pendingPlatforms?: UsernameResult["platform"][];
  loading?: boolean;
};

function statusBadgeClass(status: UsernameResult["status"]): string {
  if (status === "available") return "badge badge-available";
  if (status === "taken") return "badge badge-taken";
  if (status === "banned") return "badge badge-banned";
  return "badge badge-error";
}

export default function ResultsGrid({
  results,
  pendingPlatforms = [],
  loading = false,
}: ResultsGridProps) {
  if (!loading && results.length === 0) {
    return (
      <div className="panel p-6 text-sm text-[var(--text-dim)]">
        Run a search to see per-platform availability.
      </div>
    );
  }

  return (
    <div className="panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--text-dim)]">Results</h2>
        {loading ? (
          <p className="inline-flex items-center gap-2 text-xs text-[var(--text-dim)]">
            <span className="pulse-dot" />
            Checking platforms
          </p>
        ) : null}
      </div>
      <div className="grid gap-2">
        {loading && pendingPlatforms.length > 0
          ? pendingPlatforms.map((platformKey) => {
              const platform = PLATFORM_MAP[platformKey];
              const Icon = platform.icon;
              return (
                <div
                  key={`pending-${platformKey}`}
                  className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-black/10 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border ${platform.badgeStyle}`}
                    >
                      <Icon size={12} />
                    </span>
                    <span className="font-medium">{platform.label}</span>
                  </div>
                  <span className="badge badge-error">checking</span>
                </div>
              );
            })
          : null}
        {results.map((result) => {
          const platform = PLATFORM_MAP[result.platform];
          const Icon = platform.icon;
          return (
            <div
              key={result.platform}
              className="reveal flex items-center justify-between rounded-xl border border-[var(--line)] bg-black/10 px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full border ${platform.badgeStyle}`}
                >
                  <Icon size={12} />
                </span>
                <span className="font-medium">{platform.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={statusBadgeClass(result.status)}>{result.status}</span>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-[var(--line)] p-1 text-[var(--text-dim)] transition hover:text-[var(--text)]"
                  aria-label={`Open ${platform.label} profile URL`}
                >
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
