export const ALL_STATUSES = ["available", "taken", "error"] as const;

export type UsernameStatus = (typeof ALL_STATUSES)[number];

export type PlatformKey =
  | "youtube"
  | "twitch"
  | "tiktok"
  | "facebook"
  | "linkedin"
  | "instagram"
  | "x"
  | "telegram"
  | "steam"
  | "amazon";

export type UsernameResult = {
  platform: PlatformKey;
  available: boolean;
  status: UsernameStatus;
  url: string;
  checkedAt: number;
  detail?: string;
};

export type CheckPayload = {
  username: string;
  platforms: PlatformKey[];
  forceRefresh?: boolean;
};

export type CheckResponse = {
  username: string;
  checkedAt: number;
  results: UsernameResult[];
  suggestions: string[];
};

export type SearchHistoryItem = {
  id: string;
  username: string;
  platforms: PlatformKey[];
  results: UsernameResult[];
  suggestions: string[];
  checkedAt: number;
};

