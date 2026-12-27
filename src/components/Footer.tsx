'use client';

import React from 'react';
import Link from 'next/link';
import {
  Cookie,
  Disc3,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { useCookieConsent } from '../modules/compliance/context/CookieConsentContext';
import { sanitizeWhatsAppPhone } from '../modules/settings/domain/store-settings.entity';
import { HwLed, HwScreen, HwScrew } from './hardware';

export function Footer() {
  const { settings } = useStoreSettings();
  const { consent, openCookieSettings } = useCookieConsent();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);
  const directWaUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `¡Hola ${settings.producerName}! Te escribo desde ${settings.brandName}.`
  )}`;

  return (
    <footer className="relative mt-16 border-t border-[var(--hw-bezel)] bg-[linear-gradient(180deg,#121824_0%,#090d14_100%)] pb-32 pt-12 text-[var(--hw-ink-muted)] shadow-[inset_0_1px_0_rgba(186,230,253,0.12)]">
      {/* Top Synth Trim Rail */}
      <div className="hw-trim absolute top-0 left-0 right-0 h-1" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="hw-rack rounded-2xl p-6 sm:p-8 relative">
          <HwScrew angle={18} className="absolute top-3.5 left-3.5 hidden sm:inline-block" />
          <HwScrew angle={124} className="absolute top-3.5 right-3.5 hidden sm:inline-block" />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-4 pt-2">
            {/* Col 1: Brand Info */}
            <div className="space-y-3 md:col-span-1">
              <Link href="/" className="group flex items-center gap-2.5">
                <div className="hw-key-accent flex h-9 w-9 items-center justify-center rounded-xl">
                  <Disc3 className="h-4 w-4 transition-transform duration-500 group-hover:rotate-180" />
                </div>
                <span className="text-base font-black tracking-tight text-[var(--hw-ink)]">
                  {settings.brandName}
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                Tienda oficial de instrumentales de{' '}
                <strong className="text-[var(--hw-ink)]">{settings.producerName}</strong>
                . Streaming en tiempo real y licencias directas sin intermediarios.
              </p>
              <HwScreen className="px-3 py-2 inline-flex items-center gap-2 text-[11px] font-bold whitespace-nowrap">
                <HwLed state="ok" size="sm" pulse />
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>LICENCIAS · ENTREGA DIRECTA</span>
              </HwScreen>
            </div>

            {/* Col 2: Navegación */}
            <div className="space-y-3">
              <h3 className="hw-label-silk text-[var(--hw-ink)]">
                Explorar Tienda
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 transition hover:text-[var(--hw-accent)]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[var(--hw-accent)]/60" />
                    <span>Catálogo de Beats</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/como-funciona"
                    className="inline-flex items-center gap-2 transition hover:text-[var(--hw-accent)]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[var(--hw-accent)]/60" />
                    <span>Cómo Funciona el Proceso</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/licencias"
                    className="inline-flex items-center gap-2 transition hover:text-[var(--hw-accent)]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[var(--hw-accent)]/60" />
                    <span>Guía de Licencias y Derechos</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/perfil"
                    className="inline-flex items-center gap-2 font-semibold text-[var(--hw-accent)] transition hover:brightness-125"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--hw-accent)] shadow-[0_0_6px_var(--hw-accent)]" />
                    <span>Perfil, Gustos y Favoritos</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Legal, Cookies & Admin */}
            <div className="space-y-3">
              <h3 className="hw-label-silk text-[var(--hw-ink)]">
                Legal, Cookies & Gestión
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/privacidad"
                    className="inline-flex items-center gap-2 transition hover:text-[var(--hw-accent)]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[var(--hw-accent)]/60" />
                    <span>Política de Privacidad y Cookies</span>
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openCookieSettings}
                    className="flex items-center gap-1.5 text-left text-xs text-[var(--hw-ink-muted)] transition hover:text-[var(--hw-accent)] cursor-pointer"
                  >
                    <Cookie className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                    <span>
                      Cookies (
                      {consent.decided
                        ? consent.analytics
                          ? 'Analítica activa'
                          : 'Solo esenciales'
                        : 'Sin definir'}
                      )
                    </span>
                  </button>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 transition hover:text-[var(--hw-accent)]"
                  >
                    <Sliders className="h-3.5 w-3.5" />
                    <span>Panel de Control (/admin)</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Contacto Directo */}
            <div className="space-y-3">
              <h3 className="hw-label-silk text-[var(--hw-ink)]">
                Contacto Directo
              </h3>
              <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                ¿Necesitas un beat personalizado, mezcla o tienes dudas sobre una licencia exclusiva?
              </p>
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hw-key-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Hablar con {settings.producerName}</span>
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--hw-bezel)] pt-5 text-xs text-[var(--hw-ink-muted)] sm:flex-row">
            <p className="font-mono">
              © 2026 {settings.brandName} · Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-2 text-[11px] font-mono">
              <HwLed state="ok" size="sm" />
              <span>Producción musical por {settings.producerName}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
