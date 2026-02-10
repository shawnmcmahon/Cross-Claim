import type { PlatformKey, UsernameResult } from "@/lib/types";

type ConvexResponse<T> =
  | { status: "success"; value: T }
  | { status: "error"; errorMessage?: string };

export type SavedSearchPayload = {
  email: string;
  name?: string;
  username: string;
  platforms: PlatformKey[];
  results: UsernameResult[];
  suggestions: string[];
};

function getConvexUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
  if (!value) return null;
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

async function callConvex<T>(
  kind: "query" | "mutation",
  path: string,
  args: Record<string, unknown>,
): Promise<T> {
  const baseUrl = getConvexUrl();
  if (!baseUrl) {
    throw new Error("Convex URL is not configured.");
  }

  const response = await fetch(`${baseUrl}/api/${kind}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      path,
      args,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Convex ${kind} failed with HTTP ${response.status}.`);
  }

  const payload = (await response.json()) as ConvexResponse<T>;
  if (payload.status !== "success") {
    throw new Error(payload.errorMessage ?? `Convex ${kind} failed.`);
  }

  return payload.value;
}

export async function getCachedPlatformResult(platform: string, username: string) {
  try {
    return await callConvex<{
      available: boolean;
      status: string;
      checkedAt: number;
    } | null>("query", "cache:getCacheEntry", {
      platform,
      username,
    });
  } catch {
    return null;
  }
}

export async function upsertCachedPlatformResult(result: UsernameResult, username: string) {
  try {
    await callConvex("mutation", "cache:upsertCacheEntry", {
      platform: result.platform,
      username,
      available: result.available,
      status: result.status,
    });
  } catch {
    // Skip persistence errors to avoid blocking checks.
  }
}

export async function saveSearchToConvex(payload: SavedSearchPayload) {
  const userId = await callConvex<string>("mutation", "users:upsert", {
    email: payload.email,
    name: payload.name,
  });

  await callConvex("mutation", "searches:saveSearch", {
    userId,
    username: payload.username,
    platforms: payload.platforms,
    results: payload.results.map((result) => ({
      platform: result.platform,
      available: result.available,
      status: result.status,
      url: result.url,
    })),
    suggestions: payload.suggestions,
  });
}
