'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from 'react';
import {
  CookieConsentPreferences,
  DEFAULT_COOKIE_CONSENT,
  buildGoogleConsentState,
  createConsentDecision,
  pushGtmEvent,
} from '../domain/cookie-consent.entity';

const CONSENT_STORAGE_KEY = 'beatmakerplace_cookie_consent_v1';

interface CookieConsentContextValue {
  consent: CookieConsentPreferences;
  isSettingsModalOpen: boolean;
  acceptAllCookies: () => void;
  rejectOptionalCookies: () => void;
  saveCustomConsent: (prefs: { analytics: boolean; marketing: boolean }) => void;
  openCookieSettings: () => void;
  closeCookieSettings: () => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(
  null
);

function loadStoredConsent(): CookieConsentPreferences {
  if (typeof window === 'undefined') return DEFAULT_COOKIE_CONSENT;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_COOKIE_CONSENT;
    const parsed = JSON.parse(raw) as Partial<CookieConsentPreferences>;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      decided: Boolean(parsed.decided),
      updatedAt: parsed.updatedAt || DEFAULT_COOKIE_CONSENT.updatedAt,
    };
  } catch {
    return DEFAULT_COOKIE_CONSENT;
  }
}

function syncConsentToDataLayer(next: CookieConsentPreferences): void {
  if (typeof window === 'undefined') return;
  const consentPayload = buildGoogleConsentState(next);
  pushGtmEvent('cookie_consent_update', {
    consent_state: consentPayload,
    analytics_enabled: next.analytics,
    marketing_enabled: next.marketing,
  });
}

export function CookieConsentProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [consent, setConsent] = useState<CookieConsentPreferences>(() =>
    loadStoredConsent()
  );
  const [isSettingsModalOpen, setIsSettingsModalOpen] =
    useState<boolean>(false);

  const persistConsent = useCallback((next: CookieConsentPreferences) => {
    setConsent(next);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
      } catch (err) {
        console.error('Failed to persist cookie consent:', err);
      }
    }
    syncConsentToDataLayer(next);
  }, []);

  const acceptAllCookies = useCallback(() => {
    const next = createConsentDecision({ analytics: true, marketing: true });
    persistConsent(next);
    setIsSettingsModalOpen(false);
  }, [persistConsent]);

  const rejectOptionalCookies = useCallback(() => {
    const next = createConsentDecision({ analytics: false, marketing: false });
    persistConsent(next);
    setIsSettingsModalOpen(false);
  }, [persistConsent]);

  const saveCustomConsent = useCallback(
    (prefs: { analytics: boolean; marketing: boolean }) => {
      const next = createConsentDecision(prefs);
      persistConsent(next);
      setIsSettingsModalOpen(false);
    },
    [persistConsent]
  );

  const openCookieSettings = useCallback(() => {
    setIsSettingsModalOpen(true);
  }, []);

  const closeCookieSettings = useCallback(() => {
    setIsSettingsModalOpen(false);
  }, []);

  return (
    <CookieConsentContext.Provider
      value={{
        consent,
        isSettingsModalOpen,
        acceptAllCookies,
        rejectOptionalCookies,
        saveCustomConsent,
        openCookieSettings,
        closeCookieSettings,
      }}
    >
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent(): CookieConsentContextValue {
  const context = useContext(CookieConsentContext);
  if (!context) {
    throw new Error(
      'useCookieConsent must be used within a CookieConsentProvider'
    );
  }
  return context;
}
