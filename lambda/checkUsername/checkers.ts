import type { PlatformKey, UsernameResult } from "../../src/lib/types";

const PLATFORM_URLS: Record<PlatformKey, (username: string) => string> = {
  youtube: (u) => `https://www.youtube.com/@${u}`,
  twitch: (u) => `https://www.twitch.tv/${u}`,
  tiktok: (u) => `https://www.tiktok.com/@${u}`,
  facebook: (u) => `https://www.facebook.com/${u}`,
  linkedin: (u) => `https://www.linkedin.com/in/${u}`,
  instagram: (u) => `https://www.instagram.com/${u}`,
  x: (u) => `https://x.com/${u}`,
  telegram: (u) => `https://t.me/${u}`,
  steam: (u) => `https://steamcommunity.com/id/${u}`,
  amazon: (u) => `https://www.amazon.com/live/channel/${u}`,
};

const PLATFORM_RULES: Record<
  PlatformKey,
  {
    availableStatus?: number[];
    availableHints?: string[];
    takenHints?: string[];
  }
> = {
  youtube: { availableStatus: [404] },
  twitch: { availableHints: ["unless you've got a time machine"] },
  tiktok: { availableStatus: [404] },
  facebook: { availableHints: ["page isn't available", "content isn't available"] },
  linkedin: { availableStatus: [404] },
  instagram: { availableHints: ["sorry, this page isn't available"] },
  x: { availableHints: ["this account doesn't exist"] },
  telegram: { takenHints: ["if you have telegram, you can contact"] },
  steam: { availableHints: ["the specified profile could not be found"] },
  amazon: { availableStatus: [404] },
};

function includesHint(text: string, hints?: string[]) {
  if (!hints || hints.length === 0) return false;
  return hints.some((hint) => text.includes(hint.toLowerCase()));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runPlatformCheck(
  platform: PlatformKey,
  username: string,
): Promise<UsernameResult> {
  const url = PLATFORM_URLS[platform](username);
  const rule = PLATFORM_RULES[platform];
  const checkedAt = Date.now();

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/127.0 Safari/537.36",
        },
      });

      const text = (await response.text()).toLowerCase();
      if (rule.availableStatus?.includes(response.status) || includesHint(text, rule.availableHints)) {
        return { platform, available: true, status: "available", url, checkedAt };
      }
      if (includesHint(text, ["suspended", "disabled", "banned"])) {
        return { platform, available: false, status: "banned", url, checkedAt };
      }
      if (response.ok || includesHint(text, rule.takenHints)) {
        return { platform, available: false, status: "taken", url, checkedAt };
      }
      if (attempt < 2) {
        await sleep(250 * 2 ** attempt);
        continue;
      }
      return { platform, available: false, status: "error", url, checkedAt, detail: `HTTP ${response.status}` };
    } catch (error) {
      if (attempt < 2) {
        await sleep(250 * 2 ** attempt);
        continue;
      }
      return {
        platform,
        available: false,
        status: "error",
        url,
        checkedAt,
        detail: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  return { platform, available: false, status: "error", url, checkedAt };
}
