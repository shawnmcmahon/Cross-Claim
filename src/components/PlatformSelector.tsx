"use client";

import { PLATFORM_CONFIGS } from "@/lib/platforms";
import type { PlatformKey } from "@/lib/types";

type PlatformSelectorProps = {
  selected: PlatformKey[];
  onChange: (platforms: PlatformKey[]) => void;
  disabled?: boolean;
};

export default function PlatformSelector({
  selected,
  onChange,
  disabled = false,
}: PlatformSelectorProps) {
  const togglePlatform = (platform: PlatformKey) => {
    if (selected.includes(platform)) {
      onChange(selected.filter((candidate) => candidate !== platform));
      return;
    }
    onChange([...selected, platform]);
  };

  const allSelected = selected.length === PLATFORM_CONFIGS.length;

  return (
    <div className="panel p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--text-dim)]">Platforms</h2>
        <button
          type="button"
          disabled={disabled}
          onClick={() =>
            onChange(allSelected ? [] : PLATFORM_CONFIGS.map((platform) => platform.key))
          }
          className="text-xs font-medium text-[var(--info)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {allSelected ? "Clear all" : "Select all"}
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PLATFORM_CONFIGS.map((platform) => {
          const Icon = platform.icon;
          const isChecked = selected.includes(platform.key);
          return (
            <label
              key={platform.key}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                isChecked
                  ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_15%,transparent)]"
                  : "border-[var(--line)]"
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                disabled={disabled}
                onChange={() => togglePlatform(platform.key)}
              />
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full border ${platform.badgeStyle}`}
              >
                <Icon size={12} />
              </span>
              <span>{platform.label}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
