import { describe, it, expect } from 'vitest';
import {
  DEFAULT_COOKIE_CONSENT,
  validateGtmContainerId,
  buildGoogleConsentState,
  createConsentDecision,
} from './cookie-consent.entity';

describe('Cookie Consent & Google Tag Manager Domain Logic', () => {
  it('defaults to necessary-only cookies and ungranted analytics/marketing before user choice', () => {
    expect(DEFAULT_COOKIE_CONSENT.necessary).toBe(true);
    expect(DEFAULT_COOKIE_CONSENT.analytics).toBe(false);
    expect(DEFAULT_COOKIE_CONSENT.marketing).toBe(false);
    expect(DEFAULT_COOKIE_CONSENT.decided).toBe(false);
  });

  it('validates Google Tag Manager container IDs (GTM-XXXXXXX)', () => {
    expect(validateGtmContainerId('GTM-ABC1234')).toBe(true);
    expect(validateGtmContainerId('gtm-998877')).toBe(true);
    expect(validateGtmContainerId('')).toBe(true); // empty allowed when disabled
    expect(validateGtmContainerId('UA-12345-1')).toBe(false);
    expect(validateGtmContainerId('invalid script')).toBe(false);
  });

  it('maps CookieConsentPreferences to Google Consent Mode v2 payload', () => {
    const deniedState = buildGoogleConsentState(DEFAULT_COOKIE_CONSENT);
    expect(deniedState).toEqual({
      security_storage: 'granted',
      functionality_storage: 'granted',
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });

    const fullConsent = createConsentDecision({
      analytics: true,
      marketing: true,
    });
    const grantedState = buildGoogleConsentState(fullConsent);
    expect(grantedState).toEqual({
      security_storage: 'granted',
      functionality_storage: 'granted',
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
  });
});
