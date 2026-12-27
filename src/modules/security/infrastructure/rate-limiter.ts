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

const requestLog = new Map<string, number[]>();

export function checkTurnstileRateLimit(
  ip: string,
  action: TurnstileAction,
  now: number = Date.now()
): RateLimitResult {
  const rule = ACTION_RULES[action] ?? DEFAULT_RULE;
  const safeIp = ip.trim() || 'unknown';
  const key = `${safeIp}:${action}`;
  const cutoff = now - rule.windowMs;

  const existing = requestLog.get(key) ?? [];
  const activeTimestamps = existing.filter((ts) => ts > cutoff);

  if (activeTimestamps.length >= rule.maxRequests) {
    const oldest = activeTimestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + rule.windowMs - now) / 1000)
    );
    requestLog.set(key, activeTimestamps);
    return { allowed: false, retryAfterSeconds };
  }

  activeTimestamps.push(now);
  requestLog.set(key, activeTimestamps);

  // Opportunistic cleanup to keep memory bounded in long-lived runtimes
  if (requestLog.size > 2000) {
    for (const [entryKey, timestamps] of requestLog.entries()) {
      const pruned = timestamps.filter((ts) => ts > cutoff);
      if (pruned.length === 0) {
        requestLog.delete(entryKey);
      } else {
        requestLog.set(entryKey, pruned);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimiterForTests(): void {
  requestLog.clear();
}
