'use client';

import React from 'react';
import { Cookie, CheckCircle2, ShieldCheck, Sliders } from 'lucide-react';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import { useCookieConsent } from '../../modules/compliance/context/CookieConsentContext';
import { HwLed, HwRack, HwScreen, HwScrew } from '../../components/hardware';

export default function PrivacidadPage() {
  const { settings } = useStoreSettings();
  const {
    consent,
    acceptAllCookies,
    rejectOptionalCookies,
    openCookieSettings,
  } = useCookieConsent();

  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10 pb-32">
      {/* Header */}
      <HwRack trim className="p-6 sm:p-8 relative space-y-3">
        <HwScrew angle={18} className="absolute top-4 left-4 hidden sm:inline-block" />
        <HwScrew angle={114} className="absolute top-4 right-4 hidden sm:inline-block" />
        <div className="sm:pl-4 space-y-3">
          <HwScreen className="inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider">
            <HwLed state="ok" size="sm" pulse />
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Privacidad & Preferencias de Cookies</span>
          </HwScreen>
          <h1 className="text-3xl font-black tracking-tight text-[var(--hw-ink)] sm:text-4xl">
            Política de Privacidad y Uso de Cookies
          </h1>
          <p className="text-sm text-[var(--hw-ink-muted)]">
            En <strong className="text-[var(--hw-ink)]">{settings.brandName}</strong> cuidamos tus datos personales y tu experiencia de navegación. Desde esta página puedes revisar y cambiar tus preferencias de cookies en cualquier momento.
          </p>
        </div>
      </HwRack>

      {/* Live Interactive Consent Status Card */}
      <HwRack className="p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--hw-bezel)] pb-4">
          <div className="flex items-center gap-3">
            <div className="hw-well flex h-10 w-10 items-center justify-center rounded-xl text-[var(--hw-accent)]">
              <Cookie className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[var(--hw-ink)]">
                Tus Preferencias Actuales
              </h2>
              <p className="text-xs text-[var(--hw-ink-muted)]">
                {consent.decided
                  ? 'Preferencias guardadas en este navegador.'
                  : 'Actualmente navegas solo con las cookies esenciales activas.'}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/40 bg-teal-500/12 px-3 py-1 text-xs font-bold text-teal-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {consent.analytics
                ? 'Estadísticas activas'
                : 'Solo cookies esenciales'}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="hw-well rounded-xl p-4 space-y-1.5">
            <span className="flex items-center gap-2 font-bold text-[var(--hw-ink)]">
              <HwLed state="ok" size="sm" />
              Cookies Esenciales
            </span>
            <span className="block font-mono text-[11px] font-bold text-teal-400">
              SIEMPRE ACTIVAS
            </span>
            <p className="text-[11px] text-[var(--hw-ink-muted)]">
              Necesarias para el reproductor de beats, tu sesión y tus favoritos.
            </p>
          </div>

          <div className="hw-well rounded-xl p-4 space-y-1.5">
            <span className="flex items-center gap-2 font-bold text-[var(--hw-ink)]">
              <HwLed state={consent.analytics ? 'on' : 'off'} size="sm" />
              Cookies de Estadísticas
            </span>
            <span
              className={`block font-mono text-[11px] font-bold ${
                consent.analytics ? 'text-[var(--hw-accent)]' : 'text-[var(--hw-ink-muted)]'
              }`}
            >
              {consent.analytics ? 'PERMITIDAS' : 'DESACTIVADAS'}
            </span>
            <p className="text-[11px] text-[var(--hw-ink-muted)]">
              Nos ayudan a conocer qué instrumentales y géneros son los más escuchados.
            </p>
          </div>

          <div className="hw-well rounded-xl p-4 space-y-1.5">
            <span className="flex items-center gap-2 font-bold text-[var(--hw-ink)]">
              <HwLed state={consent.marketing ? 'on' : 'off'} size="sm" />
              Cookies de Marketing
            </span>
            <span
              className={`block font-mono text-[11px] font-bold ${
                consent.marketing ? 'text-[var(--hw-accent)]' : 'text-[var(--hw-ink-muted)]'
              }`}
            >
              {consent.marketing ? 'PERMITIDAS' : 'DESACTIVADAS'}
            </span>
            <p className="text-[11px] text-[var(--hw-ink-muted)]">
              Utilizadas para mostrarte novedades y lanzamientos relevantes.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={openCookieSettings}
            className="hw-key-accent flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Configurar Cookies</span>
          </button>

          <button
            type="button"
            onClick={acceptAllCookies}
            className="hw-key rounded-xl border-teal-500/45 px-4 py-2 text-xs font-bold text-teal-300"
          >
            Aceptar Todas
          </button>

          <button
            type="button"
            onClick={rejectOptionalCookies}
            className="hw-key rounded-xl px-4 py-2 text-xs font-bold text-[var(--hw-ink-muted)]"
          >
            Solo Esenciales
          </button>
        </div>
      </HwRack>

      {/* Detailed Explanation */}
      <section className="space-y-4 text-xs leading-relaxed">
        <HwRack interactive className="p-6 space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
            1. Funcionamiento del Reproductor y Favoritos
          </h3>
          <p className="text-[var(--hw-ink-muted)]">
            Para que puedas escuchar beats sin interrupciones mientras recorres el catálogo y guardar tu selección de instrumentales favoritas, almacenamos tus preferencias directamente en tu navegador y en tu perfil de artista si decides registrarte.
          </p>
        </HwRack>

        <HwRack interactive className="p-6 space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
            2. Uso de Datos de Perfil y Comunidad
          </h3>
          <p className="text-[var(--hw-ink-muted)]">
            Si creas un perfil de artista en {settings.brandName}, tienes control total sobre tu información: puedes elegir qué géneros te gustan y decidir con un interruptor si quieres compartir tu tarjeta artística y tus redes sociales en la sección de Comunidad o mantener tu perfil privado.
          </p>
        </HwRack>

        <HwRack interactive className="p-6 space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
            3. Consultas y Compras por WhatsApp
          </h3>
          <p className="text-[var(--hw-ink-muted)]">
            Las adquisiciones de licencias se coordinan de forma directa con {settings.producerName} vía WhatsApp para brindarte atención personalizada y entrega inmediata de los archivos de estudio y su contrato correspondiente.
          </p>
        </HwRack>

        <HwRack interactive className="p-6 space-y-2">
          <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
            4. Protección Antispam y Seguridad (Cloudflare Turnstile)
          </h3>
          <p className="text-[var(--hw-ink-muted)]">
            Los formularios sensibles (inicio de sesión, registro, edición de perfil, briefs personalizados y panel de administración) están protegidos con verificación del lado del servidor mediante Cloudflare Turnstile para prevenir abusos automatizados sin rastrearte con fines publicitarios.
          </p>
        </HwRack>
      </section>
    </main>
  );
}
