import type { UsernameResult } from "@/lib/types";

export type BrandFitScore = {
  overall: number;
  availabilityScore: number;
  collisionCount: number;
  readabilityScore: number;
  breakdown: { label: string; value: number; max: number }[];
};

function readabilityScore(username: string): number {
  let score = 100;

  if (username.length < 4) score -= 25;
  else if (username.length > 20) score -= 20;
  else if (username.length > 15) score -= 10;

  if (/\d{2,}$/.test(username)) score -= 15;

  const vowels = username.match(/[aeiou]/gi)?.length ?? 0;
  if (vowels === 0) score -= 20;

  if (/[._]{2,}/.test(username)) score -= 15;

  if (!/^[a-zA-Z]/.test(username)) score -= 10;

  const segments = username
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[^a-zA-Z]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (segments.length >= 2 && segments.length <= 3) score += 5;

  return Math.max(0, Math.min(100, score));
}

export function computeBrandFitScore(
  username: string,
  results: UsernameResult[],
): BrandFitScore | null {
  if (results.length === 0) return null;

  const available = results.filter((r) => r.status === "available").length;
  const taken = results.filter((r) => r.status === "taken").length;
  const total = results.length;

  const availabilityScore = Math.round((available / total) * 100);
  const collisionPenalty = Math.round((taken / total) * 100);
  const collisionScore = Math.max(0, 100 - collisionPenalty);
  const rScore = readabilityScore(username);

  const overall = Math.round(
    availabilityScore * 0.5 + collisionScore * 0.3 + rScore * 0.2,
  );

  return {
    overall,
    availabilityScore,
    collisionCount: taken,
    readabilityScore: rScore,
    breakdown: [
      { label: "Availability", value: availabilityScore, max: 100 },
      { label: "No Collisions", value: collisionScore, max: 100 },
      { label: "Readability", value: rScore, max: 100 },
    ],
  };
}

export function scoreLabel(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Fair";
  if (score >= 30) return "Weak";
  return "Poor";
}

export function scoreColor(score: number): string {
  if (score >= 85) return "var(--ok)";
  if (score >= 70) return "var(--info)";
  if (score >= 50) return "var(--warn)";
  return "var(--bad)";
}
