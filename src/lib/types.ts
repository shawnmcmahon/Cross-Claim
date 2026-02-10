export const ALL_STATUSES = ["available", "taken", "banned", "error"] as const;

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
};

export type CheckResponse = {
  username: string;
  checkedAt: number;
  results: UsernameResult[];
  suggestions: string[];
};
