interface RateBucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, RateBucket>();

// Global daily cap for AI intake calls: 500 calls/day * ~$0.001 worst-case = ~$0.50/day (far below $5/day)
export const DAILY_INTAKE_CAP = 500;
let dailyCount = 0;
let dailyResetAt = Date.now() + 24 * 60 * 60 * 1000;

export function checkIpRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    ipBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
}

export function checkAndIncrementDailyIntakeCap(): boolean {
  const now = Date.now();
  if (now >= dailyResetAt) {
    dailyCount = 0;
    dailyResetAt = now + 24 * 60 * 60 * 1000;
  }
  if (dailyCount >= DAILY_INTAKE_CAP) {
    return false;
  }
  dailyCount += 1;
  return true;
}
