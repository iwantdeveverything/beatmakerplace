import { beforeEach, describe, expect, it } from 'vitest';
import {
  checkTurnstileRateLimit,
  resetRateLimiterForTests,
} from './rate-limiter';

describe('Turnstile Rate Limiter', () => {
  beforeEach(() => {
    resetRateLimiterForTests();
  });

  it('enforces 5 attempts per 15 minutes for admin_login', () => {
    const start = 1_000_000;
    for (let i = 0; i < 5; i++) {
      expect(checkTurnstileRateLimit('203.0.113.10', 'admin_login', start + i).allowed).toBe(true);
    }

    const blocked = checkTurnstileRateLimit('203.0.113.10', 'admin_login', start + 1000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // After 15 minutes + 1ms, the window allows new attempts
    const afterWindow = checkTurnstileRateLimit(
      '203.0.113.10',
      'admin_login',
      start + 15 * 60 * 1000 + 1
    );
    expect(afterWindow.allowed).toBe(true);
  });

  it('isolates limits per IP and action', () => {
    const start = 2_000_000;
    for (let i = 0; i < 5; i++) {
      checkTurnstileRateLimit('198.51.100.1', 'admin_login', start + i);
    }

    expect(checkTurnstileRateLimit('198.51.100.2', 'admin_login', start + 10).allowed).toBe(true);
    expect(checkTurnstileRateLimit('198.51.100.1', 'profile_save', start + 10).allowed).toBe(true);
  });
});
