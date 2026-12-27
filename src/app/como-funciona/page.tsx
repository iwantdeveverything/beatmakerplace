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
import { HwLed, HwRack, HwScreen, HwScrew } from '../../components/hardware';
import { CustomBeatBriefForm } from '../../components/CustomBeatBriefForm';

export default function ComoFuncionaPage() {
  const { settings } = useStoreSettings();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);

  const artistSteps = [
    {
      step: '01',
      title: 'Escucha el catálogo y arma tus favoritos',
      description:
        'Reproduce cualquier instrumental en tiempo real con el reproductor inferior mientras navegas. Filtra por género (Trap, Boom Bap, Drill, Reggaeton, R&B), BPM o escala musical, y guarda tus favoritos con el corazón (♥) en tu perfil.',
      icon: Headphones,
    },
    {
      step: '02',
      title: 'Elige la licencia ideal para tu lanzamiento',
      description:
        'Pulsa el botón "Licenciar" en el beat que quieras grabar para comparar los alcances de cada licencia: Básica MP3, Studio WAV 24-bit, Pro Trackout Stems (pistas separadas) o Derechos Exclusivos.',
      icon: FileAudio,
    },
    {
      step: '03',
      title: 'Trato directo y entrega inmediata de archivos',
      description:
        'Al confirmar tu licencia, se abre una conversación directa con el estudio por WhatsApp con el detalle exacto de tu pedido. Coordinas tu medio de pago preferido y recibes al instante los archivos de alta calidad sin marcas de voz junto con tu licencia.',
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
        '¿Buscas un sonido único desde cero para tu próximo single o EP? Trabajamos 1 a 1 en base a tus referencias artísticas, tonalidad vocal y concepto.',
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
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-16 pb-32">
      {/* Hero */}
      <HwRack trim className="p-6 sm:p-10 text-center relative">
        <HwScrew angle={32} className="absolute top-4 left-4 hidden sm:inline-block" />
        <HwScrew angle={122} className="absolute top-4 right-4 hidden sm:inline-block" />
        <div className="space-y-4">
          <HwScreen className="inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider">
            <HwLed state="on" size="sm" pulse />
            <span>Proceso de Compra y Licenciamiento Musical</span>
          </HwScreen>
          <h1 className="text-3xl font-black tracking-tight text-[var(--hw-ink)] sm:text-5xl">
            ¿Cómo funciona {settings.brandName}?
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-[var(--hw-ink-muted)]">
            Trato directo con <strong className="text-[var(--hw-ink)]">{settings.producerName}</strong>: sin intermediarios, sin comisiones ocultas y con archivos de estudio listos para grabar.
          </p>
        </div>
      </HwRack>

      {/* Step-by-Step for Artists */}
      <section className="space-y-8">
        <div className="border-b border-[var(--hw-bezel)] pb-4">
          <span className="hw-label-silk text-[var(--hw-accent)]">
            Workflow de Estudio
          </span>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--hw-ink)]">
            Cómo licenciar tu próximo instrumental en 3 pasos
          </h2>
          <p className="mt-1 text-sm text-[var(--hw-ink-muted)]">
            Desde que escuchas el beat hasta que tienes los archivos WAV/Stems en tu sesión de grabación:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {artistSteps.map((item) => {
            const Icon = item.icon;
            return (
              <HwRack key={item.step} interactive className="flex flex-col justify-between p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <HwScreen className="px-2.5 py-1 text-xs font-bold">
                      PASO {item.step}
                    </HwScreen>
                    <div className="hw-well flex h-9 w-9 items-center justify-center rounded-xl text-[var(--hw-accent)]">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="text-lg font-extrabold text-[var(--hw-ink)]">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-[var(--hw-bezel)] pt-4 text-xs font-semibold text-teal-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Archivos sin tags + Contrato incluido</span>
                </div>
              </HwRack>
            );
          })}
        </div>
      </section>

      {/* Studio & Custom Production Services */}
      <HwRack trim className="p-6 sm:p-10 space-y-8">
        <div className="max-w-2xl space-y-2">
          <span className="hw-label-silk text-[var(--hw-accent)]">
            Calidad de Estudio Profesional
          </span>
          <h2 className="text-2xl font-black tracking-tight text-[var(--hw-ink)]">
            Servicios para Artistas, Cantantes y Sellos
          </h2>
          <p className="text-sm text-[var(--hw-ink-muted)]">
            Además del catálogo disponible para entrega inmediata, ofrecemos acompañamiento personalizado para tu proyecto musical:
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {studioServices.map((service, idx) => {
            const Icon = service.icon;
            return (
              <div key={idx} className="hw-well rounded-2xl p-5 space-y-3">
                <div className="hw-key-accent flex h-10 w-10 items-center justify-center rounded-xl">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-extrabold text-[var(--hw-ink)]">
                  {service.title}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                  {service.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hw-bezel)] pt-6">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="hw-key-accent inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold"
            >
              <span>Explorar Catálogo de Beats</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/licencias"
              className="hw-key inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold"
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
            className="hw-key-coral inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Hablar con {settings.producerName}</span>
          </a>
        </div>
      </HwRack>

      {/* Embedded Custom Beat Brief Form */}
      <section aria-label="Solicitar instrumental personalizado">
        <CustomBeatBriefForm />
      </section>
    </main>
  );
}
