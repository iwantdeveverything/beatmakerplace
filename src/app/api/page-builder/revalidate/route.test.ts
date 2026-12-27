import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetRateLimiterForTests } from '../../../../modules/security/infrastructure/rate-limiter';

const mockRevalidateTag = vi.fn();
const mockMetric = vi.fn();
const mockGetUser = vi.fn();

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  revalidateTag: (...args: unknown[]) => mockRevalidateTag(...args),
}));

vi.mock('@vercel/functions', () => ({
  metric: (...args: unknown[]) => mockMetric(...args),
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: {
      getUser: (...args: unknown[]) => mockGetUser(...args),
    },
  }),
}));

import { POST } from './route';

function makeRequest(headers: Record<string, string> = {}): Request {
  return new Request('https://beatmakerplace.example/api/page-builder/revalidate', {
    method: 'POST',
    headers: {
      'x-forwarded-for': '203.0.113.10',
      ...headers,
    },
  });
}

describe('POST /api/page-builder/revalidate', () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  beforeEach(() => {
    resetRateLimiterForTests();
    mockRevalidateTag.mockReset();
    mockMetric.mockReset();
    mockGetUser.mockReset();
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_test_key';
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = originalKey;
  });

  it('rejects requests without a Bearer token with 401 and no-store', async () => {
    const res = await POST(makeRequest());
    expect(res.status).toBe(401);
    expect(res.headers.get('Cache-Control')).toBe('no-store, max-age=0');
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it('rejects invalid JWTs with 401', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: new Error('Invalid JWT'),
    });

    const res = await POST(
      makeRequest({ Authorization: 'Bearer bad-token' })
    );
    expect(res.status).toBe(401);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it('rejects authenticated non-admin users including spoofed user_metadata.role with 403', async () => {
    mockGetUser.mockResolvedValue({
      data: {
        user: {
          id: 'user-1',
          app_metadata: { role: 'customer' },
          user_metadata: { role: 'admin' },
        },
      },
      error: null,
    });

    const res = await POST(
      makeRequest({ Authorization: 'Bearer customer-token' })
    );
    expect(res.status).toBe(403);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it('immediately expires page-builder cache tag for verified admins with 200', async () => {
    mockGetUser.mockResolvedValue({
      data: {
        user: {
          id: 'admin-1',
          app_metadata: { role: 'admin' },
          user_metadata: {},
        },
      },
      error: null,
    });

    const res = await POST(
      makeRequest({ Authorization: 'Bearer admin-token' })
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store, max-age=0');
    expect(mockRevalidateTag).toHaveBeenCalledTimes(1);
    expect(mockRevalidateTag).toHaveBeenCalledWith('page-builder', { expire: 0 });
    expect(mockMetric).toHaveBeenCalledWith('page_builder.revalidate', 1, {
      outcome: 'success',
    });
  });

  it('fails closed with 503 when Supabase is not configured', async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    const res = await POST(
      makeRequest({ Authorization: 'Bearer some-token' })
    );
    expect(res.status).toBe(503);
    expect(mockRevalidateTag).not.toHaveBeenCalled();
  });

  it('enforces per-IP rate limit with 429 and Retry-After header', async () => {
    mockGetUser.mockResolvedValue({
      data: {
        user: {
          id: 'admin-1',
          app_metadata: { role: 'admin' },
        },
      },
      error: null,
    });

    for (let i = 0; i < 30; i += 1) {
      const ok = await POST(
        makeRequest({
          'x-forwarded-for': '198.51.100.7',
          Authorization: 'Bearer admin-token',
        })
      );
      expect(ok.status).toBe(200);
    }

    const limited = await POST(
      makeRequest({
        'x-forwarded-for': '198.51.100.7',
        Authorization: 'Bearer admin-token',
      })
    );
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get('Retry-After'))).toBeGreaterThan(0);
  });
});
