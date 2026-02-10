"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import UsernameInput from "@/components/UsernameInput";
import PlatformSelector from "@/components/PlatformSelector";
import ResultsGrid from "@/components/ResultsGrid";
import SuggestionCards from "@/components/SuggestionCards";
import SearchHistory, { type SearchHistoryItem } from "@/components/SearchHistory";
import Toast from "@/components/Toast";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import type { CheckResponse, PlatformKey, UsernameResult } from "@/lib/types";

const HISTORY_STORAGE_KEY = "crossclaim.history.v1";

function AuthConfigNotice() {
  return (
    <section className="min-h-screen px-6 py-10">
      <div className="mx-auto w-full max-w-4xl">
        <div className="panel p-6 text-sm text-[var(--text-dim)]">
          Clerk auth is not configured. Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`.
        </div>
      </div>
    </section>
  );
}

function DashboardContent() {
  const { user, isLoaded } = useUser();
  const [username, setUsername] = useState("");
  const [platforms, setPlatforms] = useState<PlatformKey[]>(
    PLATFORM_CONFIGS.map((platform) => platform.key),
  );
  const [results, setResults] = useState<UsernameResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [pendingPlatforms, setPendingPlatforms] = useState<PlatformKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [toastKind, setToastKind] = useState<"error" | "info">("info");

  useEffect(() => {
    const historyRaw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!historyRaw) return;
    try {
      const parsed = JSON.parse(historyRaw) as SearchHistoryItem[];
      setHistory(parsed.slice(0, 8));
    } catch {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const persistHistory = useCallback((next: SearchHistoryItem[]) => {
    setHistory(next);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  }, []);

  const runCheck = useCallback(
    async (
      targetUsername?: string,
      targetPlatforms?: PlatformKey[],
      options?: { forceRefresh?: boolean },
    ) => {
      const nextUsername = (targetUsername ?? username).trim();
      const nextPlatforms = targetPlatforms ?? platforms;
      const forceRefresh = options?.forceRefresh === true;
      if (nextUsername.length < 3) {
        setToastKind("error");
        setToast("Username must be at least 3 characters.");
        return;
      }
      if (nextPlatforms.length === 0) {
        setToastKind("error");
        setToast("Select at least one platform.");
        return;
      }

      setLoading(true);
      setPendingPlatforms(nextPlatforms);
      setResults([]);

      try {
        const response = await fetch("/api/check", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: nextUsername,
            platforms: nextPlatforms,
            forceRefresh,
          }),
        });

        if (!response.ok) {
          throw new Error(`Check failed with HTTP ${response.status}`);
        }

        const payload = (await response.json()) as CheckResponse;
        setUsername(payload.username);
        setPendingPlatforms([]);
        setResults(payload.results);
        setSuggestions(payload.suggestions);

        const nextItem: SearchHistoryItem = {
          id: `${payload.username}-${payload.checkedAt}`,
          username: payload.username,
          platforms: [...nextPlatforms],
          results: payload.results,
          suggestions: payload.suggestions,
          checkedAt: payload.checkedAt,
        };

        const nextHistory = [nextItem, ...history.filter((item) => item.id !== nextItem.id)].slice(0, 8);
        persistHistory(nextHistory);
        setToastKind("info");
        setToast("Search complete.");
      } catch (error) {
        setPendingPlatforms([]);
        setToastKind("error");
        setToast(error instanceof Error ? error.message : "Request failed.");
      } finally {
        setLoading(false);
      }
    },
    [history, persistHistory, platforms, username],
  );

  const unavailableCount = useMemo(
    () => results.filter((result) => result.status !== "available").length,
    [results],
  );

  if (!isLoaded || !user) {
    return (
      <section className="min-h-screen px-6 py-10">
        <div className="mx-auto w-full max-w-4xl">
          <div className="panel p-6 text-sm text-[var(--text-dim)]">Loading dashboard...</div>
        </div>
      </section>
    );
  }

  const userEmail = user.primaryEmailAddress?.emailAddress ?? "";

  return (
    <section className="min-h-screen px-6 py-8 md:px-8 md:py-10">
      <div className="mx-auto w-full max-w-7xl space-y-4">
        <header className="panel flex flex-col gap-3 p-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[var(--text-dim)]">DASHBOARD</p>
            <h1 className="mt-1 text-3xl font-bold md:text-4xl">CrossClaim Username Checker</h1>
            <p className="mt-1 text-sm text-[var(--text-dim)]">Signed in as {user.fullName ?? "User"} ({userEmail})</p>
          </div>
          <UserButton afterSignOutUrl="/login" />
        </header>

        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <UsernameInput value={username} onChange={setUsername} onSubmit={() => void runCheck()} loading={loading} />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void runCheck(undefined, undefined, { forceRefresh: true })}
                disabled={loading}
                className="rounded-xl border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--text-dim)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Refresh (Ignore Cache)
              </button>
            </div>
            <PlatformSelector selected={platforms} onChange={setPlatforms} disabled={loading} />

            <div className="grid gap-4 md:grid-cols-2">
              <div className="panel p-4">
                <p className="text-xs text-[var(--text-dim)]">Checked Platforms</p>
                <p className="text-2xl font-bold">{results.length || platforms.length}</p>
              </div>
              <div className="panel p-4">
                <p className="text-xs text-[var(--text-dim)]">Unavailable / Issues</p>
                <p className="text-2xl font-bold">{unavailableCount}</p>
              </div>
            </div>

            <ResultsGrid results={results} pendingPlatforms={pendingPlatforms} loading={loading} />
            <SuggestionCards username={username} suggestions={suggestions} onSelect={(value) => setUsername(value)} />
          </div>

          <SearchHistory
            items={history}
            onRerun={(item) => {
              setUsername(item.username);
              setPlatforms(item.platforms);
              void runCheck(item.username, item.platforms);
            }}
          />
        </div>
      </div>
      <Toast message={toast} kind={toastKind} />
    </section>
  );
}

export default function DashboardPage() {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    return <AuthConfigNotice />;
  }

  return <DashboardContent />;
}
