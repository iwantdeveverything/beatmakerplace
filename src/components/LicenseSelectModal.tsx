'use client';

import React, { useEffect, useState } from 'react';
import {
  Beat,
  generateWhatsAppLink,
} from '../modules/beats/domain/beat.entity';
import {
  StoreSettings,
  resolveBeatLicenseOptions,
  LicenseTierId,
} from '../modules/settings/domain/store-settings.entity';
import { usePlayer } from '../modules/player/context/PlayerContext';
import { pushGtmEvent } from './GoogleTagManager';
import {
  Check,
  Crown,
  Disc3,
  FileAudio,
  Layers,
  MessageCircle,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { HwLed, HwRack, HwScreen, HwScrew } from './hardware';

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
  const { currentBeat, isPlaying, playBeat, togglePlay } = usePlayer();
  const [selectedTierId, setSelectedTierId] = useState<LicenseTierId>('wav');
  const [artistNote, setArtistNote] = useState('');

  useEffect(() => {
    if (!beat) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [beat, onClose]);

  if (!beat) return null;

  const options = resolveBeatLicenseOptions(beat, settings);
  const activeOption =
    options.find((o) => o.id === selectedTierId) || options[0];

  const baseUrl = generateWhatsAppLink(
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

  const trimmedNote = artistNote.trim();
  const checkoutUrl = trimmedNote
    ? `${baseUrl}${encodeURIComponent(`\n\nProyecto / Artista: ${trimmedNote}`)}`
    : baseUrl;

  const isAuditioning = currentBeat?.id === beat.id && isPlaying;

  const handleAudition = () => {
    if (currentBeat?.id === beat.id) {
      togglePlay();
    } else {
      playBeat(beat, [beat]);
    }
  };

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
      default:
        return <Sparkles className="h-4 w-4" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="license-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <HwRack
          trim
          className="flex max-h-[90vh] w-full flex-col relative"
        >
          <HwScrew angle={26} className="absolute top-3.5 left-3.5 hidden sm:inline-block" />

          {/* Modal Header */}
          <div className="flex items-center justify-between border-b border-[var(--hw-bezel)] bg-[rgba(8,12,20,0.6)] px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3 min-w-0 sm:pl-4">
              {beat.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={beat.coverUrl}
                  alt={beat.title}
                  className="h-12 w-16 rounded-lg object-cover border border-white/15 shadow-[0_4px_12px_rgba(0,0,0,0.6)] shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-mono font-bold uppercase tracking-widest text-[var(--hw-accent)]">
                  <HwLed state={isAuditioning ? 'rec' : 'on'} size="sm" pulse />
                  <span>Seleccionar Cartucho de Licencia</span>
                </div>
                <h2
                  id="license-modal-title"
                  className="truncate text-lg font-black tracking-tight text-[var(--hw-ink)]"
                >
                  {beat.title}
                </h2>
                <p className="text-xs font-mono text-[var(--hw-ink-muted)] truncate">
                  Prod. {beat.producer} · {beat.bpm} BPM · {beat.musicalKey}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAudition}
                aria-label={
                  isAuditioning
                    ? `Pausar vista previa de ${beat.title}`
                    : `Escuchar vista previa de ${beat.title}`
                }
                className={`${
                  isAuditioning ? 'hw-key-coral' : 'hw-key'
                } flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-bold`}
              >
                {isAuditioning ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                <span className="hidden sm:inline">
                  {isAuditioning ? 'Pausar' : 'Escuchar'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar selector de licencias"
                className="hw-key rounded-xl p-2 text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)] shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

        {/* Modal Body */}
        <div className="grid grid-cols-1 gap-5 overflow-y-auto p-5 sm:p-6 md:grid-cols-12">
          {/* Tier Cartridges Column */}
          <div className="space-y-2.5 md:col-span-7">
            <p className="hw-label-silk mb-2">
              Elige según el alcance de tu lanzamiento
            </p>
            {options.map((tier) => {
              const isSelected = tier.id === activeOption.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierId(tier.id)}
                  aria-pressed={isSelected}
                  className={`hw-key w-full rounded-xl p-3.5 text-left ${
                    isSelected
                      ? 'is-down border-[rgba(34,211,238,0.75)] shadow-[0_1px_0_var(--hw-pad-lip),0_0_20px_rgba(34,211,238,0.22),inset_0_2px_6px_rgba(0,0,0,0.55)]'
                      : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                          isSelected
                            ? 'border-cyan-300/60 bg-cyan-400 text-[#041820] shadow-[0_0_12px_rgba(34,211,238,0.5)]'
                            : 'border-white/10 bg-[#0b1019] text-[var(--hw-ink-muted)]'
                        }`}
                      >
                        {getTierIcon(tier.id)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <HwLed state={isSelected ? 'on' : 'off'} size="sm" />
                          <span className="text-sm font-extrabold text-[var(--hw-ink)]">
                            {tier.name}
                          </span>
                          {tier.isPopular && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-rose-400/50 bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                              <Sparkles className="h-2.5 w-2.5" />
                              Recomendada
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--hw-ink-muted)] truncate">
                          {tier.format} · {tier.streamLimit}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-base font-black text-[var(--hw-accent)]">
                        {settings.currencySymbol}
                        {tier.price.toFixed(2)}
                      </span>
                      {settings.currencyCode && (
                        <span className="block text-[10px] font-mono text-[var(--hw-ink-muted)]">
                          {settings.currencyCode}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Cartridge OLED Summary */}
          <div className="hw-well flex flex-col justify-between rounded-2xl p-5 md:col-span-5">
            <div>
              <div className="border-b border-[var(--hw-bezel)] pb-3">
                <span className="hw-label-silk">Resumen de Licencia</span>
                <h3 className="mt-1 text-base font-black text-[var(--hw-ink)]">
                  {activeOption.name}
                </h3>
                <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
                  {activeOption.tagline}
                </p>
              </div>

              <div className="mt-4 space-y-2.5">
                <span className="hw-label-silk block">Incluye</span>
                <ul className="space-y-2">
                  {activeOption.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2 text-xs text-[var(--hw-ink)]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-teal-400" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-[var(--hw-bezel)] pt-4">
              <div>
                <label
                  htmlFor="license-artist-note"
                  className="hw-label-silk mb-1.5 block text-[10px]"
                >
                  Tu proyecto o nota (opcional)
                </label>
                <input
                  id="license-artist-note"
                  type="text"
                  maxLength={120}
                  value={artistNote}
                  onChange={(e) => setArtistNote(e.target.value)}
                  placeholder="Ej: Single para lanzamiento en Spotify"
                  className="hw-well w-full rounded-lg border border-[var(--hw-bezel)] px-3 py-2 text-xs text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none transition focus:border-[var(--hw-accent)]"
                />
              </div>

              <HwScreen className="px-3.5 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                    Total Ticket
                  </span>
                  <span className="font-mono text-xl font-black">
                    {settings.currencySymbol}
                    {activeOption.price.toFixed(2)}{' '}
                    <span className="text-[11px] font-normal opacity-75">
                      {settings.currencyCode || 'USD'}
                    </span>
                  </span>
                </div>
                <p className="mt-1 truncate text-[10px] opacity-75">
                  {activeOption.format} · WHATSAPP CHECKOUT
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
                  })
                }
                className="hw-key-accent flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-extrabold uppercase tracking-wider"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Adquirir por WhatsApp</span>
              </a>
              <p className="text-center text-[11px] text-[var(--hw-ink-muted)]">
                Trato directo con {settings.producerName} · Entrega inmediata
              </p>
            </div>
          </div>
        </div>
        </HwRack>
      </div>
    </div>
  );
}
