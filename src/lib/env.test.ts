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
    expect(isPlaceholderValue('https://your-project.supabase.co')).toBe(true);
    expect(isPlaceholderValue('sb_publishable_your_key_here')).toBe(true);
    expect(isPlaceholderValue('your_supabase_url')).toBe(true);
    expect(isPlaceholderValue('TODO_REPLACE')).toBe(true);
    expect(isPlaceholderValue('https://abc123.supabase.co')).toBe(false);
    expect(isPlaceholderValue('sb_publishable_realKey123456')).toBe(false);
  });

  it('marks isSupabaseConfigured false when .env contains template placeholders', () => {
    const config = resolveEnvConfig({
      NEXT_PUBLIC_SUPABASE_URL: 'https://your-project.supabase.co',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_your_key_here',
    });

    expect(config.isSupabaseConfigured).toBe(false);
    expect(config.mode).toBe('local-fallback');
  });

  it('marks isSupabaseConfigured true when valid Supabase credentials are provided', () => {
    const config = resolveEnvConfig({
      NEXT_PUBLIC_SUPABASE_URL: 'https://beatmaker.supabase.co',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_liveKey987654321',
    });

    expect(config.isSupabaseConfigured).toBe(true);
    expect(config.mode).toBe('cloud-supabase');
    expect(config.supabase.url).toBe('https://beatmaker.supabase.co');
  });

  it('supports legacy NEXT_PUBLIC_SUPABASE_ANON_KEY fallback when publishable key is absent', () => {
    const config = resolveEnvConfig({
      NEXT_PUBLIC_SUPABASE_URL: 'https://beatmaker.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.sample',
    });

    expect(config.isSupabaseConfigured).toBe(true);
    expect(config.mode).toBe('cloud-supabase');
  });

  it('validates environment map and reports missing or placeholder keys without leaking raw secrets', () => {
    const report = validateEnvMap({
      NEXT_PUBLIC_SUPABASE_URL: 'https://beatmaker.supabase.co',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_your_key_here',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'your_turnstile_site_key',
    });

    expect(report.readyForCloud).toBe(false);
    expect(report.configuredKeys).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(report.placeholderKeys).toContain('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');
    expect(report.optionalPlaceholderKeys).toContain('NEXT_PUBLIC_TURNSTILE_SITE_KEY');
    expect(report.optionalMissingKeys).toContain('TURNSTILE_SECRET_KEY');
  });

  it('resolves Turnstile config and ignores placeholder values', () => {
    const unconfigured = resolveEnvConfig({
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'your_turnstile_site_key',
      TURNSTILE_SECRET_KEY: 'changeme',
    });
    expect(unconfigured.turnstile.isConfigured).toBe(false);
    expect(unconfigured.turnstile.siteKey).toBe('');

    const configured = resolveEnvConfig({
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '0x4AAAAAArealSiteKey',
      TURNSTILE_SECRET_KEY: '0x4AAAAAArealSecretKey',
      TURNSTILE_HOSTNAMES: 'beatmakerplace.vercel.app, studio.example.com',
    });
    expect(configured.turnstile.isConfigured).toBe(true);
    expect(configured.turnstile.siteKey).toBe('0x4AAAAAArealSiteKey');
    expect(configured.turnstile.hostnames).toEqual([
      'beatmakerplace.vercel.app',
      'studio.example.com',
    ]);
  });

  it('parses and updates .env content idempotently while preserving comments', () => {
    const initial = [
      '# Header comment',
      'NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co',
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here',
    ].join('\n');

    const parsed = parseEnvFile(initial);
    expect(parsed.NEXT_PUBLIC_SUPABASE_URL).toBe('https://your-project.supabase.co');

    const updated = serializeEnvFile(initial, {
      NEXT_PUBLIC_SUPABASE_URL: 'https://live.supabase.co',
      NEXT_PUBLIC_DEFAULT_WHATSAPP: '5491122334455',
    });

    expect(updated).toContain('# Header comment');
    expect(updated).toContain('NEXT_PUBLIC_SUPABASE_URL=https://live.supabase.co');
    expect(updated).toContain('NEXT_PUBLIC_DEFAULT_WHATSAPP=5491122334455');
  });

  it('resolves canonical siteUrl from NEXT_PUBLIC_SITE_URL, VERCEL_URL, or default domain', () => {
    expect(
      resolveEnvConfig({
        NEXT_PUBLIC_SITE_URL: 'https://beatmakerplace.vercel.app///',
      }).siteUrl
    ).toBe('https://beatmakerplace.vercel.app');

    expect(
      resolveEnvConfig({
        VERCEL_URL: 'preview-abc.vercel.app/',
      }).siteUrl
    ).toBe('https://preview-abc.vercel.app');

    expect(resolveEnvConfig({}).siteUrl).toBe('https://beatmakerplace.vercel.app');
  });
});
