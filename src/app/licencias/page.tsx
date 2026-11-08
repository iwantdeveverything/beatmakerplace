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
    <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
      {/* Header */}
      <section className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Contratos Transparentes · Entrega Inmediata</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Guía Completa de Licencias Musicales
        </h1>
        <p className="mx-auto max-w-2xl text-sm sm:text-base text-zinc-400">
          Conocé en detalle los derechos de distribución, formatos de archivo y alcances comerciales que incluye cada nivel de licencia en{' '}
          <strong className="text-white">{settings.brandName}</strong>.
        </p>
      </section>

      {/* 4 License Tier Cards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {settings.licenseTiers.map((tier) => (
          <div
            key={tier.id}
            className={`flex flex-col justify-between rounded-2xl border p-6 ${
              tier.isPopular
                ? 'border-amber-500 bg-zinc-900/90 ring-1 ring-amber-500/30 shadow-xl'
                : 'border-zinc-800 bg-zinc-900/40'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  {getTierIcon(tier.id)}
                </div>
                {tier.isPopular && (
                  <span className="rounded-md bg-amber-500 px-2.5 py-0.5 text-[10px] font-bold text-zinc-950">
                    Más Elegida
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-lg font-bold text-white">{tier.name}</h2>
              <p className="mt-1 text-xs text-zinc-400">{tier.tagline}</p>

              <div className="mt-5 flex items-baseline gap-1 border-b border-zinc-800 pb-4">
                <span className="text-xs text-zinc-500">Desde</span>
                <span className="font-mono text-3xl font-extrabold text-amber-400">
                  {settings.currencySymbol}
                  {tier.defaultPrice}
                </span>
                <span className="text-xs font-mono text-zinc-500">
                  {settings.currencyCode || 'USD'}
                </span>
              </div>

              <div className="mt-4 space-y-1 text-xs">
                <p className="font-semibold text-white">{tier.format}</p>
                <p className="text-zinc-400">{tier.streamLimit}</p>
              </div>

              <ul className="mt-4 space-y-2.5">
                {tier.features.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-zinc-300"
                  >
                    <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-800">
              <a
                href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                  `¡Hola ${settings.producerName}! Quiero adquirir o consultar sobre la ${tier.name} (${settings.currencySymbol}${tier.defaultPrice}) en ${settings.brandName}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          </div>
        ))}
      </section>

      {/* Detailed Comparison Matrix Table */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Tabla Comparativa de Derechos
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Compará de un vistazo las diferencias técnicas y legales entre licencias no exclusivas (Leasing) y Derechos Exclusivos:
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/40">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="border-b border-zinc-800 bg-zinc-950/80 text-zinc-400 uppercase font-mono text-[11px]">
              <tr>
                <th className="py-4 px-5">Característica / Derecho</th>
                <th className="py-4 px-5">Básica (MP3)</th>
                <th className="py-4 px-5 text-amber-400">Studio (WAV)</th>
                <th className="py-4 px-5">Pro (Stems)</th>
                <th className="py-4 px-5 text-emerald-400">Exclusiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-zinc-900/60">
                  <td className="py-3.5 px-5 font-semibold text-white">
                    {row.label}
                  </td>
                  <td className="py-3.5 px-5">{row.mp3}</td>
                  <td className="py-3.5 px-5 font-medium text-amber-300">
                    {row.wav}
                  </td>
                  <td className="py-3.5 px-5">{row.stems}</td>
                  <td className="py-3.5 px-5 font-medium text-emerald-300">
                    {row.exclusive}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ & CTA */}
      {settings.faqItems && settings.faqItems.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-medium">
            <HelpCircle className="h-4 w-4" />
            <span>Preguntas Frecuentes Legales y Técnicas</span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {settings.faqItems.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5"
              >
                <h3 className="text-sm font-semibold text-white">
                  {item.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-white">
            ¿Listo para elegir tu instrumental?
          </h3>
          <p className="text-xs text-zinc-400">
            Volvé al catálogo, reproducí tus beats favoritos y abrí el selector de licencias con un clic.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
        >
          Ir al Catálogo de Beats
        </Link>
      </div>
    </main>
  );
}
