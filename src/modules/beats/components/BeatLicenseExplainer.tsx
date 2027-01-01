'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Crown,
  Disc3,
  FileAudio,
  Layers,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Beat, generateWhatsAppLink } from '../domain/beat.entity';
import {
  LicenseTierId,
  StoreSettings,
  resolveBeatLicenseOptions,
} from '../../settings/domain/store-settings.entity';
import { pushGtmEvent } from '../../../components/GoogleTagManager';
import { HwLed, HwRack, HwScreen } from '../../../components/hardware';

interface BeatLicenseExplainerProps {
  beat: Beat;
  settings: StoreSettings;
}

function getTierIcon(id: LicenseTierId) {
  switch (id) {
    case 'mp3':
      return <Disc3 className="h-4 w-4" />;
    case 'wav':
      return <FileAudio className="h-4 w-4" />;
    case 'stems':
      return <Layers className="h-4 w-4" />;
    case 'exclusive':
      return <Crown className="h-4 w-4" />;
    default:
      return <ShieldCheck className="h-4 w-4" />;
  }
}

export function BeatLicenseExplainer({
  beat,
  settings,
}: BeatLicenseExplainerProps) {
  const options = resolveBeatLicenseOptions(beat, settings);
  const [selectedTierId, setSelectedTierId] = useState<LicenseTierId>('wav');

  const activeOption =
    options.find((option) => option.id === selectedTierId) || options[0];

  const checkoutUrl = generateWhatsAppLink(
    settings.whatsAppPhone,
    beat,
    activeOption.name,
    {
      price: activeOption.price,
      currencySymbol: settings.currencySymbol,
      brandName: settings.brandName,
      deliverables: activeOption.format,
    }
  );

  return (
    <section
      id="beat-licencias"
      aria-labelledby="beat-licenses-heading"
      className="scroll-mt-24 space-y-5"
    >
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--hw-accent)]">
          <ShieldCheck className="h-4 w-4" />
          <span>Licencias y derechos para este beat</span>
        </div>
        <h2
          id="beat-licenses-heading"
          className="text-xl font-black tracking-tight text-[var(--hw-ink)] sm:text-2xl"
        >
          Elige cómo licenciar &ldquo;{beat.title}&rdquo;
        </h2>
        <p className="max-w-3xl text-xs leading-relaxed text-[var(--hw-ink-muted)] sm:text-sm">
          Cada licencia define el formato de audio que recibes sin marcas de voz y el alcance comercial de tu lanzamiento en plataformas digitales. El acuerdo y la entrega se coordinan de forma directa con {settings.producerName} por WhatsApp.
        </p>
      </div>

      {/* 4 Selectable License Cards (Mobile-first stack -> 2 cols -> 4 cols) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {options.map((tier) => {
          const isSelected = tier.id === activeOption.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => setSelectedTierId(tier.id)}
              aria-pressed={isSelected}
              className={`hw-key flex flex-col justify-between rounded-2xl p-4 text-left ${
                isSelected
                  ? 'is-down border-[rgba(34,211,238,0.75)] shadow-[0_1px_0_var(--hw-pad-lip),0_0_20px_rgba(34,211,238,0.22),inset_0_2px_6px_rgba(0,0,0,0.55)]'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      isSelected
                        ? 'border-cyan-300/60 bg-cyan-400 text-[#041820]'
                        : 'border-white/10 bg-[#0b1019] text-[var(--hw-ink-muted)]'
                    }`}
                  >
                    {getTierIcon(tier.id)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {tier.isPopular && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-rose-400/50 bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        <Sparkles className="h-2.5 w-2.5" />
                        Más elegida
                      </span>
                    )}
                    <HwLed state={isSelected ? 'on' : 'off'} size="sm" />
                  </div>
                </div>

                <h3 className="mt-3 text-sm font-extrabold text-[var(--hw-ink)]">
                  {tier.name}
                </h3>
                <p className="mt-1 text-[11px] text-[var(--hw-ink-muted)]">
                  {tier.format}
                </p>
              </div>

              <div className="mt-4 flex items-baseline justify-between border-t border-[var(--hw-bezel)] pt-3">
                <span className="text-[11px] text-[var(--hw-ink-muted)] truncate pr-2">
                  {tier.streamLimit}
                </span>
                <span className="shrink-0 font-mono text-lg font-black text-[var(--hw-accent)]">
                  {settings.currencySymbol}
                  {tier.price.toFixed(2)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Tier Explanation & Direct Checkout Rack */}
      <HwRack trim className="p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-8">
            <div className="space-y-1">
              <span className="hw-label-silk text-[var(--hw-accent)]">
                Detalle de la licencia seleccionada
              </span>
              <h3 className="text-lg font-black text-[var(--hw-ink)] sm:text-xl">
                {activeOption.name}
              </h3>
              <p className="text-xs text-[var(--hw-ink-muted)] sm:text-sm">
                {activeOption.tagline}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {activeOption.features.map((feature, index) => (
                <div
                  key={index}
                  className="hw-well flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs text-[var(--hw-ink)]"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-400" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-[var(--hw-ink-muted)]">
              {activeOption.id === 'exclusive'
                ? 'Nota: Al adquirir Derechos Exclusivos, el instrumental se retira de la tienda pública para nuevos clientes.'
                : 'Nota: Las licencias no exclusivas (Leasing) permiten distribuir tu canción manteniendo el beat disponible en el catálogo.'}
            </p>
          </div>

          <div className="space-y-3 lg:col-span-4 lg:border-l lg:border-[var(--hw-bezel)] lg:pl-6">
            <HwScreen className="rounded-xl px-4 py-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                  Precio para este beat
                </span>
                <span className="font-mono text-2xl font-black">
                  {settings.currencySymbol}
                  {activeOption.price.toFixed(2)}
                </span>
              </div>
              <p className="mt-1 text-[10px] opacity-75 truncate">
                {settings.currencyCode || 'USD'} · {activeOption.format}
              </p>
            </HwScreen>

            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                pushGtmEvent('whatsapp_checkout_click', {
                  beat_id: beat.id,
                  beat_title: beat.title,
                  license_tier: activeOption.id,
                  license_name: activeOption.name,
                  price: activeOption.price,
                  currency: settings.currencyCode || 'USD',
                  surface: 'beat_detail_explainer',
                })
              }
              className="hw-key-accent flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold uppercase tracking-wider"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Adquirir por WhatsApp</span>
            </a>

            <Link
              href="/licencias"
              className="hw-key flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
            >
              Abrir comparador completo de licencias
            </Link>
          </div>
        </div>
      </HwRack>
    </section>
  );
}
