'use client';

import React, { useEffect } from 'react';
import Script from 'next/script';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { useCookieConsent } from '../modules/compliance/context/CookieConsentContext';
import {
  buildGoogleConsentState,
  normalizeGtmContainerId,
} from '../modules/compliance/domain/cookie-consent.entity';

export function pushGtmEvent(
  eventName: string,
  payload: Record<string, unknown> = {}
): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...payload,
  });
}

export function GoogleTagManager() {
  const { settings } = useStoreSettings();
  const { consent } = useCookieConsent();

  const envGtmId = process.env.NEXT_PUBLIC_GTM_ID || '';
  const activeGtmId = normalizeGtmContainerId(
    settings.gtmContainerId || envGtmId
  );

  const consentState = buildGoogleConsentState(consent);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(['consent', 'update', consentState]);
    window.dataLayer.push({
      event: 'consent_state_synced',
      gtm_container_id: activeGtmId || 'unconfigured',
      ...consentState,
    });
  }, [activeGtmId, consentState]);

  if (!activeGtmId) {
    return null;
  }

  return (
    <>
      <Script
        id="gtm-consent-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              'security_storage': 'granted',
              'functionality_storage': 'granted',
              'analytics_storage': '${consentState.analytics_storage}',
              'ad_storage': '${consentState.ad_storage}',
              'ad_user_data': '${consentState.ad_user_data}',
              'ad_personalization': '${consentState.ad_personalization}'
            });
          `,
        }}
      />
      <Script
        id="gtm-base-script"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${activeGtmId}');
          `,
        }}
      />
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${activeGtmId}`}
          height="0"
          width="0"
          style={{ display: 'none', visibility: 'hidden' }}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}
