'use client';

import React, { useState } from 'react';
import {
  Beat,
  generateWhatsAppLink,
} from '../modules/beats/domain/beat.entity';
import {
  StoreSettings,
  resolveBeatLicenseOptions,
  LicenseTierId,
} from '../modules/settings/domain/store-settings.entity';
import { pushGtmEvent } from './GoogleTagManager';
import {
  Check,
  Crown,
  Disc3,
  FileAudio,
  Layers,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';

interface LicenseSelectModalProps {
  beat: Beat | null;
  settings: StoreSettings;
  onClose: () => void;
}

export function LicenseSelectModal({
  beat,
  settings,
  onClose,
}: LicenseSelectModalProps) {
  const [selectedTierId, setSelectedTierId] = useState<LicenseTierId>('wav');

  if (!beat) return null;

  const options = resolveBeatLicenseOptions(beat, settings);
  const activeOption =
    options.find((o) => o.id === selectedTierId) || options[0];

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

  const getTierIcon = (id: LicenseTierId) => {
    switch (id) {
      case 'mp3':
        return <Disc3 className="h-4 w-4" />;
      case 'wav':
        return <FileAudio className="h-4 w-4" />;
      case 'stems':
        return <Layers className="h-4 w-4" />;
      case 'exclusive':
        return <Crown className="h-4 w-4" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="license-modal-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/60 px-6 py-4">
          <div className="flex items-center gap-3">
            {beat.coverUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={beat.coverUrl}
                alt={beat.title}
                className="h-12 w-16 rounded-lg object-cover border border-zinc-800"
              />
            )}
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400">
                Seleccionar Licencia Oficial
              </span>
              <h2
                id="license-modal-title"
                className="text-lg font-bold text-white"
              >
                {beat.title}
              </h2>
              <p className="text-xs text-zinc-400">
                Prod. {beat.producer} · {beat.bpm} BPM · {beat.musicalKey}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de licencias"
            className="rounded-lg border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 transition hover:border-zinc-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-12">
          {/* Tier Cards Column */}
          <div className="space-y-2.5 md:col-span-7">
            <p className="text-xs font-medium text-zinc-400 mb-2">
              Elegí el tipo de licencia según el alcance de tu lanzamiento:
            </p>
            {options.map((tier) => {
              const isSelected = tier.id === activeOption.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierId(tier.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/40'
                      : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700 hover:bg-zinc-950'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                          isSelected
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-400'
                        }`}
                      >
                        {getTierIcon(tier.id)}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">
                            {tier.name}
                          </span>
                          {tier.isPopular && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 border border-amber-500/30">
                              <Sparkles className="h-2.5 w-2.5" />
                              Recomendada
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {tier.format} · {tier.streamLimit}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-base font-bold text-amber-400">
                        {settings.currencySymbol}
                        {tier.price.toFixed(2)}
                      </span>
                      {settings.currencyCode && (
                        <span className="block text-[10px] font-mono text-zinc-500">
                          {settings.currencyCode}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Tier Summary & Deliverables */}
          <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-5 md:col-span-5">
            <div>
              <div className="border-b border-zinc-800 pb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Resumen de Licencia
                </span>
                <h3 className="mt-1 text-base font-bold text-white">
                  {activeOption.name}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  {activeOption.tagline}
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                <span className="text-xs font-semibold text-zinc-300">
                  Incluye:
                </span>
                <ul className="space-y-2">
                  {activeOption.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-xs text-zinc-300"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t border-zinc-800 pt-4">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-xs text-zinc-400">Total a abonar</span>
                <span className="font-mono text-2xl font-extrabold text-amber-400">
                  {settings.currencySymbol}
                  {activeOption.price.toFixed(2)}{' '}
                  <span className="text-xs font-normal text-zinc-500">
                    {settings.currencyCode || 'USD'}
                  </span>
                </span>
              </div>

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
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Adquirir Licencia por WhatsApp</span>
              </a>
              <p className="mt-2 text-center text-[11px] text-zinc-500">
                Trato directo con {settings.producerName} · Entrega inmediata de archivos
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
