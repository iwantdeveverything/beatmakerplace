export interface SupabaseEnvConfig {
  url: string;
  publishableKey: string;
}

export interface TurnstileEnvConfig {
  siteKey: string;
  isConfigured: boolean;
  hostnames: string[];
}

export interface ResolvedEnvConfig {
  supabase: SupabaseEnvConfig;
  isSupabaseConfigured: boolean;
  turnstile: TurnstileEnvConfig;
  mode: 'cloud-supabase' | 'local-fallback';
  siteUrl: string;
  defaultWhatsApp: string;
  defaultBrandName: string;
}

export interface EnvValidationReport {
  readyForCloud: boolean;
  mode: 'cloud-supabase' | 'local-fallback';
  configuredKeys: string[];
  placeholderKeys: string[];
  missingKeys: string[];
  optionalConfiguredKeys: string[];
  optionalPlaceholderKeys: string[];
  optionalMissingKeys: string[];
}

export const REQUIRED_SUPABASE_KEYS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
] as const;

export const OPTIONAL_TURNSTILE_KEYS = [
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
  'TURNSTILE_HOSTNAMES',
] as const;

const PLACEHOLDER_PATTERNS = [
  /^your_/i,
  /^your-/i,
  /your_project_id/i,
  /your-project\.supabase\.co/i,
  /your_supabase_/i,
  /your_turnstile_/i,
  /sb_publishable_your_key_here/i,
  /your_api_key/i,
  /^todo/i,
  /^changeme/i,
  /^placeholder/i,
  /^replace_me/i,
  /^<.*>$/,
];

/**
 * Checks whether an environment variable value is empty or a template placeholder.
 */
export function isPlaceholderValue(value: string | undefined | null): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (trimmed.length === 0) return true;
  return PLACEHOLDER_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function sanitizeEnvValue(value: string | undefined): string {
  if (!value || isPlaceholderValue(value)) {
    return '';
  }
  return value.trim();
}

/**
 * Resolves and validates environment variables into a strongly typed configuration object.
 * Supports NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (preferred) with optional legacy anon fallback.
 */
export function resolveEnvConfig(
  rawEnv: Record<string, string | undefined> = process.env
): ResolvedEnvConfig {
  const url = sanitizeEnvValue(rawEnv.NEXT_PUBLIC_SUPABASE_URL);
  const publishableKey =
    sanitizeEnvValue(rawEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    sanitizeEnvValue(rawEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  const isSupabaseConfigured = Boolean(url && publishableKey);
  const turnstileSiteKey = sanitizeEnvValue(rawEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const turnstileSecretKey =
    sanitizeEnvValue(rawEnv.TURNSTILE_SECRET_KEY) ||
    sanitizeEnvValue(rawEnv.TURNSTILE_SECRET);
  const turnstileHostnames = (rawEnv.TURNSTILE_HOSTNAMES ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter((h) => Boolean(h) && !isPlaceholderValue(h));

  const rawSiteUrl = sanitizeEnvValue(rawEnv.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, '');
  const rawVercelUrl = sanitizeEnvValue(rawEnv.VERCEL_URL)
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
  const siteUrl =
    rawSiteUrl ||
    (rawVercelUrl ? `https://${rawVercelUrl}` : 'https://beatmakerplace.vercel.app');

  return {
    supabase: {
      url,
      publishableKey,
    },
    isSupabaseConfigured,
    turnstile: {
      siteKey: turnstileSiteKey,
      isConfigured: Boolean(turnstileSiteKey && turnstileSecretKey),
      hostnames: turnstileHostnames,
    },
    mode: isSupabaseConfigured ? 'cloud-supabase' : 'local-fallback',
    siteUrl,
    defaultWhatsApp:
      sanitizeEnvValue(rawEnv.NEXT_PUBLIC_DEFAULT_WHATSAPP) || '521234567890',
    defaultBrandName:
      sanitizeEnvValue(rawEnv.NEXT_PUBLIC_DEFAULT_BRAND_NAME) || 'BeatMakerPlace',
  };
}

/**
 * Audits an environment map and returns status without exposing secret values.
 */
export function validateEnvMap(
  rawEnv: Record<string, string | undefined>
): EnvValidationReport {
  const configuredKeys: string[] = [];
  const placeholderKeys: string[] = [];
  const missingKeys: string[] = [];
  const optionalConfiguredKeys: string[] = [];
  const optionalPlaceholderKeys: string[] = [];
  const optionalMissingKeys: string[] = [];

  for (const key of REQUIRED_SUPABASE_KEYS) {
    const val = rawEnv[key];
    if (!val || val.trim() === '') {
      missingKeys.push(key);
    } else if (isPlaceholderValue(val)) {
      placeholderKeys.push(key);
    } else {
      configuredKeys.push(key);
    }
  }

  for (const key of OPTIONAL_TURNSTILE_KEYS) {
    const val = rawEnv[key];
    if (!val || val.trim() === '') {
      optionalMissingKeys.push(key);
    } else if (isPlaceholderValue(val)) {
      optionalPlaceholderKeys.push(key);
    } else {
      optionalConfiguredKeys.push(key);
    }
  }

  const resolved = resolveEnvConfig(rawEnv);

  return {
    readyForCloud: resolved.isSupabaseConfigured,
    mode: resolved.mode,
    configuredKeys,
    placeholderKeys,
    missingKeys,
    optionalConfiguredKeys,
    optionalPlaceholderKeys,
    optionalMissingKeys,
  };
}

/**
 * Parses a standard .env file content into a key-value map.
 */
export function parseEnvFile(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key) {
      result[key] = val;
    }
  }

  return result;
}

/**
 * Idempotently updates or appends key-value pairs in an existing .env file content while preserving comments.
 */
export function serializeEnvFile(
  existingContent: string,
  updates: Record<string, string>
): string {
  const lines = existingContent ? existingContent.split(/\r?\n/) : [];
  const remainingKeys = new Set(Object.keys(updates));

  const updatedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return line;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) return line;
    const key = trimmed.slice(0, eqIdx).trim();
    if (Object.prototype.hasOwnProperty.call(updates, key)) {
      remainingKeys.delete(key);
      return `${key}=${updates[key]}`;
    }
    return line;
  });

  for (const key of remainingKeys) {
    updatedLines.push(`${key}=${updates[key]}`);
  }

  return updatedLines.join('\n').replace(/\n+$/, '\n');
}
