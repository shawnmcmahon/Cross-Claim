"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { PLATFORM_CONFIGS } from "@/lib/platforms";
import { computeBrandFitScore } from "@/lib/brandFitScore";
import type { CheckResponse, PlatformKey, SearchHistoryItem, UsernameResult } from "@/lib/types";

const HISTORY_STORAGE_KEY = "crossclaim.history.v1";

export function useDashboard() {
  const { user, isLoaded } = useUser();
  const [username, setUsername] = useState("");
  const [platforms, setPlatforms] = useState<PlatformKey[]>(
    PLATFORM_CONFIGS.map((p) => p.key),
  );
  const [results, setResults] = useState<UsernameResult[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [pendingPlatforms, setPendingPlatforms] = useState<PlatformKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; kind: "error" | "info" } | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as SearchHistoryItem[];
      setHistory(parsed.slice(0, 8));
    } catch {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetch("/api/searches")
        .then((r) => (r.ok ? r.json() : null))
        .then((data: SearchHistoryItem[] | null) => {
          if (data && data.length > 0) {
            setHistory((prev) => {
              const ids = new Set(prev.map((i) => i.id));
              const merged = [...prev];
              for (const item of data) {
                if (!ids.has(item.id)) merged.push(item);
              }
              return merged.sort((a, b) => b.checkedAt - a.checkedAt).slice(0, 12);
            });
          }
        })
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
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
      const u = (targetUsername ?? username).trim();
      const p = targetPlatforms ?? platforms;
      if (u.length < 3) {
        setToast({ message: "Username must be at least 3 characters.", kind: "error" });
        return;
      }
      if (p.length === 0) {
        setToast({ message: "Select at least one platform.", kind: "error" });
        return;
      }

      setLoading(true);
      setPendingPlatforms(p);
      setResults([]);
      setSuggestions([]);

      try {
        const res = await fetch("/api/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: u,
            platforms: p,
            forceRefresh: options?.forceRefresh === true,
          }),
        });

        if (!res.ok) throw new Error(`Check failed (HTTP ${res.status})`);

        const payload = (await res.json()) as CheckResponse;
        setUsername(payload.username);
        setPendingPlatforms([]);
        setResults(payload.results);
        setSuggestions(payload.suggestions);

        const item: SearchHistoryItem = {
          id: `${payload.username}-${payload.checkedAt}`,
          username: payload.username,
          platforms: [...p],
          results: payload.results,
          suggestions: payload.suggestions,
          checkedAt: payload.checkedAt,
        };
        const next = [item, ...history.filter((h) => h.id !== item.id)].slice(0, 12);
        persistHistory(next);
        setToast({ message: "Search complete.", kind: "info" });
      } catch (err) {
        setPendingPlatforms([]);
        setToast({ message: err instanceof Error ? err.message : "Request failed.", kind: "error" });
      } finally {
        setLoading(false);
      }
    },
    [history, persistHistory, platforms, username],
  );

  const viewHistoryItem = useCallback((item: SearchHistoryItem) => {
    setUsername(item.username);
    setPlatforms(item.platforms);
    setResults(item.results);
    setSuggestions(item.suggestions ?? []);
    setPendingPlatforms([]);
  }, []);

  const recheckHistoryItem = useCallback(
    (item: SearchHistoryItem) => {
      setUsername(item.username);
      setPlatforms(item.platforms);
      void runCheck(item.username, item.platforms, { forceRefresh: true });
    },
    [runCheck],
  );

  const unavailableCount = useMemo(
    () => results.filter((r) => r.status !== "available").length,
    [results],
  );

  const brandFit = useMemo(
    () => computeBrandFitScore(username, results),
    [username, results],
  );

  return {
    user,
    isLoaded,
    username,
    setUsername,
    platforms,
    setPlatforms,
    results,
    suggestions,
    history,
    pendingPlatforms,
    loading,
    toast,
    setToast,
    runCheck,
    viewHistoryItem,
    recheckHistoryItem,
    unavailableCount,
    brandFit,
  };
}
