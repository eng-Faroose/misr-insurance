import { headers } from 'next/headers';

// shortcut: in-memory rate limit, per serverless instance on Vercel; upgrade to shared KV/DB if a strict global limit is needed.
const g = globalThis as unknown as { __rateBuckets?: Map<string, number[]> };

function bucketMap(): Map<string, number[]> {
  if (!g.__rateBuckets) g.__rateBuckets = new Map();
  return g.__rateBuckets;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterMs: number;
}

export function consumeRateLimit(keys: string[], limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const map = bucketMap();
  if (map.size > 5000) {
    for (const [key, hits] of map) {
      if (!hits.some((ts) => now - ts < windowMs)) map.delete(key);
    }
  }

  const entries = keys.map((key) => ({
    key,
    hits: (map.get(key) ?? []).filter((ts) => now - ts < windowMs),
  }));

  let allowed = true;
  let retryAfterMs = 0;
  for (const entry of entries) {
    if (entry.hits.length >= limit) {
      allowed = false;
      retryAfterMs = Math.max(retryAfterMs, windowMs - (now - entry.hits[0]));
    }
  }

  if (allowed) {
    for (const entry of entries) {
      entry.hits.push(now);
      map.set(entry.key, entry.hits);
    }
    return { allowed: true, retryAfterMs: 0 };
  }

  for (const entry of entries) map.set(entry.key, entry.hits);
  return { allowed: false, retryAfterMs: Math.max(1000, retryAfterMs) };
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim() || 'unknown';
  return h.get('x-real-ip')?.trim() || 'unknown';
}
