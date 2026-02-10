import { PLATFORM_MAP } from "@/lib/platforms";
import { generateCandidateSuggestions } from "@/lib/suggestions";
import { getCachedPlatformResult, upsertCachedPlatformResult } from "@/lib/convexHttp";
import type {
  CheckPayload,
  CheckResponse,
  PlatformKey,
  UsernameResult,
  UsernameStatus,
} from "@/lib/types";

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/127.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6_1) AppleWebKit/605.1.15 Version/17.6 Safari/605.1.15",
  "Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0",
];

const MAX_ATTEMPTS = 3;
const LOCAL_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const localCache = new Map<string, UsernameResult>();

type CheckRule = {
  availableByStatus?: number[];
  takenHints?: string[];
  availableHints?: string[];
  treatOkAsTaken?: boolean;
};

const CHECK_RULES: Record<PlatformKey, CheckRule> = {
  youtube: {
    availableByStatus: [404],
    treatOkAsTaken: true,
  },
  twitch: {
    availableHints: ["unless you've got a time machine", "this channel is unavailable"],
    treatOkAsTaken: true,
  },
  tiktok: {
    availableByStatus: [404],
    availableHints: ["couldn't find this account"],
  },
  facebook: {
    availableHints: ["page isn't available", "content isn't available"],
    treatOkAsTaken: true,
  },
  linkedin: {
    availableByStatus: [404],
    availableHints: ["profile not found"],
    treatOkAsTaken: true,
  },
  instagram: {
    availableHints: ["sorry, this page isn't available"],
    treatOkAsTaken: true,
  },
  x: {
    availableHints: ["this account doesn't exist"],
    treatOkAsTaken: true,
  },
  telegram: {
    takenHints: ["if you have telegram, you can contact"],
    availableHints: ["username is not occupied"],
    treatOkAsTaken: true,
  },
  steam: {
    availableHints: ["the specified profile could not be found"],
    treatOkAsTaken: true,
  },
  amazon: {
    availableByStatus: [404],
  },
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeText(raw: string): string {
  return raw.toLowerCase().replace(/\s+/g, " ");
}

function pickUserAgent(attempt: number): string {
  return USER_AGENTS[attempt % USER_AGENTS.length] ?? USER_AGENTS[0];
}

function normalizeUsername(input: string): string {
  return input
    .trim()
    .replace(/^@+/, "")
    .replace(/[^a-zA-Z0-9._]/g, "")
    .slice(0, 30);
}

function getStatusResult(
  platform: PlatformKey,
  username: string,
  status: UsernameStatus,
  checkedAt: number,
  detail?: string,
): UsernameResult {
  return {
    platform,
    available: status === "available",
    status,
    url: PLATFORM_MAP[platform].profileUrl(username),
    checkedAt,
    detail,
  };
}

function includesAny(text: string, fragments: string[] = []): boolean {
  return fragments.some((fragment) => text.includes(fragment.toLowerCase()));
}

function isUsernameStatus(value: string): value is UsernameStatus {
  return value === "available" || value === "taken" || value === "error";
}

async function cacheResult(cacheKey: string, username: string, result: UsernameResult) {
  localCache.set(cacheKey, result);
  await upsertCachedPlatformResult(result, username);
}

async function checkSinglePlatform(
  platform: PlatformKey,
  username: string,
  options?: { forceRefresh?: boolean },
): Promise<UsernameResult> {
  const checkedAt = Date.now();
  const rule = CHECK_RULES[platform];
  const url = PLATFORM_MAP[platform].profileUrl(username);
  const cacheKey = `${platform}:${username.toLowerCase()}`;

  const shouldBypassCache = options?.forceRefresh === true;

  const localHit = localCache.get(cacheKey);
  if (!shouldBypassCache && localHit && checkedAt - localHit.checkedAt < LOCAL_CACHE_TTL_MS) {
    return {
      ...localHit,
      detail: "Local cache hit",
    };
  }

  const convexHit = shouldBypassCache ? null : await getCachedPlatformResult(platform, username);
  if (!shouldBypassCache && convexHit && checkedAt - convexHit.checkedAt < LOCAL_CACHE_TTL_MS && isUsernameStatus(convexHit.status)) {
    const cached = getStatusResult(platform, username, convexHit.status, convexHit.checkedAt, "Convex cache hit");
    localCache.set(cacheKey, cached);
    return cached;
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": pickUserAgent(attempt),
          Accept: "text/html,application/xhtml+xml,application/xml",
        },
        cache: "no-store",
      });

      const text = normalizeText(await response.text());

      if (rule.availableByStatus?.includes(response.status) || response.status === 404) {
        const result = getStatusResult(platform, username, "available", checkedAt, `HTTP ${response.status}`);
        await cacheResult(cacheKey, username, result);
        return result;
      }

      if (includesAny(text, rule.availableHints)) {
        const result = getStatusResult(platform, username, "available", checkedAt, "Availability cue detected");
        await cacheResult(cacheKey, username, result);
        return result;
      }

      if (includesAny(text, rule.takenHints)) {
        const result = getStatusResult(platform, username, "taken", checkedAt, "Taken cue detected");
        await cacheResult(cacheKey, username, result);
        return result;
      }

      if (response.ok && rule.treatOkAsTaken) {
        const result = getStatusResult(platform, username, "taken", checkedAt, `HTTP ${response.status}`);
        await cacheResult(cacheKey, username, result);
        return result;
      }

      if (response.status === 403 || response.status === 429) {
        if (attempt < MAX_ATTEMPTS - 1) {
          await sleep(250 * 2 ** attempt);
          continue;
        }
      }

      return getStatusResult(platform, username, "error", checkedAt, `HTTP ${response.status}`);
    } catch (error) {
      if (attempt < MAX_ATTEMPTS - 1) {
        await sleep(250 * 2 ** attempt);
        continue;
      }

      return getStatusResult(
        platform,
        username,
        "error",
        checkedAt,
        error instanceof Error ? error.message : "Unknown network error",
      );
    }
  }

  return getStatusResult(platform, username, "error", checkedAt, "Retry budget exhausted");
}

export async function checkUsernameAvailability(payload: CheckPayload): Promise<CheckResponse> {
  const checkedAt = Date.now();
  const username = normalizeUsername(payload.username);
  if (username.length < 3) {
    return {
      username,
      checkedAt,
      results: [],
      suggestions: [],
    };
  }

  const platforms = payload.platforms.filter((platform): platform is PlatformKey => platform in PLATFORM_MAP);

  const results = await Promise.all(
    platforms.map((platform) =>
      checkSinglePlatform(platform, username, { forceRefresh: payload.forceRefresh }),
    ),
  );
  const unavailablePlatforms = results
    .filter((result) => result.status !== "available")
    .map((result) => result.platform);

  let suggestions: string[] = [];
  if (unavailablePlatforms.length > 0) {
    const candidates = generateCandidateSuggestions(username);
    suggestions = await filterSuggestions(candidates, platforms);
  }

  return {
    username,
    checkedAt,
    results,
    suggestions,
  };
}

async function filterSuggestions(candidates: string[], platforms: PlatformKey[]): Promise<string[]> {
  const accepted: string[] = [];
  for (const candidate of candidates) {
    const checks = await Promise.all(platforms.map((platform) => checkSinglePlatform(platform, candidate)));
    const isEverywhereAvailable = checks.every((result) => result.status === "available");
    if (isEverywhereAvailable) {
      accepted.push(candidate);
    }
    if (accepted.length === 3) break;
  }
  return accepted;
}
