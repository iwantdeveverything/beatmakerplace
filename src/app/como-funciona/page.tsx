'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  FileAudio,
  Headphones,
  MessageCircle,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { YouTubeIcon } from '../../components/icons/YouTubeIcon';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import { sanitizeWhatsAppPhone } from '../../modules/settings/domain/store-settings.entity';

export default function ComoFuncionaPage() {
  const { settings } = useStoreSettings();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);

  const artistSteps = [
    {
      step: '01',
      title: 'Escuchá el catálogo en tiempo real',
      description:
        'Reproducí cualquier instrumental desde el catálogo con nuestro reproductor persistente inferior. Filtrá por género (Trap, Boom Bap, Drill, Reggaeton, R&B), BPM o tonalidad musical mientras navegás por toda la tienda sin que la música se corte.',
      icon: Headphones,
    },
    {
      step: '02',
      title: 'Elegí la licencia ideal para tu lanzamiento',
      description:
        'Hacé clic en el botón "Licenciar" de cualquier beat para abrir el comparador interactivo. Ahí ves exactamente qué incluye cada opción: Licencia Básica MP3, Studio WAV Master 24-bit, Pro Trackout Stems (pistas separadas) o Derechos Exclusivos.',
      icon: FileAudio,
    },
    {
      step: '03',
      title: 'Cerrá el trato 1 a 1 por WhatsApp sin comisiones',
      description:
        'Al confirmar tu licencia, el sistema genera un enlace directo al WhatsApp oficial del productor con el nombre del beat, BPM, escala, licencia elegida y precio exacto. Coordinás tu medio de pago preferido y recibís los archivos sin marcas y el contrato al instante.',
      icon: MessageCircle,
    },
  ];

  const producerSteps = [
    {
      title: '1. Importación instantánea desde YouTube (Zero-Storage)',
      detail:
        'Pegás el link de tu video de YouTube en /admin y el importador extrae automáticamente título, miniatura en alta definición, BPM sugerido y tonalidad musical usando oEmbed sin gastar ni un centavo en servidores de almacenamiento de audio.',
      icon: YouTubeIcon,
    },
    {
      title: '2. Personalización White-Label en vivo',
      detail:
        'Desde la pestaña "Marca & WhatsApp" configurás el nombre de tu estudio, tu nombre artístico, textos de portada, moneda y número de WhatsApp. Todo se guarda en Google Cloud Firestore (o modo local resiliente) y actualiza la tienda al instante.',
      icon: Sliders,
    },
    {
      title: '3. Control total de precios, contratos y analítica GTM',
      detail:
        'Podés definir precios globales por plantilla de licencia o precios específicos para cada beat individual, además de conectar tu contenedor de Google Tag Manager (GTM) con Consent Mode v2 integrado.',
      icon: Sparkles,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-20">
      {/* Hero */}
      <section className="text-center space-y-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-400">
          Guía paso a paso · Artistas & Productores
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          ¿Cómo funciona {settings.brandName}?
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-zinc-400">
          Una experiencia directa entre el productor musical y el artista: sin registros forzados, sin comisiones ocultas de marketplaces y con entrega inmediata.
        </p>
      </section>

      {/* For Artists / Buyers */}
      <section className="space-y-8">
        <div className="border-b border-zinc-800 pb-4">
          <h2 className="text-2xl font-bold text-white">
            Para Artistas, Cantantes y Sellos Discográficos
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Así adquirís tu próxima instrumental lista para grabar en estudio en menos de 2 minutos:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {artistSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-md">
                      Paso {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-zinc-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-zinc-400">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800/80 flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Sin cargos extra por transacción</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* For Producers / Beatmakers */}
      <section className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8 sm:p-10 space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="font-mono text-xs uppercase tracking-wider text-amber-400">
            Flujo de Administración (/admin)
          </span>
          <h2 className="text-2xl font-bold text-white">
            ¿Cómo administra el Beatmaker su propio catálogo?
          </h2>
          <p className="text-sm text-zinc-400">
            El panel CMS de esta plataforma está diseñado para que el productor dedique su tiempo a hacer música, no a configurar servidores:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {producerSteps.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">{p.title}</h3>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {p.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
            >
              <span>Explorar Catálogo de Beats</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/licencias"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-400"
            >
              <span>Ver Comparativa de Licencias</span>
            </Link>
          </div>

          <a
            href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
              `¡Hola ${settings.producerName}! Vi la página de cómo funciona ${settings.brandName} y quiero hacerte una consulta.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Consultar directo por WhatsApp</span>
          </a>
        </div>
      </section>
    </main>
  );
}
