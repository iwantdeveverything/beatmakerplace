'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  FileAudio,
  Headphones,
  Layers,
  MessageCircle,
  Mic2,
  Sparkles,
} from 'lucide-react';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import { sanitizeWhatsAppPhone } from '../../modules/settings/domain/store-settings.entity';

export default function ComoFuncionaPage() {
  const { settings } = useStoreSettings();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);

  const artistSteps = [
    {
      step: '01',
      title: 'Escuchá el catálogo y armá tus favoritos',
      description:
        'Reproducí cualquier instrumental en tiempo real con el reproductor inferior mientras navegás. Filtrá por género (Trap, Boom Bap, Drill, Reggaeton, R&B), BPM o escala musical, y guardá tus favoritos con el corazón (♥) en tu perfil.',
      icon: Headphones,
    },
    {
      step: '02',
      title: 'Elegí la licencia ideal para tu lanzamiento',
      description:
        'Tocá el botón "Licenciar" en el beat que quieras grabar para comparar los alcances de cada licencia: Básica MP3, Studio WAV 24-bit, Pro Trackout Stems (pistas separadas) o Derechos Exclusivos.',
      icon: FileAudio,
    },
    {
      step: '03',
      title: 'Trato directo y entrega inmediata de archivos',
      description:
        'Al confirmar tu licencia, se abre una conversación directa con el estudio por WhatsApp con el detalle exacto de tu pedido. Coordinás tu medio de pago preferido y recibís al instante los archivos de alta calidad sin marcas de voz junto con tu licencia.',
      icon: MessageCircle,
    },
  ];

  const studioServices = [
    {
      title: 'Entrega de Pistas Separadas (Trackout Stems)',
      detail:
        'Para que tu ingeniero de mezcla pueda trabajar cada batería, bajo 808 y melodía por separado y lograr que tu voz encaje con calidad de sello discográfico.',
      icon: Layers,
    },
    {
      title: 'Producción de Beats Personalizados (Custom Beats)',
      detail:
        '¿Buscás un sonido único desde cero para tu próximo single o EP? Trabajamos 1 a 1 en base a tus referencias artísticas, tonalidad vocal y concepto.',
      icon: Mic2,
    },
    {
      title: 'Licencias Exclusivas y Cesión de Derechos',
      detail:
        'Al adquirir los Derechos Exclusivos, el instrumental se retira inmediatamente del catálogo público para que sea 100% el sello distintivo de tu lanzamiento.',
      icon: Sparkles,
    },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-20 pb-32">
      {/* Hero */}
      <section className="text-center space-y-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-400">
          Proceso de Compra y Licenciamiento Musical
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          ¿Cómo funciona {settings.brandName}?
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-zinc-400">
          Trato directo con <strong className="text-zinc-200">{settings.producerName}</strong>: sin intermediarios, sin comisiones ocultas y con archivos de estudio listos para grabar.
        </p>
      </section>

      {/* Step-by-Step for Artists */}
      <section className="space-y-8">
        <div className="border-b border-zinc-800 pb-4">
          <h2 className="text-2xl font-bold text-white">
            Cómo licenciar tu próximo instrumental en 3 pasos
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Desde que escuchás el beat hasta que tenés los archivos WAV/Stems en tu sesión de grabación:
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
                  <span>Archivos sin tags + Contrato incluido</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Studio & Custom Production Services */}
      <section className="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-8 sm:p-10 space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="font-mono text-xs uppercase tracking-wider text-amber-400">
            Calidad de Estudio Profesional
          </span>
          <h2 className="text-2xl font-bold text-white">
            Servicios para Artistas, Cantantes y Sellos
          </h2>
          <p className="text-sm text-zinc-400">
            Además del catálogo disponible para entrega inmediata, ofrecemos acompañamiento personalizado para tu proyecto musical:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {studioServices.map((service, idx) => {
            const Icon = service.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">
                  {service.title}
                </h3>
                <p className="text-xs leading-relaxed text-zinc-400">
                  {service.detail}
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
              `¡Hola ${settings.producerName}! Estuve leyendo cómo funciona ${settings.brandName} y quiero consultar por un beat o producción.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Hablar directo con {settings.producerName}</span>
          </a>
        </div>
      </section>
    </main>
  );
}
