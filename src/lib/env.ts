export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface ResolvedEnvConfig {
  firebase: FirebaseEnvConfig;
  isFirebaseConfigured: boolean;
  mode: 'cloud-firestore' | 'local-fallback';
  defaultWhatsApp: string;
  defaultBrandName: string;
}

export interface EnvValidationReport {
  readyForCloud: boolean;
  mode: 'cloud-firestore' | 'local-fallback';
  configuredKeys: string[];
  placeholderKeys: string[];
  missingKeys: string[];
}

export const REQUIRED_FIREBASE_KEYS = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID',
] as const;

const PLACEHOLDER_PATTERNS = [
  /^your_/i,
  /your_project_id/i,
  /your_api_key/i,
  /your_messaging_sender_id/i,
  /your_app_id/i,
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
 * Automatically falls back to 'local-fallback' when Firebase keys are missing or placeholders.
 */
export function resolveEnvConfig(
  rawEnv: Record<string, string | undefined> = process.env
): ResolvedEnvConfig {
  const apiKey = sanitizeEnvValue(rawEnv.NEXT_PUBLIC_FIREBASE_API_KEY);
  const projectId = sanitizeEnvValue(rawEnv.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
  const authDomain =
    sanitizeEnvValue(rawEnv.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN) ||
    (projectId ? `${projectId}.firebaseapp.com` : '');
  const storageBucket =
    sanitizeEnvValue(rawEnv.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET) ||
    (projectId ? `${projectId}.appspot.com` : '');
  const messagingSenderId = sanitizeEnvValue(
    rawEnv.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
  );
  const appId = sanitizeEnvValue(rawEnv.NEXT_PUBLIC_FIREBASE_APP_ID);

  const isFirebaseConfigured = Boolean(apiKey && projectId);

  return {
    firebase: {
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId,
    },
    isFirebaseConfigured,
    mode: isFirebaseConfigured ? 'cloud-firestore' : 'local-fallback',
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

  for (const key of REQUIRED_FIREBASE_KEYS) {
    const val = rawEnv[key];
    if (!val || val.trim() === '') {
      missingKeys.push(key);
    } else if (isPlaceholderValue(val)) {
      placeholderKeys.push(key);
    } else {
      configuredKeys.push(key);
    }
  }

  const resolved = resolveEnvConfig(rawEnv);

  return {
    readyForCloud: resolved.isFirebaseConfigured,
    mode: resolved.mode,
    configuredKeys,
    placeholderKeys,
    missingKeys,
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
