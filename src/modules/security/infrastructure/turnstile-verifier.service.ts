import { isPlaceholderValue } from '../../../lib/env';
import {
  TurnstileAction,
  isValidTurnstileTokenFormat,
  parseExpectedHostnames,
} from '../domain/turnstile.validation';

export interface TurnstileVerificationResult {
  ok: boolean;
  status: number;
  error?: string;
}

interface SiteverifyApiResponse {
  success?: boolean;
  action?: string;
  hostname?: string;
  'error-codes'?: string[];
}

const CLOUDFLARE_SITEVERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const CLOUDFLARE_DEV_TEST_SECRET = '1x0000000000000000000000000000000AA';
const DEV_TEST_HOSTNAMES = new Set([
  'example.com',
  'testkey.cloudflare.com',
  'localhost',
  '127.0.0.1',
]);

function readSanitizedSecret(env: Record<string, string | undefined>): string {
  const candidate = env.TURNSTILE_SECRET_KEY || env.TURNSTILE_SECRET;
  if (!candidate || isPlaceholderValue(candidate)) return '';
  return candidate.trim();
}

export async function verifyTurnstileToken(params: {
  token: unknown;
  action: TurnstileAction;
  remoteIp?: string | null;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileVerificationResult> {
  const env = params.env ?? process.env;
  const fetchFn = params.fetchImpl ?? fetch;
  const isProduction = env.NODE_ENV === 'production';

  if (!isValidTurnstileTokenFormat(params.token)) {
    return {
      ok: false,
      status: 400,
      error: 'Completa la verificación de seguridad antes de enviar el formulario.',
    };
  }

  const configuredSecret = readSanitizedSecret(env);
  const usingDevTestSecret = !configuredSecret && !isProduction;

  if (isProduction && !configuredSecret) {
    return {
      ok: false,
      status: 503,
      error: 'La verificación de seguridad del formulario no está configurada.',
    };
  }

  const expectedHostnames = parseExpectedHostnames(
    env.TURNSTILE_HOSTNAMES,
    isProduction
  );

  if (isProduction && expectedHostnames.size === 0) {
    return {
      ok: false,
      status: 503,
      error: 'La verificación de seguridad del formulario no está configurada.',
    };
  }

  const secretToUse = usingDevTestSecret
    ? CLOUDFLARE_DEV_TEST_SECRET
    : configuredSecret;

  const body = new URLSearchParams({
    secret: secretToUse,
    response: params.token.trim(),
  });
  if (params.remoteIp) {
    body.set('remoteip', params.remoteIp);
  }

  let data: SiteverifyApiResponse;
  try {
    const response = await fetchFn(CLOUDFLARE_SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body,
    });

    if (!response.ok) {
      return {
        ok: false,
        status: 403,
        error: 'No pudimos validar la verificación de seguridad. Inténtalo de nuevo.',
      };
    }

    data = (await response.json()) as SiteverifyApiResponse;
  } catch {
    // Fail closed on network errors, timeouts, or invalid responses.
    return {
      ok: false,
      status: 403,
      error: 'No pudimos validar la verificación de seguridad. Inténtalo de nuevo.',
    };
  }

  if (data.success !== true) {
    return {
      ok: false,
      status: 403,
      error: 'La verificación de seguridad expiró o no es válida. Vuelve a intentarlo.',
    };
  }

  if (usingDevTestSecret) {
    const returnedHost = (data.hostname || '').toLowerCase();
    if (returnedHost && !DEV_TEST_HOSTNAMES.has(returnedHost)) {
      return {
        ok: false,
        status: 403,
        error: 'Dominio no autorizado para la verificación de seguridad.',
      };
    }
    return { ok: true, status: 200 };
  }

  const returnedHostname = (data.hostname || '').trim().toLowerCase();
  const actionMatches = data.action === params.action;
  const hostAllowed = expectedHostnames.has(returnedHostname);

  if (!actionMatches || !hostAllowed) {
    return {
      ok: false,
      status: 403,
      error: 'La verificación de seguridad no coincide con este formulario.',
    };
  }

  return { ok: true, status: 200 };
}
