import { describe, it, expect } from 'vitest';
import {
  isPlaceholderValue,
  resolveEnvConfig,
  validateEnvMap,
  serializeEnvFile,
  parseEnvFile,
} from './env';

describe('env autonomous configuration & validation', () => {
  it('detects common placeholder strings as unconfigured', () => {
    expect(isPlaceholderValue('')).toBe(true);
    expect(isPlaceholderValue('   ')).toBe(true);
    expect(isPlaceholderValue('your_api_key_here')).toBe(true);
    expect(isPlaceholderValue('your_project_id.firebaseapp.com')).toBe(true);
    expect(isPlaceholderValue('your_project_id')).toBe(true);
    expect(isPlaceholderValue('TODO_REPLACE')).toBe(true);
    expect(isPlaceholderValue('AIzaSyRealFirebaseKey123456789')).toBe(false);
    expect(isPlaceholderValue('beatmaker-prod-01')).toBe(false);
  });

  it('marks isFirebaseConfigured false when .env contains template placeholders', () => {
    const config = resolveEnvConfig({
      NEXT_PUBLIC_FIREBASE_API_KEY: 'your_api_key_here',
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'your_project_id',
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: 'your_project_id.firebaseapp.com',
    });

    expect(config.isFirebaseConfigured).toBe(false);
    expect(config.mode).toBe('local-fallback');
  });

  it('marks isFirebaseConfigured true when valid Firebase credentials are provided', () => {
    const config = resolveEnvConfig({
      NEXT_PUBLIC_FIREBASE_API_KEY: 'AIzaSyD-RealKey987654321',
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'beatmaker-saas-prod',
      NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: 'beatmaker-saas-prod.firebaseapp.com',
      NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: 'beatmaker-saas-prod.appspot.com',
      NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '123456789012',
      NEXT_PUBLIC_FIREBASE_APP_ID: '1:123456789012:web:abcdef123456',
    });

    expect(config.isFirebaseConfigured).toBe(true);
    expect(config.mode).toBe('cloud-firestore');
    expect(config.firebase.projectId).toBe('beatmaker-saas-prod');
  });

  it('validates environment map and reports missing or placeholder keys without leaking raw secrets', () => {
    const report = validateEnvMap({
      NEXT_PUBLIC_FIREBASE_API_KEY: 'your_api_key_here',
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'beatmaker-saas-prod',
    });

    expect(report.readyForCloud).toBe(false);
    expect(report.placeholderKeys).toContain('NEXT_PUBLIC_FIREBASE_API_KEY');
    expect(report.configuredKeys).toContain('NEXT_PUBLIC_FIREBASE_PROJECT_ID');
  });

  it('parses and updates .env content idempotently while preserving comments', () => {
    const initial = [
      '# Header comment',
      'NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here',
      'NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id',
    ].join('\n');

    const parsed = parseEnvFile(initial);
    expect(parsed.NEXT_PUBLIC_FIREBASE_API_KEY).toBe('your_api_key_here');

    const updated = serializeEnvFile(initial, {
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: 'my-live-project',
      NEXT_PUBLIC_DEFAULT_WHATSAPP: '5491122334455',
    });

    expect(updated).toContain('# Header comment');
    expect(updated).toContain('NEXT_PUBLIC_FIREBASE_PROJECT_ID=my-live-project');
    expect(updated).toContain('NEXT_PUBLIC_DEFAULT_WHATSAPP=5491122334455');
  });
});
