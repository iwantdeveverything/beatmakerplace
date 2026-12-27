'use client';

import React from 'react';
import Link from 'next/link';
import {
  Check,
  Crown,
  Disc3,
  FileAudio,
  HelpCircle,
  Layers,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { useStoreSettings } from '../../modules/settings/context/StoreSettingsContext';
import {
  LicenseTierId,
  sanitizeWhatsAppPhone,
} from '../../modules/settings/domain/store-settings.entity';
import { HwLed, HwRack, HwScreen, HwScrew } from '../../components/hardware';

export default function LicenciasPage() {
  const { settings } = useStoreSettings();
  const cleanPhone = sanitizeWhatsAppPhone(settings.whatsAppPhone);

  const getTierIcon = (id: LicenseTierId) => {
    switch (id) {
      case 'mp3':
        return <Disc3 className="h-5 w-5" />;
      case 'wav':
        return <FileAudio className="h-5 w-5" />;
      case 'stems':
        return <Layers className="h-5 w-5" />;
      case 'exclusive':
        return <Crown className="h-5 w-5" />;
    }
  };

  const comparisonRows = [
    {
      label: 'Formato de Audio Entregado',
      mp3: 'MP3 320kbps sin marcas',
      wav: 'WAV 24-bit + MP3 320kbps',
      stems: 'Pistas WAV Separadas (Stems) + WAV + MP3',
      exclusive: 'Full Stems WAV + Master WAV 24-bit',
    },
    {
      label: 'Límite de Reproducciones (Streams)',
      mp3: 'Hasta 10,000 streams',
      wav: 'Hasta 100,000 streams',
      stems: 'Ilimitadas',
      exclusive: 'Ilimitadas a perpetuidad',
    },
    {
      label: 'Monetización en Spotify / Apple Music / YouTube',
      mp3: 'Incluida (hasta tope)',
      wav: 'Incluida (hasta tope)',
      stems: '100% Monetización Ilimitada',
      exclusive: '100% Monetización + Propiedad Exclusiva',
    },
    {
      label: 'Presentaciones en Vivo y Shows',
      mp3: 'No lucrativos / Indie',
      wav: 'Incluido',
      stems: 'Ilimitados',
      exclusive: 'Ilimitados globalmente',
    },
    {
      label: 'Disponibilidad del Beat en la Tienda',
      mp3: 'Sigue disponible (No exclusiva)',
      wav: 'Sigue disponible (No exclusiva)',
      stems: 'Sigue disponible (No exclusiva)',
      exclusive: 'Se retira de la tienda inmediatamente',
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16 pb-32">
      {/* Header */}
      <HwRack trim className="p-6 sm:p-10 text-center relative">
        <HwScrew angle={24} className="absolute top-4 left-4 hidden sm:inline-block" />
        <HwScrew angle={118} className="absolute top-4 right-4 hidden sm:inline-block" />
        <div className="space-y-4">
          <HwScreen className="inline-flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider">
            <HwLed state="ok" size="sm" pulse />
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>Contratos Transparentes · Entrega Inmediata</span>
          </HwScreen>
          <h1 className="text-3xl font-black tracking-tight text-[var(--hw-ink)] sm:text-5xl">
            Guía Completa de Licencias Musicales
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-[var(--hw-ink-muted)]">
            Conoce en detalle los derechos de distribución, formatos de archivo y alcances comerciales que incluye cada nivel de licencia en{' '}
            <strong className="text-[var(--hw-ink)]">{settings.brandName}</strong>.
          </p>
        </div>
      </HwRack>

      {/* 4 License Tier Cards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {settings.licenseTiers.map((tier) => (
          <HwRack
            key={tier.id}
            trim={tier.isPopular}
            interactive
            className={`flex flex-col justify-between ${
              tier.isPopular
                ? 'border-[rgba(34,211,238,0.68)] shadow-[0_18px_42px_rgba(0,0,0,0.72),0_0_24px_rgba(34,211,238,0.2)]'
                : ''
            }`}
          >
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <div className="hw-well flex h-10 w-10 items-center justify-center rounded-xl text-[var(--hw-accent)]">
                    {getTierIcon(tier.id)}
                  </div>
                  {tier.isPopular && (
                    <span className="rounded-md border border-rose-400/50 bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                      Más Elegida
                    </span>
                  )}
                </div>

                <h2 className="mt-4 text-lg font-extrabold text-[var(--hw-ink)]">
                  {tier.name}
                </h2>
                <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
                  {tier.tagline}
                </p>

                <div className="hw-well mt-5 flex items-baseline gap-1.5 rounded-xl px-3.5 py-2.5">
                  <span className="hw-label-silk" style={{ fontSize: '9px' }}>
                    Desde
                  </span>
                  <span className="font-mono text-2xl font-black text-[var(--hw-accent)]">
                    {settings.currencySymbol}
                    {tier.defaultPrice}
                  </span>
                  <span className="text-xs font-mono text-[var(--hw-ink-muted)]">
                    {settings.currencyCode || 'USD'}
                  </span>
                </div>

                <div className="mt-4 space-y-1 text-xs">
                  <p className="font-bold text-[var(--hw-ink)]">{tier.format}</p>
                  <p className="text-[var(--hw-ink-muted)]">{tier.streamLimit}</p>
                </div>

                <ul className="mt-4 space-y-2.5">
                  {tier.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-[var(--hw-ink)]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-teal-400" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-[var(--hw-bezel)] pt-4">
                <a
                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `¡Hola ${settings.producerName}! Quiero adquirir o consultar sobre la ${tier.name} (${settings.currencySymbol}${tier.defaultPrice}) en ${settings.brandName}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${
                    tier.isPopular ? 'hw-key-accent' : 'hw-key'
                  } flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold`}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Consultar por WhatsApp</span>
                </a>
              </div>
            </div>
          </HwRack>
        ))}
      </section>

      {/* Detailed Comparison Matrix Table */}
      <section className="space-y-4">
        <div>
          <span className="hw-label-silk text-[var(--hw-accent)]">
            Especificaciones Técnicas
          </span>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[var(--hw-ink)]">
            Tabla Comparativa de Derechos
          </h2>
          <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
            Compara de un vistazo las diferencias técnicas y legales entre licencias no exclusivas (Leasing) y Derechos Exclusivos:
          </p>
        </div>

        <HwRack trim className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[var(--hw-ink)]">
            <thead className="border-b border-[var(--hw-bezel)] bg-[rgba(8,12,20,0.7)] font-mono text-[11px] uppercase text-[var(--hw-ink-muted)]">
              <tr>
                <th className="py-4 px-5">Característica / Derecho</th>
                <th className="py-4 px-5">Básica (MP3)</th>
                <th className="py-4 px-5 text-[var(--hw-accent)]">Studio (WAV)</th>
                <th className="py-4 px-5">Pro (Stems)</th>
                <th className="py-4 px-5 text-rose-300">Exclusiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hw-bezel)]">
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="transition hover:bg-cyan-500/5">
                  <td className="py-3.5 px-5 font-bold text-[var(--hw-ink)]">
                    {row.label}
                  </td>
                  <td className="py-3.5 px-5 text-[var(--hw-ink-muted)]">
                    {row.mp3}
                  </td>
                  <td className="py-3.5 px-5 font-semibold text-[var(--hw-accent)]">
                    {row.wav}
                  </td>
                  <td className="py-3.5 px-5 text-[var(--hw-ink)]">
                    {row.stems}
                  </td>
                  <td className="py-3.5 px-5 font-semibold text-rose-300">
                    {row.exclusive}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </HwRack>
      </section>

      {/* FAQ & CTA */}
      {settings.faqItems && settings.faqItems.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[var(--hw-accent)]">
            <HelpCircle className="h-4 w-4" />
            <span>Preguntas Frecuentes Legales y Técnicas</span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {settings.faqItems.map((item, idx) => (
              <HwRack key={idx} interactive className="p-5">
                <div className="hw-label-silk mb-2 text-[var(--hw-accent)]">
                  FAQ · 0{idx + 1}
                </div>
                <h3 className="text-sm font-extrabold text-[var(--hw-ink)]">
                  {item.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--hw-ink-muted)]">
                  {item.answer}
                </p>
              </HwRack>
            ))}
          </div>
        </section>
      )}

      <HwRack trim className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-[var(--hw-ink)]">
            ¿Listo para elegir tu instrumental?
          </h3>
          <p className="text-xs text-[var(--hw-ink-muted)]">
            Vuelve al catálogo, reproduce tus beats favoritos y abre el selector de licencias con un clic.
          </p>
        </div>
        <Link
          href="/"
          className="hw-key-accent rounded-xl px-5 py-2.5 text-xs font-extrabold whitespace-nowrap"
        >
          Ir al Catálogo de Beats
        </Link>
      </HwRack>
    </main>
  );
}
