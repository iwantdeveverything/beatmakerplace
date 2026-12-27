#!/usr/bin/env node
/**
 * Autonomous Environment Variable Manager for BeatMakerPlace SaaS.
 * Inspects, bootstraps, and updates Supabase credentials in .env.local
 * without manual user editing or leaking raw secret values.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const ENV_LOCAL_PATH = path.join(ROOT_DIR, '.env.local');
const ENV_EXAMPLE_PATH = path.join(ROOT_DIR, '.env.example');

const REQUIRED_KEYS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
];

const OPTIONAL_KEYS = [
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
  'TURNSTILE_HOSTNAMES',
];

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
];

function isPlaceholder(val) {
  if (!val || typeof val !== 'string') return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return PLACEHOLDER_PATTERNS.some((rx) => rx.test(trimmed));
}

function parseEnv(content) {
  const map = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key) map[key] = val;
  }
  return map;
}

function serializeEnv(existingContent, updates) {
  const lines = existingContent ? existingContent.split(/\r?\n/) : [];
  const remaining = new Set(Object.keys(updates));

  const nextLines = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return line;
    const idx = trimmed.indexOf('=');
    if (idx === -1) return line;
    const key = trimmed.slice(0, idx).trim();
    if (Object.prototype.hasOwnProperty.call(updates, key)) {
      remaining.delete(key);
      return `${key}=${updates[key]}`;
    }
    return line;
  });

  for (const key of remaining) {
    nextLines.push(`${key}=${updates[key]}`);
  }

  return nextLines.join('\n').replace(/\n+$/, '\n');
}

function ensureEnvLocalExists() {
  if (!fs.existsSync(ENV_LOCAL_PATH)) {
    const template = fs.existsSync(ENV_EXAMPLE_PATH)
      ? fs.readFileSync(ENV_EXAMPLE_PATH, 'utf8')
      : REQUIRED_KEYS.map((k) => `${k}=`).join('\n') + '\n';
    fs.writeFileSync(ENV_LOCAL_PATH, template, 'utf8');
    console.log('[env-manager] Bootstrapped .env.local from .env.example');
  }
}

function runDoctor() {
  ensureEnvLocalExists();
  const content = fs.readFileSync(ENV_LOCAL_PATH, 'utf8');
  const envMap = parseEnv(content);

  const configured = [];
  const placeholders = [];
  const missing = [];

  for (const key of REQUIRED_KEYS) {
    const val = envMap[key];
    if (!val) {
      missing.push(key);
    } else if (isPlaceholder(val)) {
      placeholders.push(key);
    } else {
      configured.push(key);
    }
  }

  const optionalConfigured = [];
  const optionalPlaceholders = [];
  const optionalMissing = [];

  for (const key of OPTIONAL_KEYS) {
    const val = envMap[key];
    if (!val) {
      optionalMissing.push(key);
    } else if (isPlaceholder(val)) {
      optionalPlaceholders.push(key);
    } else {
      optionalConfigured.push(key);
    }
  }

  const readyForCloud =
    configured.includes('NEXT_PUBLIC_SUPABASE_URL') &&
    configured.includes('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

  const status = {
    envFile: '.env.local',
    readyForCloud,
    activeRuntimeMode: readyForCloud
      ? 'Supabase Postgres & Auth'
      : 'Local Storage Resilient Fallback (Zero-Config SaaS Demo Mode)',
    configuredCount: configured.length,
    placeholderKeys: placeholders,
    missingKeys: missing,
    optionalConfiguredKeys: optionalConfigured,
    optionalPlaceholderKeys: optionalPlaceholders,
    optionalMissingKeys: optionalMissing,
  };

  console.log(JSON.stringify(status, null, 2));
}

function runSet(args) {
  ensureEnvLocalExists();
  const updates = {};
  for (const pair of args) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) updates[key] = val;
  }

  if (Object.keys(updates).length === 0) {
    console.error('Usage: pnpm env:set KEY=VALUE [KEY2=VALUE2 ...]');
    process.exit(1);
  }

  const existing = fs.readFileSync(ENV_LOCAL_PATH, 'utf8');
  const nextContent = serializeEnv(existing, updates);
  fs.writeFileSync(ENV_LOCAL_PATH, nextContent, 'utf8');
  console.log(
    `[env-manager] Updated ${Object.keys(updates).length} key(s) in .env.local: ${Object.keys(updates).join(', ')}`
  );
}

const [, , command = 'doctor', ...restArgs] = process.argv;

if (command === 'doctor' || command === 'status') {
  runDoctor();
} else if (command === 'set') {
  runSet(restArgs);
} else {
  console.error(`Unknown command "${command}". Available: doctor | status | set`);
  process.exit(1);
}
