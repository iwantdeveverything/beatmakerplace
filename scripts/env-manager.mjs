#!/usr/bin/env node
/**
 * Autonomous Environment Variable Manager for BeatMakerPlace SaaS.
 * Allows the AI agent (or CI) to inspect, bootstrap, update, and auto-sync
 * Firebase Web SDK credentials into .env.local without manual user editing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT_DIR = process.cwd();
const ENV_LOCAL_PATH = path.join(ROOT_DIR, '.env.local');
const ENV_EXAMPLE_PATH = path.join(ROOT_DIR, '.env.example');

const REQUIRED_KEYS = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID',
];

const PLACEHOLDER_PATTERNS = [
  /^your_/i,
  /your_project_id/i,
  /your_api_key/i,
  /your_messaging_sender_id/i,
  /your_app_id/i,
  /^todo/i,
  /^changeme/i,
  /^placeholder/i,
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

  const readyForCloud =
    configured.includes('NEXT_PUBLIC_FIREBASE_API_KEY') &&
    configured.includes('NEXT_PUBLIC_FIREBASE_PROJECT_ID');

  const status = {
    envFile: '.env.local',
    readyForCloud,
    activeRuntimeMode: readyForCloud
      ? 'Google Cloud Firestore & Firebase Auth'
      : 'Local Storage Resilient Fallback (Zero-Config SaaS Demo Mode)',
    configuredCount: configured.length,
    placeholderKeys: placeholders,
    missingKeys: missing,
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

function runSyncFirebase(args) {
  ensureEnvLocalExists();
  const projectArg = args[0] ? `--project ${args[0]}` : '';
  try {
    const rawJson = execSync(
      `npx --yes firebase-tools apps:sdkconfig WEB ${projectArg} --json`,
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    );
    const parsed = JSON.parse(rawJson);
    const sdk = parsed?.result?.sdkConfig;
    if (!sdk || !sdk.apiKey || !sdk.projectId) {
      throw new Error('Firebase CLI returned no Web SDK configuration.');
    }

    const updates = {
      NEXT_PUBLIC_FIREBASE_API_KEY: sdk.apiKey,
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
        sdk.authDomain || `${sdk.projectId}.firebaseapp.com`,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: sdk.projectId,
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET:
        sdk.storageBucket || `${sdk.projectId}.appspot.com`,
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: sdk.messagingSenderId || '',
      NEXT_PUBLIC_FIREBASE_APP_ID: sdk.appId || '',
    };

    const existing = fs.readFileSync(ENV_LOCAL_PATH, 'utf8');
    fs.writeFileSync(ENV_LOCAL_PATH, serializeEnv(existing, updates), 'utf8');
    console.log(
      `[env-manager] Successfully synced Firebase project "${sdk.projectId}" into .env.local`
    );
  } catch (err) {
    console.log(
      JSON.stringify(
        {
          synced: false,
          reason:
            'Firebase CLI is not authenticated or no default project is selected yet. Running in Local Storage Fallback mode until Firebase login/plugin is connected.',
          details: err instanceof Error ? err.message.split('\n')[0] : String(err),
        },
        null,
        2
      )
    );
  }
}

const [, , command = 'doctor', ...restArgs] = process.argv;

if (command === 'doctor') {
  runDoctor();
} else if (command === 'set') {
  runSet(restArgs);
} else if (command === 'sync-firebase') {
  runSyncFirebase(restArgs);
} else {
  console.error(`Unknown command "${command}". Available: doctor | set | sync-firebase`);
  process.exit(1);
}
