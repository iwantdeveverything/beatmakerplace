import { TurnstileAction } from '../domain/turnstile.validation';

interface RateLimitRule {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const DEFAULT_RULE: RateLimitRule = {
  maxRequests: 20,
  windowMs: 10 * 60 * 1000,
};

const ACTION_RULES: Partial<Record<TurnstileAction, RateLimitRule>> = {
  admin_login: { maxRequests: 5, windowMs: 15 * 60 * 1000 },
  customer_login: { maxRequests: 8, windowMs: 10 * 60 * 1000 },
  customer_register: { maxRequests: 8, windowMs: 10 * 60 * 1000 },
};

interface RateLimitEntry {
  timestamps: number[];
  windowMs: number;
}

const requestLog = new Map<string, RateLimitEntry>();

export function checkEndpointRateLimit(
  ip: string,
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
  now: number = Date.now()
): RateLimitResult {
  const safeIp = ip.trim() || 'unknown';
  const key = `${safeIp}:${bucketKey}`;
  const cutoff = now - windowMs;

  const existing = requestLog.get(key)?.timestamps ?? [];
  const activeTimestamps = existing.filter((ts) => ts > cutoff);

  if (activeTimestamps.length >= maxRequests) {
    const oldest = activeTimestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    requestLog.set(key, { timestamps: activeTimestamps, windowMs });
    return { allowed: false, retryAfterSeconds };
  }

  activeTimestamps.push(now);
  requestLog.set(key, { timestamps: activeTimestamps, windowMs });

  // Opportunistic cleanup to keep memory bounded in long-lived runtimes.
  // Prune each bucket against its own windowMs to prevent cross-bucket eviction.
  if (requestLog.size > 2000) {
    for (const [entryKey, entry] of requestLog.entries()) {
      const entryCutoff = now - entry.windowMs;
      const pruned = entry.timestamps.filter((ts) => ts > entryCutoff);
      if (pruned.length === 0) {
        requestLog.delete(entryKey);
      } else {
        requestLog.set(entryKey, { timestamps: pruned, windowMs: entry.windowMs });
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkTurnstileRateLimit(
  ip: string,
  action: TurnstileAction,
  now: number = Date.now()
): RateLimitResult {
  const rule = ACTION_RULES[action] ?? DEFAULT_RULE;
  return checkEndpointRateLimit(
    ip,
    action,
    rule.maxRequests,
    rule.windowMs,
    now
  );
}

export function resetRateLimiterForTests(): void {
  requestLog.clear();
}
