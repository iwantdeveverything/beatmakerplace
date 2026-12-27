'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cookie, ShieldCheck, Sliders, X } from 'lucide-react';
import { useCookieConsent } from '../modules/compliance/context/CookieConsentContext';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { HwLed, HwRack, HwScrew } from './hardware';

export function CookieConsentBanner() {
  const { settings } = useStoreSettings();
  const {
    consent,
    isSettingsModalOpen,
    acceptAllCookies,
    rejectOptionalCookies,
    saveCustomConsent,
    openCookieSettings,
    closeCookieSettings,
  } = useCookieConsent();

  const [analyticsDraft, setAnalyticsDraft] = useState<boolean>(
    consent.analytics
  );
  const [marketingDraft, setMarketingDraft] = useState<boolean>(
    consent.marketing
  );

  const bannerEnabled = settings.cookieBannerEnabled !== false;
  const shouldShowBottomBanner =
    bannerEnabled && !consent.decided && !isSettingsModalOpen;

  const handleOpenSettings = () => {
    setAnalyticsDraft(consent.analytics);
    setMarketingDraft(consent.marketing);
    openCookieSettings();
  };

  return (
    <>
      {/* Bottom Consent Rack Drawer */}
      {shouldShowBottomBanner && (
        <div
          role="region"
          aria-label="Aviso de privacidad y cookies"
          className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-4xl sm:bottom-24"
        >
          <HwRack trim className="backdrop-blur-xl">
            <div className="p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="hw-well flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-[var(--hw-accent)]">
                  <Cookie className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <HwLed state="on" size="sm" pulse />
                    <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
                      Privacidad, Cookies y Google Consent Mode v2
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                    En <strong className="text-[var(--hw-ink)]">{settings.brandName}</strong> utilizamos cookies técnicas esenciales para el reproductor de audio y, con tu permiso, cookies analíticas vía Google Tag Manager para medir qué instrumentales gustan más. Revisa los detalles en nuestra{' '}
                    <Link
                      href="/privacidad"
                      className="text-[var(--hw-accent)] underline hover:brightness-125"
                    >
                      Política de Privacidad y Cookies
                    </Link>
                    .
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:flex-shrink-0">
                <button
                  type="button"
                  onClick={handleOpenSettings}
                  className="hw-key flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Configurar</span>
                </button>

                <button
                  type="button"
                  onClick={rejectOptionalCookies}
                  className="hw-key rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--hw-ink-muted)]"
                >
                  Solo esenciales
                </button>

                <button
                  type="button"
                  onClick={acceptAllCookies}
                  className="hw-key-accent rounded-xl px-4 py-2 text-xs font-extrabold"
                >
                  Aceptar todas
                </button>
              </div>
            </div>
            </div>
          </HwRack>
        </div>
      )}

      {/* Granular Cookie Preferences Modal */}
      {isSettingsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080f]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
        >
          <HwRack trim className="w-full max-w-lg">
            <div className="p-6 space-y-5 relative">
              <HwScrew angle={32} className="absolute top-3.5 left-3.5" />
              <div className="flex items-center justify-between border-b border-[var(--hw-bezel)] pb-4 pl-6">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-[var(--hw-accent)]" />
                  <h2
                    id="cookie-modal-title"
                    className="text-base font-extrabold text-[var(--hw-ink)]"
                  >
                    Preferencias de Cookies y Telemetría
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeCookieSettings}
                  aria-label="Cerrar preferencias de cookies"
                  className="hw-key rounded-lg p-1.5 text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                {/* Necessary */}
                <div className="hw-well flex items-start justify-between gap-4 rounded-xl p-4">
                  <div>
                    <span className="text-xs font-bold text-[var(--hw-ink)] block">
                      Cookies Técnicas y Esenciales (Siempre activas)
                    </span>
                    <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
                      Necesarias para reproducir previews de YouTube, recordar el volumen del reproductor y mantener la sesión de administración.
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-teal-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-teal-300 border border-teal-500/35">
                    <HwLed state="ok" size="sm" />
                    Fijas
                  </span>
                </div>

                {/* Analytics / GTM */}
                <label className="hw-well flex items-start justify-between gap-4 rounded-xl p-4 cursor-pointer hover:border-[rgba(34,211,238,0.45)] transition">
                  <div>
                    <span className="flex items-center gap-2 text-xs font-bold text-[var(--hw-ink)]">
                      <HwLed state={analyticsDraft ? 'on' : 'off'} size="sm" />
                      Analítica y Google Tag Manager (analytics_storage)
                    </span>
                    <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
                      Permite medir reproducciones de beats, búsquedas de géneros y aperturas del selector de licencias sin identificar personalmente al visitante.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={analyticsDraft}
                    onChange={(e) => setAnalyticsDraft(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-cyan-400 cursor-pointer"
                  />
                </label>

                {/* Marketing */}
                <label className="hw-well flex items-start justify-between gap-4 rounded-xl p-4 cursor-pointer hover:border-[rgba(34,211,238,0.45)] transition">
                  <div>
                    <span className="flex items-center gap-2 text-xs font-bold text-[var(--hw-ink)]">
                      <HwLed state={marketingDraft ? 'on' : 'off'} size="sm" />
                      Marketing y Atribución (ad_storage / ad_user_data)
                    </span>
                    <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
                      Habilita píxeles de conversión en campañas para artistas y productores musicales.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={marketingDraft}
                    onChange={(e) => setMarketingDraft(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-cyan-400 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hw-bezel)] pt-4">
                <button
                  type="button"
                  onClick={rejectOptionalCookies}
                  className="hw-key rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--hw-ink-muted)]"
                >
                  Rechazar opcionales
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      saveCustomConsent({
                        analytics: analyticsDraft,
                        marketing: marketingDraft,
                      })
                    }
                    className="hw-key rounded-xl border-[rgba(34,211,238,0.5)] px-4 py-2 text-xs font-bold text-[var(--hw-accent)]"
                  >
                    Guardar selección
                  </button>

                  <button
                    type="button"
                    onClick={acceptAllCookies}
                    className="hw-key-accent rounded-xl px-4 py-2 text-xs font-extrabold"
                  >
                    Aceptar todas
                  </button>
                </div>
              </div>
            </div>
          </HwRack>
        </div>
      )}
    </>
  );
}
