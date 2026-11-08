'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Cookie, ShieldCheck, Sliders, X } from 'lucide-react';
import { useCookieConsent } from '../modules/compliance/context/CookieConsentContext';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';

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
      {/* Bottom Consent Banner */}
      {shouldShowBottomBanner && (
        <div
          role="region"
          aria-label="Aviso de privacidad y cookies"
          className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-4xl rounded-2xl border border-zinc-700/80 bg-zinc-900/95 p-5 shadow-2xl backdrop-blur-xl sm:bottom-24"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <Cookie className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">
                  Privacidad, Cookies y Google Consent Mode v2
                </h3>
                <p className="text-xs leading-relaxed text-zinc-400">
                  En <strong className="text-zinc-200">{settings.brandName}</strong> utilizamos cookies técnicas esenciales para el reproductor de audio y, con tu permiso, cookies analíticas vía Google Tag Manager para medir qué instrumentales gustan más. Podés revisar los detalles en nuestra{' '}
                  <Link
                    href="/privacidad"
                    className="text-amber-400 underline hover:text-amber-300"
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
                className="flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-white"
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>Configurar</span>
              </button>

              <button
                type="button"
                onClick={rejectOptionalCookies}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-700"
              >
                Solo esenciales
              </button>

              <button
                type="button"
                onClick={acceptAllCookies}
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 shadow-sm transition hover:bg-amber-400"
              >
                Aceptar todas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Granular Cookie Preferences Modal */}
      {isSettingsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-amber-400" />
                <h2
                  id="cookie-modal-title"
                  className="text-base font-bold text-white"
                >
                  Preferencias de Cookies y Telemetría (GTM)
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCookieSettings}
                aria-label="Cerrar preferencias de cookies"
                className="rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Necessary */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <div>
                  <span className="text-xs font-bold text-white block">
                    Cookies Técnicas y Esenciales (Siempre activas)
                  </span>
                  <p className="mt-1 text-xs text-zinc-400">
                    Necesarias para reproducir previews de YouTube, recordar el volumen del reproductor y mantener la sesión de administración.
                  </p>
                </div>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-emerald-400 border border-emerald-500/30">
                  Obligatorias
                </span>
              </div>

              {/* Analytics / GTM */}
              <label className="flex items-start justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-white block">
                    Analítica y Google Tag Manager (analytics_storage)
                  </span>
                  <p className="mt-1 text-xs text-zinc-400">
                    Permite medir reproducciones de beats, búsquedas de géneros y aperturas del selector de licencias sin identificar personalmente al visitante.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsDraft}
                  onChange={(e) => setAnalyticsDraft(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-amber-500 focus:ring-amber-500"
                />
              </label>

              {/* Marketing */}
              <label className="flex items-start justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4 cursor-pointer">
                <div>
                  <span className="text-xs font-bold text-white block">
                    Marketing y Atribución (ad_storage / ad_user_data)
                  </span>
                  <p className="mt-1 text-xs text-zinc-400">
                    Habilita píxeles de conversión en campañas para artistas y productores musicales.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={marketingDraft}
                  onChange={(e) => setMarketingDraft(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-amber-500 focus:ring-amber-500"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-4">
              <button
                type="button"
                onClick={rejectOptionalCookies}
                className="rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white"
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
                  className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                >
                  Guardar selección
                </button>

                <button
                  type="button"
                  onClick={acceptAllCookies}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                >
                  Aceptar todas
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
