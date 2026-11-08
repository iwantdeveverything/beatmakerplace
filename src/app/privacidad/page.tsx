'use client';

import React from 'react';
import { Cookie, CheckCircle2, ShieldCheck, Sliders } from 'lucide-react';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import { useCookieConsent } from '../../modules/compliance/context/CookieConsentContext';
import { buildGoogleConsentState } from '../../modules/compliance/domain/cookie-consent.entity';

export default function PrivacidadPage() {
  const { settings } = useStoreSettings();
  const {
    consent,
    acceptAllCookies,
    rejectOptionalCookies,
    openCookieSettings,
  } = useCookieConsent();

  const googleConsentState = buildGoogleConsentState(consent);

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Transparencia & Google Consent Mode v2</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Política de Privacidad, Cookies y Telemetría
        </h1>
        <p className="text-sm text-zinc-400">
          En <strong className="text-white">{settings.brandName}</strong> respetamos tu privacidad. Aquí podés consultar y modificar en cualquier momento qué cookies y señales de Google Tag Manager están autorizadas en tu navegador.
        </p>
      </section>

      {/* Live Interactive Consent Status Card */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Cookie className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Estado Actual de tu Consentimiento
              </h2>
              <p className="text-xs text-zinc-400">
                {consent.decided
                  ? `Actualizado el ${new Date(consent.updatedAt).toLocaleString('es-AR')}`
                  : 'Todavía no guardaste una preferencia personalizada (aplicando modo estricto por defecto).'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {consent.analytics ? 'Analítica Autorizada' : 'Modo Estricto (Solo Esenciales)'}
            </span>
          </span>
        </div>

        {/* Google Consent Mode v2 Matrix */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs font-mono">
          {Object.entries(googleConsentState).map(([key, val]) => (
            <div
              key={key}
              className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 flex flex-col justify-between"
            >
              <span className="text-zinc-500 text-[11px]">{key}</span>
              <span
                className={`mt-1 font-bold ${
                  val === 'granted' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {val}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={openCookieSettings}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Personalizar Preferencias</span>
          </button>

          <button
            type="button"
            onClick={acceptAllCookies}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300"
          >
            Permitir Todas
          </button>

          <button
            type="button"
            onClick={rejectOptionalCookies}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
          >
            Rechazar Opcionales
          </button>
        </div>
      </section>

      {/* Detailed Explanation */}
      <section className="space-y-6 text-xs leading-relaxed text-zinc-300">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-2">
          <h3 className="text-sm font-bold text-white">
            1. Almacenamiento Técnico Esencial (`necessary`)
          </h3>
          <p className="text-zinc-400">
            Utilizamos almacenamiento local (`localStorage`) para conservar el estado del reproductor de audio, recordar tus preferencias de privacidad y permitir que el catálogo funcione de manera fluida. Estas claves no rastrean tu actividad fuera del sitio.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-2">
          <h3 className="text-sm font-bold text-white">
            2. Reproductor Embebido de YouTube
          </h3>
          <p className="text-zinc-400">
            Las preescuchas del catálogo se transmiten mediante la API oficial de YouTube IFrame para garantizar carga inmediata sin costos adicionales para el comprador. Al reproducir un instrumental, YouTube puede emplear cookies técnicas propias de reproducción.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-2">
          <h3 className="text-sm font-bold text-white">
            3. Google Tag Manager y Medición (`analytics` / `marketing`)
          </h3>
          <p className="text-zinc-400">
            Cuando el productor configura un contenedor de Google Tag Manager (`{settings.gtmContainerId || process.env.NEXT_PUBLIC_GTM_ID || 'GTM-XXXXXXX'}`), las etiquetas se inicializan respetando **Google Consent Mode v2**. Si elegís &quot;Solo esenciales&quot;, las señales `analytics_storage` y `ad_storage` permanecen en estado `denied`.
          </p>
        </div>
      </section>
    </main>
  );
}
