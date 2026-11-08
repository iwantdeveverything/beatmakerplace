'use client';

import React from 'react';
import { Cookie, CheckCircle2, ShieldCheck, Sliders } from 'lucide-react';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import { useCookieConsent } from '../../modules/compliance/context/CookieConsentContext';

export default function PrivacidadPage() {
  const { settings } = useStoreSettings();
  const {
    consent,
    acceptAllCookies,
    rejectOptionalCookies,
    openCookieSettings,
  } = useCookieConsent();

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-12 pb-32">
      {/* Header */}
      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Privacidad & Preferencias de Cookies</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Política de Privacidad y Uso de Cookies
        </h1>
        <p className="text-sm text-zinc-400">
          En <strong className="text-white">{settings.brandName}</strong> cuidamos tus datos personales y tu experiencia de navegación. Desde esta página podés revisar y cambiar tus preferencias de cookies en cualquier momento.
        </p>
      </section>

      {/* Live Interactive Consent Status Card */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Cookie className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-base font-bold text-white">
                Tus Preferencias Actuales
              </h2>
              <p className="text-xs text-zinc-400">
                {consent.decided
                  ? 'Preferencias guardadas en este navegador.'
                  : 'Actualmente navegás solo con las cookies esenciales activas.'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {consent.analytics
                ? 'Estadísticas y mejora de experiencia activas'
                : 'Solo cookies esenciales'}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1">
            <span className="font-semibold text-white block">
              Cookies Esenciales
            </span>
            <span className="text-emerald-400 font-medium block">
              Siempre activas
            </span>
            <p className="text-zinc-500 text-[11px]">
              Necesarias para el reproductor de beats, tu sesión y tus favoritos.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1">
            <span className="font-semibold text-white block">
              Cookies de Estadísticas
            </span>
            <span
              className={`font-medium block ${
                consent.analytics ? 'text-emerald-400' : 'text-zinc-400'
              }`}
            >
              {consent.analytics ? 'Permitidas' : 'Desactivadas'}
            </span>
            <p className="text-zinc-500 text-[11px]">
              Nos ayudan a conocer qué instrumentales y géneros son los más escuchados.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1">
            <span className="font-semibold text-white block">
              Cookies de Marketing
            </span>
            <span
              className={`font-medium block ${
                consent.marketing ? 'text-emerald-400' : 'text-zinc-400'
              }`}
            >
              {consent.marketing ? 'Permitidas' : 'Desactivadas'}
            </span>
            <p className="text-zinc-500 text-[11px]">
              Utilizadas para mostrarte novedades y lanzamientos relevantes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={openCookieSettings}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Configurar Cookies</span>
          </button>

          <button
            type="button"
            onClick={acceptAllCookies}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-300"
          >
            Aceptar Todas
          </button>

          <button
            type="button"
            onClick={rejectOptionalCookies}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white"
          >
            Solo Esenciales
          </button>
        </div>
      </section>

      {/* Detailed Explanation */}
      <section className="space-y-6 text-xs leading-relaxed text-zinc-300">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-2">
          <h3 className="text-sm font-bold text-white">
            1. Funcionamiento del Reproductor y Favoritos
          </h3>
          <p className="text-zinc-400">
            Para que puedas escuchar beats sin interrupciones mientras recorrés el catálogo y guardar tu selección de instrumentales favoritas, almacenamos tus preferencias directamente en tu navegador y en tu perfil de artista si decidís registrarte.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-2">
          <h3 className="text-sm font-bold text-white">
            2. Uso de Datos de Perfil y Comunidad
          </h3>
          <p className="text-zinc-400">
            Si creás un perfil de artista en {settings.brandName}, tenés control total sobre tu información: podés elegir qué géneros te gustan y decidir con un interruptor si querés compartir tu tarjeta artística y tus redes sociales en la sección de Comunidad o mantener tu perfil privado.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 p-6 space-y-2">
          <h3 className="text-sm font-bold text-white">
            3. Consultas y Compras por WhatsApp
          </h3>
          <p className="text-zinc-400">
            Las adquisiciones de licencias se coordinan de forma directa con {settings.producerName} vía WhatsApp para brindarte atención personalizada y entrega inmediata de los archivos de estudio y su contrato correspondiente.
          </p>
        </div>
      </section>
    </main>
  );
}
