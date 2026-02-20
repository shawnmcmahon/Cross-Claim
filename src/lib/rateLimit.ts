const buckets = new Map<string, { tokens: number; lastRefill: number }>();

const MAX_TOKENS = 20;
const REFILL_RATE_MS = 60_000;
const TOKENS_PER_REFILL = 10;

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket) {
    bucket = { tokens: MAX_TOKENS, lastRefill: now };
    buckets.set(key, bucket);
  }

  const elapsed = now - bucket.lastRefill;
  if (elapsed >= REFILL_RATE_MS) {
    const refills = Math.floor(elapsed / REFILL_RATE_MS);
    bucket.tokens = Math.min(MAX_TOKENS, bucket.tokens + refills * TOKENS_PER_REFILL);
    bucket.lastRefill = now;
  }

  if (bucket.tokens <= 0) return false;

  bucket.tokens -= 1;
  return true;
}
