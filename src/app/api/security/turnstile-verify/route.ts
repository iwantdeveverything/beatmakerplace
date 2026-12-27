import { metric } from '@vercel/functions';
import { isAllowedTurnstileAction } from '../../../../modules/security/domain/turnstile.validation';
import { checkTurnstileRateLimit } from '../../../../modules/security/infrastructure/rate-limiter';
import { verifyTurnstileToken } from '../../../../modules/security/infrastructure/turnstile-verifier.service';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();

  let payload: { token?: unknown; action?: unknown };
  try {
    payload = (await request.json()) as { token?: unknown; action?: unknown };
  } catch {
    metric('security.turnstile_verify', 1, {
      action: 'invalid',
      outcome: 'bad_json',
    });
    return Response.json(
      { ok: false, error: 'Solicitud inválida.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!isAllowedTurnstileAction(payload.action)) {
    metric('security.turnstile_verify', 1, {
      action: 'invalid',
      outcome: 'invalid_action',
    });
    return Response.json(
      { ok: false, error: 'Acción de verificación no válida.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const action = payload.action;
  const clientIp = getClientIp(request);
  const rateLimit = checkTurnstileRateLimit(clientIp, action);

  if (!rateLimit.allowed) {
    metric('security.turnstile_verify', 1, {
      action,
      outcome: 'rate_limited',
    });
    return Response.json(
      {
        ok: false,
        error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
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

  const result = await verifyTurnstileToken({
    token: payload.token,
    action,
    remoteIp: clientIp === 'unknown' ? null : clientIp,
  });

  const outcome = result.ok
    ? 'success'
    : result.status === 503
      ? 'unconfigured'
      : 'rejected';

  metric('security.turnstile_verify', 1, { action, outcome });
  metric('security.turnstile_duration_ms', performance.now() - startedAt, {
    action,
    outcome,
  });

  if (!result.ok) {
    return Response.json(
      { ok: false, error: result.error },
      { status: result.status, headers: NO_STORE_HEADERS }
    );
  }

  return Response.json({ ok: true }, { status: 200, headers: NO_STORE_HEADERS });
}
