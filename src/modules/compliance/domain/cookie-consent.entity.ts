export interface CookieConsentPreferences {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  decided: boolean;
  updatedAt: string;
}

export interface GoogleConsentState {
  security_storage: 'granted';
  functionality_storage: 'granted';
  analytics_storage: 'granted' | 'denied';
  ad_storage: 'granted' | 'denied';
  ad_user_data: 'granted' | 'denied';
  ad_personalization: 'granted' | 'denied';
}

export const DEFAULT_COOKIE_CONSENT: CookieConsentPreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
  decided: false,
  updatedAt: '2026-11-08T00:00:00Z',
};

/**
 * Validates a Google Tag Manager Container ID (e.g. GTM-XXXXXXX).
 * Empty strings are valid and indicate GTM is disabled.
 */
export function validateGtmContainerId(gtmId: string | undefined | null): boolean {
  if (!gtmId || gtmId.trim() === '') return true;
  return /^GTM-[A-Z0-9]{4,12}$/i.test(gtmId.trim());
}

/**
 * Normalizes a GTM container ID to uppercase or empty string.
 */
export function normalizeGtmContainerId(gtmId: string | undefined | null): string {
  if (!gtmId) return '';
  const trimmed = gtmId.trim().toUpperCase();
  return validateGtmContainerId(trimmed) ? trimmed : '';
}

/**
 * Creates a decided cookie consent record from user preferences.
 */
export function createConsentDecision(input: {
  analytics: boolean;
  marketing: boolean;
}): CookieConsentPreferences {
  return {
    necessary: true,
    analytics: Boolean(input.analytics),
    marketing: Boolean(input.marketing),
    decided: true,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Maps user cookie preferences to Google Consent Mode v2 flags.
 */
export function buildGoogleConsentState(
  consent: CookieConsentPreferences
): GoogleConsentState {
  return {
    security_storage: 'granted',
    functionality_storage: 'granted',
    analytics_storage: consent.analytics ? 'granted' : 'denied',
    ad_storage: consent.marketing ? 'granted' : 'denied',
    ad_user_data: consent.marketing ? 'granted' : 'denied',
    ad_personalization: consent.marketing ? 'granted' : 'denied',
  };
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
  }
}

/**
 * Pushes a structured analytics/ecommerce event into window.dataLayer when analytics is enabled.
 */
export function pushGtmEvent(
  eventName: string,
  payload: Record<string, unknown> = {}
): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    timestamp: new Date().toISOString(),
    ...payload,
  });
}
