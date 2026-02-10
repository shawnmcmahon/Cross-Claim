"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import UsernameInput from "@/components/UsernameInput";
import PlatformSelector from "@/components/PlatformSelector";
import ResultsGrid from "@/components/ResultsGrid";
import SuggestionCards from "@/components/SuggestionCards";
import SearchHistory, { type SearchHistoryItem } from "@/components/SearchHistory";
import Toast from "@/components/Toast";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import type { CheckResponse, PlatformKey, UsernameResult } from "@/lib/types";

const HISTORY_STORAGE_KEY = "crossclaim.history.v1";
const USER_STORAGE_KEY = "crossclaim.user.v1";

export default function DashboardPage() {
  const [username, setUsername] = useState("");
  const [platforms, setPlatforms] = useState<PlatformKey[]>(
    PLATFORM_CONFIGS.map((platform) => platform.key),
  );
  const [results, setResults] = useState<UsernameResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [pendingPlatforms, setPendingPlatforms] = useState<PlatformKey[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [toastKind, setToastKind] = useState<"error" | "info">("info");

  useEffect(() => {
    const userRaw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (userRaw) {
      try {
        const parsed = JSON.parse(userRaw) as { email?: string; name?: string };
        setUserEmail(parsed.email ?? "");
        setUserName(parsed.name ?? "");
      } catch {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
    }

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

  const persistUser = useCallback((email: string, name: string) => {
    window.localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({
        email: email.trim(),
        name: name.trim(),
      }),
    );
  }, []);

  const runCheck = useCallback(
    async (targetUsername?: string, targetPlatforms?: PlatformKey[]) => {
      const nextUsername = (targetUsername ?? username).trim();
      const nextPlatforms = targetPlatforms ?? platforms;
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
            ...(userEmail.trim() ? { "x-user-email": userEmail.trim() } : {}),
            ...(userName.trim() ? { "x-user-name": userName.trim() } : {}),
          },
          body: JSON.stringify({
            username: nextUsername,
            platforms: nextPlatforms,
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
    [history, persistHistory, platforms, userEmail, userName, username],
  );

  const unavailableCount = useMemo(
    () => results.filter((result) => result.status !== "available").length,
    [results],
  );

  return (
    <section className="min-h-screen px-4 py-8 md:px-8 md:py-10">
      <div className="mx-auto grid w-full max-w-7xl gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <header className="panel p-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-[var(--text-dim)]">DASHBOARD</p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">CrossClaim Username Checker</h1>
            <p className="mt-2 text-sm text-[var(--text-dim)]">
              Check availability across {platforms.length} selected platforms with one request.
            </p>
            <div className="mt-4 grid gap-2 md:grid-cols-2">
              <input
                className="rounded-xl border border-[var(--line)] bg-black/10 px-3 py-2 text-sm outline-none"
                placeholder="Email for Convex search history (optional)"
                value={userEmail}
                onChange={(event) => {
                  const value = event.target.value;
                  setUserEmail(value);
                  persistUser(value, userName);
                }}
              />
              <input
                className="rounded-xl border border-[var(--line)] bg-black/10 px-3 py-2 text-sm outline-none"
                placeholder="Display name (optional)"
                value={userName}
                onChange={(event) => {
                  const value = event.target.value;
                  setUserName(value);
                  persistUser(userEmail, value);
                }}
              />
            </div>
          </header>

          <UsernameInput value={username} onChange={setUsername} onSubmit={() => void runCheck()} loading={loading} />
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
      <Toast message={toast} kind={toastKind} />
    </section>
  );
}
