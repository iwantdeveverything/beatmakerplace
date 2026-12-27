import { describe, expect, it, vi } from 'vitest';
import { verifyTurnstileToken } from './turnstile-verifier.service';

describe('Turnstile Server-Side Verifier', () => {
  it('fails closed in production when secret or hostnames are missing', async () => {
    const fetchMock = vi.fn();

    const missingSecret = await verifyTurnstileToken({
      token: 'valid-token',
      action: 'admin_login',
      env: { NODE_ENV: 'production', TURNSTILE_HOSTNAMES: 'beatmakerplace.vercel.app' },
      fetchImpl: fetchMock,
    });
    expect(missingSecret.ok).toBe(false);
    expect(missingSecret.status).toBe(503);

    const missingHosts = await verifyTurnstileToken({
      token: 'valid-token',
      action: 'admin_login',
      env: {
        NODE_ENV: 'production',
        TURNSTILE_SECRET_KEY: 'real-secret',
        TURNSTILE_HOSTNAMES: 'localhost, 127.0.0.1',
      },
      fetchImpl: fetchMock,
    });
    expect(missingHosts.ok).toBe(false);
    expect(missingHosts.status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('requires success, exact action, and approved hostname with real credentials', async () => {
    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        action: 'custom_beat_brief',
        hostname: 'beatmakerplace.vercel.app',
      }),
    });

    const okResult = await verifyTurnstileToken({
      token: 'real-token',
      action: 'custom_beat_brief',
      remoteIp: '203.0.113.5',
      env: {
        NODE_ENV: 'production',
        TURNSTILE_SECRET_KEY: 'real-secret',
        TURNSTILE_HOSTNAMES: 'beatmakerplace.vercel.app',
      },
      fetchImpl: okFetch,
    });
    expect(okResult).toEqual({ ok: true, status: 200 });

    const badActionFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        action: 'admin_login',
        hostname: 'beatmakerplace.vercel.app',
      }),
    });
    const badAction = await verifyTurnstileToken({
      token: 'real-token',
      action: 'custom_beat_brief',
      env: {
        NODE_ENV: 'production',
        TURNSTILE_SECRET_KEY: 'real-secret',
        TURNSTILE_HOSTNAMES: 'beatmakerplace.vercel.app',
      },
      fetchImpl: badActionFetch,
    });
    expect(badAction.ok).toBe(false);
    expect(badAction.status).toBe(403);

    const badHostFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        action: 'custom_beat_brief',
        hostname: 'evil.example.com',
      }),
    });
    const badHost = await verifyTurnstileToken({
      token: 'real-token',
      action: 'custom_beat_brief',
      env: {
        NODE_ENV: 'production',
        TURNSTILE_SECRET_KEY: 'real-secret',
        TURNSTILE_HOSTNAMES: 'beatmakerplace.vercel.app',
      },
      fetchImpl: badHostFetch,
    });
    expect(badHost.ok).toBe(false);
    expect(badHost.status).toBe(403);
  });

  it('fails closed on siteverify network error', async () => {
    const failingFetch = vi.fn().mockRejectedValue(new Error('network down'));
    const res = await verifyTurnstileToken({
      token: 'real-token',
      action: 'admin_login',
      env: {
        NODE_ENV: 'production',
        TURNSTILE_SECRET_KEY: 'real-secret',
        TURNSTILE_HOSTNAMES: 'beatmakerplace.vercel.app',
      },
      fetchImpl: failingFetch,
    });
    expect(res.ok).toBe(false);
    expect(res.status).toBe(403);
  });

  it('uses Cloudflare dummy test secret only outside production when unconfigured', async () => {
    const devFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        hostname: 'example.com',
      }),
    });

    const devRes = await verifyTurnstileToken({
      token: 'XXXX.DUMMY.TOKEN.XXXX',
      action: 'customer_login',
      env: { NODE_ENV: 'development' },
      fetchImpl: devFetch,
    });
    expect(devRes).toEqual({ ok: true, status: 200 });
    expect(devFetch).toHaveBeenCalledTimes(1);
    const callBody = devFetch.mock.calls[0]?.[1]?.body as URLSearchParams;
    expect(callBody.get('secret')).toBe('1x0000000000000000000000000000000AA');
  });
});
