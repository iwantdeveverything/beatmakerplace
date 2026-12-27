import { createClient } from '@supabase/supabase-js';
import { metric } from '@vercel/functions';
import { revalidateTag } from 'next/cache';
import { resolveEnvConfig } from '../../../../lib/env';
import { PAGE_BUILDER_CACHE_TAG } from '../../../../modules/page-builder/infrastructure/page-builder-server.loader';
import { checkEndpointRateLimit } from '../../../../modules/security/infrastructure/rate-limiter';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

const REVALIDATE_MAX_REQUESTS = 30;
const REVALIDATE_WINDOW_MS = 10 * 60 * 1000;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function extractBearerToken(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const match = headerValue.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();

  const clientIp = getClientIp(request);
  const rateLimit = checkEndpointRateLimit(
    clientIp,
    'page_builder_revalidate',
    REVALIDATE_MAX_REQUESTS,
    REVALIDATE_WINDOW_MS
  );

  if (!rateLimit.allowed) {
    metric('page_builder.revalidate', 1, { outcome: 'rate_limited' });
    metric('page_builder.revalidate_duration_ms', performance.now() - startedAt, {
      outcome: 'rate_limited',
    });
    return Response.json(
      {
        ok: false,
        error: 'Demasiadas solicitudes de revalidación. Intenta más tarde.',
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const token = extractBearerToken(request.headers.get('authorization'));
  if (!token) {
    metric('page_builder.revalidate', 1, { outcome: 'unauthorized' });
    metric('page_builder.revalidate_duration_ms', performance.now() - startedAt, {
      outcome: 'unauthorized',
    });
    return Response.json(
      { ok: false, error: 'Autenticación requerida.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const env = resolveEnvConfig({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_DEFAULT_WHATSAPP: process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP,
    NEXT_PUBLIC_DEFAULT_BRAND_NAME: process.env.NEXT_PUBLIC_DEFAULT_BRAND_NAME,
  });

  if (!env.isSupabaseConfigured) {
    metric('page_builder.revalidate', 1, { outcome: 'unconfigured' });
    metric('page_builder.revalidate_duration_ms', performance.now() - startedAt, {
      outcome: 'unconfigured',
    });
    return Response.json(
      { ok: false, error: 'Servicio de autenticación no configurado.' },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const client = createClient(env.supabase.url, env.supabase.publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  let authUser: { app_metadata?: Record<string, unknown> } | null = null;
  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) {
      metric('page_builder.revalidate', 1, { outcome: 'unauthorized' });
      metric('page_builder.revalidate_duration_ms', performance.now() - startedAt, {
        outcome: 'unauthorized',
      });
      return Response.json(
        { ok: false, error: 'Sesión inválida o expirada.' },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }
    authUser = data.user;
  } catch {
    metric('page_builder.revalidate', 1, { outcome: 'auth_error' });
    metric('page_builder.revalidate_duration_ms', performance.now() - startedAt, {
      outcome: 'auth_error',
    });
    return Response.json(
      { ok: false, error: 'No se pudo verificar la sesión. Intenta de nuevo.' },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  // Strictly require server-controlled app_metadata.role; never trust user_metadata.
  if (authUser.app_metadata?.role !== 'admin') {
    metric('page_builder.revalidate', 1, { outcome: 'forbidden' });
    metric('page_builder.revalidate_duration_ms', performance.now() - startedAt, {
      outcome: 'forbidden',
    });
    return Response.json(
      { ok: false, error: 'Permisos de administrador requeridos.' },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  revalidateTag(PAGE_BUILDER_CACHE_TAG, { expire: 0 });

  metric('page_builder.revalidate', 1, { outcome: 'success' });
  metric('page_builder.revalidate_duration_ms', performance.now() - startedAt, {
    outcome: 'success',
  });

  return Response.json(
    { ok: true, revalidated: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
