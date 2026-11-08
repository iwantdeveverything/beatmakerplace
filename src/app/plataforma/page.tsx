'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  Cloud,
  Cpu,
  Database,
  Lock,
  Sliders,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { YouTubeIcon } from '../../components/icons/YouTubeIcon';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';

export default function PlataformaSaasPage() {
  const { settings } = useStoreSettings();

  const pillars = [
    {
      title: 'Arquitectura Hexagonal & Screaming Architecture',
      description:
        'Código estructurado por capacidades de negocio (beats, settings, auth, player, compliance) donde el dominio puro no depende de frameworks ni SDKs externos. Permite cambiar o auditar adaptadores sin tocar las reglas del negocio.',
      icon: Cpu,
      badge: 'Clean / Ports & Adapters',
    },
    {
      title: 'Motor de Audio Zero-Storage vía YouTube IFrame & oEmbed',
      description:
        'Elimina el 100% del gasto mensual en almacenamiento de archivos WAV/MP3 para streaming. El productor pega su link de YouTube y el sistema extrae título, thumbnail, BPM y tonalidad mientras reproduce con una interfaz oscura de estudio.',
      icon: YouTubeIcon,
      badge: '$0 Costo de Hosting de Audio',
    },
    {
      title: 'Doble Repositorio Resiliente (Firestore + Local Fallback)',
      description:
        'Funciona conectado a Google Cloud Firestore en producción (capa gratuita de GCP) y cuenta con un adaptador LocalStorage automático para demos, desarrollo offline o pruebas continuas sin caídas.',
      icon: Database,
      badge: 'Cloud + Offline Ready',
    },
    {
      title: 'White-Label CMS Llave en Mano (/admin)',
      description:
        'Cada beatmaker personaliza su marca, nombre artístico, textos Hero, moneda, teléfono de WhatsApp, precios por licencia y catálogo completo desde un único panel protegido por Firebase Auth.',
      icon: Sliders,
      badge: 'Single-Tenant Turnkey',
    },
    {
      title: 'Google Tag Manager + Consent Mode v2 (GDPR)',
      description:
        'Incluye gestión granular de cookies (esenciales, analítica y marketing) sincronizada con window.dataLayer y Google Consent Mode v2. El beatmaker configura su ID GTM-XXXXXXX directo desde /admin.',
      icon: Activity,
      badge: 'GTM + Privacidad',
    },
    {
      title: 'Gestión Autónoma de Entorno y Reglas Firestore',
      description:
        'Equipado con scripts autónomos (pnpm env:doctor, pnpm env:sync-firebase, pnpm env:set) que sanitizan placeholders y sincronizan credenciales junto con reglas firestore.rules verificadas.',
      icon: Terminal,
      badge: 'Zero-Touch Config',
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
      {/* Header */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-400">
          <Sparkles className="h-3.5 w-3.5" />
          <span>White-Label Single-Tenant SaaS para Beatmakers</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Arquitectura y Funcionamiento Total del SaaS
        </h1>
        <p className="mx-auto max-w-3xl text-sm sm:text-base text-zinc-400">
          Esta página documenta cómo está construida la plataforma{' '}
          <strong className="text-white">{settings.brandName}</strong> por dentro y por qué es un producto SaaS llave en mano listo para vender e instalar a productores musicales individuales.
        </p>
      </section>

      {/* 6 Architectural Pillars */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-md bg-zinc-800 px-2.5 py-1 font-mono text-[10px] text-zinc-300 border border-zinc-700">
                    {pillar.badge}
                  </span>
                </div>
                <h2 className="text-base font-bold text-white">
                  {pillar.title}
                </h2>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {pillar.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Module Map */}
      <section className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              Mapa de Módulos del Sistema (`src/modules/`)
            </h2>
            <p className="text-xs text-zinc-400">
              Separación estricta de responsabilidades bajo Screaming Architecture:
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Firestore Security Rules Activas</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1.5">
            <span className="font-mono font-bold text-amber-400">
              modules/beats
            </span>
            <p className="text-zinc-400">
              Entidad `Beat`, validador de BPM/precios, importador YouTube oEmbed y repositorios Firestore/Local.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1.5">
            <span className="font-mono font-bold text-amber-400">
              modules/settings
            </span>
            <p className="text-zinc-400">
              Configuración White-Label (`StoreSettings`), plantillas de 4 licencias, WhatsApp y branding en vivo.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1.5">
            <span className="font-mono font-bold text-amber-400">
              modules/player
            </span>
            <p className="text-zinc-400">
              Reproductor global headless con YouTube IFrame API, barra inferior persistente, volumen y playlist.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1.5">
            <span className="font-mono font-bold text-amber-400">
              modules/auth
            </span>
            <p className="text-zinc-400">
              Guardia `AdminGuard` con Firebase Auth (Email/Password y Google) + modo fallback local para demos.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-1.5">
            <span className="font-mono font-bold text-amber-400">
              modules/compliance
            </span>
            <p className="text-zinc-400">
              Preferencias GDPR de cookies, Google Consent Mode v2 y eventos hacia `window.dataLayer` (GTM).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Cloud className="h-4 w-4 text-amber-400" />
            <span>
              Podés probar toda la personalización White-Label ahora mismo desde el panel de administración.
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
            >
              Abrir Panel CMS (/admin)
            </Link>
            <Link
              href="/como-funciona"
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-400"
            >
              Ver Flujo de Usuario
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
