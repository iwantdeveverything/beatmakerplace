export const TURNSTILE_ACTIONS = [
  'admin_login',
  'customer_register',
  'customer_login',
  'profile_save',
  'custom_beat_brief',
  'admin_youtube_import',
  'admin_beat_save',
  'admin_beat_delete',
  'admin_branding_save',
  'admin_licenses_save',
  'admin_page_builder_save',
] as const;

export type TurnstileAction = (typeof TURNSTILE_ACTIONS)[number];

const TURNSTILE_ACTION_SET = new Set<string>(TURNSTILE_ACTIONS);
const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]']);

export function isAllowedTurnstileAction(action: unknown): action is TurnstileAction {
  return typeof action === 'string' && TURNSTILE_ACTION_SET.has(action);
}

export function isValidTurnstileTokenFormat(token: unknown): token is string {
  if (typeof token !== 'string') return false;
  const trimmed = token.trim();
  return trimmed.length > 0 && trimmed.length <= 2048;
}

/**
 * Parses comma-separated allowed hostnames for Turnstile verification.
 * Always strips loopback hostnames when running in production.
 */
export function parseExpectedHostnames(
  rawHostnames: string | undefined,
  isProduction: boolean
): Set<string> {
  const result = new Set<string>();
  if (!rawHostnames) return result;

  for (const part of rawHostnames.split(',')) {
    const normalized = part.trim().toLowerCase();
    if (!normalized) continue;
    if (isProduction && LOCAL_HOSTNAMES.has(normalized)) {
      continue;
    }
    result.add(normalized);
  }

  return result;
}
