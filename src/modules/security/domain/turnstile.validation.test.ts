import { describe, expect, it } from 'vitest';
import {
  isAllowedTurnstileAction,
  isValidTurnstileTokenFormat,
  parseExpectedHostnames,
} from './turnstile.validation';

describe('Turnstile Domain Validation', () => {
  it('accepts only allowlisted form actions', () => {
    expect(isAllowedTurnstileAction('admin_login')).toBe(true);
    expect(isAllowedTurnstileAction('custom_beat_brief')).toBe(true);
    expect(isAllowedTurnstileAction('profile_save')).toBe(true);
    expect(isAllowedTurnstileAction('admin_beat_delete')).toBe(true);
    expect(isAllowedTurnstileAction('admin_page_builder_save')).toBe(true);
    expect(isAllowedTurnstileAction('unknown_action')).toBe(false);
    expect(isAllowedTurnstileAction('')).toBe(false);
    expect(isAllowedTurnstileAction(null)).toBe(false);
  });

  it('validates Turnstile token length and type', () => {
    expect(isValidTurnstileTokenFormat('valid.token.123')).toBe(true);
    expect(isValidTurnstileTokenFormat('')).toBe(false);
    expect(isValidTurnstileTokenFormat('   ')).toBe(false);
    expect(isValidTurnstileTokenFormat('a'.repeat(2049))).toBe(false);
    expect(isValidTurnstileTokenFormat(12345)).toBe(false);
  });

  it('strips localhost and loopback hostnames in production', () => {
    const prodHosts = parseExpectedHostnames(
      'beatmakerplace.vercel.app, localhost, 127.0.0.1, [::1], studio.example.com',
      true
    );
    expect(prodHosts.has('beatmakerplace.vercel.app')).toBe(true);
    expect(prodHosts.has('studio.example.com')).toBe(true);
    expect(prodHosts.has('localhost')).toBe(false);
    expect(prodHosts.has('127.0.0.1')).toBe(false);
    expect(prodHosts.has('[::1]')).toBe(false);

    const devHosts = parseExpectedHostnames('localhost, 127.0.0.1', false);
    expect(devHosts.has('localhost')).toBe(true);
    expect(devHosts.has('127.0.0.1')).toBe(true);
  });
});
