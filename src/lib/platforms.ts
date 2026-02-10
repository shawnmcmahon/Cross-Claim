import {
  Clapperboard,
  Gamepad2,
  Instagram,
  Linkedin,
  MessageCircle,
  MonitorPlay,
  PlaySquare,
  Radio,
  Tv,
  Youtube,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { PlatformKey } from "@/lib/types";

export type PlatformConfig = {
  key: PlatformKey;
  label: string;
  icon: LucideIcon;
  badgeStyle: string;
  profileUrl: (username: string) => string;
};

export const PLATFORM_CONFIGS: PlatformConfig[] = [
  {
    key: "youtube",
    label: "YouTube",
    icon: Youtube,
    badgeStyle: "bg-red-500/20 text-red-300 border-red-400/30",
    profileUrl: (u) => `https://www.youtube.com/@${u}`,
  },
  {
    key: "twitch",
    label: "Twitch",
    icon: MonitorPlay,
    badgeStyle: "bg-violet-500/20 text-violet-300 border-violet-400/30",
    profileUrl: (u) => `https://www.twitch.tv/${u}`,
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: Clapperboard,
    badgeStyle: "bg-zinc-500/20 text-zinc-200 border-zinc-400/30",
    profileUrl: (u) => `https://www.tiktok.com/@${u}`,
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: Radio,
    badgeStyle: "bg-blue-500/20 text-blue-300 border-blue-400/30",
    profileUrl: (u) => `https://www.facebook.com/${u}`,
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: Linkedin,
    badgeStyle: "bg-sky-500/20 text-sky-300 border-sky-400/30",
    profileUrl: (u) => `https://www.linkedin.com/in/${u}`,
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: Instagram,
    badgeStyle: "bg-pink-500/20 text-pink-300 border-pink-400/30",
    profileUrl: (u) => `https://www.instagram.com/${u}`,
  },
  {
    key: "x",
    label: "X",
    icon: MessageCircle,
    badgeStyle: "bg-slate-500/20 text-slate-300 border-slate-400/30",
    profileUrl: (u) => `https://x.com/${u}`,
  },
  {
    key: "telegram",
    label: "Telegram",
    icon: PlaySquare,
    badgeStyle: "bg-cyan-500/20 text-cyan-300 border-cyan-400/30",
    profileUrl: (u) => `https://t.me/${u}`,
  },
  {
    key: "steam",
    label: "Steam",
    icon: Gamepad2,
    badgeStyle: "bg-indigo-500/20 text-indigo-300 border-indigo-400/30",
    profileUrl: (u) => `https://steamcommunity.com/id/${u}`,
  },
  {
    key: "amazon",
    label: "Amazon Live",
    icon: Tv,
    badgeStyle: "bg-amber-500/20 text-amber-300 border-amber-400/30",
    profileUrl: (u) => `https://www.amazon.com/live/channel/${u}`,
  },
];

export const PLATFORM_MAP = Object.fromEntries(
  PLATFORM_CONFIGS.map((platform) => [platform.key, platform]),
) as Record<PlatformKey, PlatformConfig>;
