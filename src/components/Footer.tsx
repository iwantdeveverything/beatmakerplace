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

export function Footer() {
  const { settings } = useStoreSettings();
  const { consent, openCookieSettings } = useCookieConsent();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);
  const directWaUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `¡Hola ${settings.producerName}! Te escribo desde ${settings.brandName}.`
  )}`;

  return (
    <footer className="border-t border-zinc-800/80 bg-zinc-950 pb-28 pt-12 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Col 1: Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/30">
                <Disc3 className="h-4 w-4" />
              </div>
              <span className="text-base font-bold text-white">
                {settings.brandName}
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-zinc-500">
              Tienda oficial de instrumentales de{' '}
              <strong className="text-zinc-300">{settings.producerName}</strong>
              . Streaming en tiempo real y licencias directas sin intermediarios.
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] font-mono text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>White-Label Beatmaker SaaS</span>
            </div>
          </div>

          {/* Col 2: Plataforma & Navegación */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Navegación
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="transition hover:text-amber-400">
                  Catálogo de Beats
                </Link>
              </li>
              <li>
                <Link
                  href="/como-funciona"
                  className="transition hover:text-amber-400"
                >
                  Cómo Funciona el Proceso
                </Link>
              </li>
              <li>
                <Link
                  href="/licencias"
                  className="transition hover:text-amber-400"
                >
                  Guía de Licencias y Derechos
                </Link>
              </li>
              <li>
                <Link
                  href="/plataforma"
                  className="transition hover:text-amber-400"
                >
                  Arquitectura de la Plataforma SaaS
                </Link>
              </li>
              <li>
                <Link
                  href="/perfil"
                  className="transition hover:text-amber-400 font-medium text-amber-400/90"
                >
                  Perfil de Artista, Gustos y Favoritos
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal, Cookies & Admin */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Legal, Cookies & Gestión
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/privacidad"
                  className="transition hover:text-amber-400"
                >
                  Política de Privacidad y Cookies
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettings}
                  className="flex items-center gap-1.5 text-left text-xs text-zinc-400 transition hover:text-amber-400"
                >
                  <Cookie className="h-3.5 w-3.5 text-amber-400" />
                  <span>
                    Preferencias de Cookies (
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
                  className="inline-flex items-center gap-1.5 transition hover:text-amber-400"
                >
                  <Sliders className="h-3.5 w-3.5" />
                  <span>Panel de Control (/admin)</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contacto Directo */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
              Contacto Directo
            </h3>
            <p className="text-xs text-zinc-500">
              ¿Necesitás un beat personalizado, mezcla o tenés dudas sobre una licencia exclusiva?
            </p>
            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-600 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Hablar con {settings.producerName}</span>
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-zinc-900 pt-6 text-xs text-zinc-600 sm:flex-row">
          <p>
            © 2026 {settings.brandName} · Todos los derechos reservados.
          </p>
          <p className="font-mono text-[11px]">
            GTM:{' '}
            {settings.gtmContainerId ||
              process.env.NEXT_PUBLIC_GTM_ID ||
              'Modo Local (configurable en /admin)'}
          </p>
        </div>
      </div>
    </footer>
  );
}
