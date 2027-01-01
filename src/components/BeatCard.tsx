'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Beat,
  generateWhatsAppLink,
} from '../modules/beats/domain/beat.entity';
import { getBeatPath } from '../modules/beats/domain/beat-detail.domain';
import { usePlayer } from '../modules/player/context/PlayerContext';
import { useCustomerProfile } from '../modules/customers/context/CustomerProfileContext';
import { pushGtmEvent } from './GoogleTagManager';
import { ShareBeatModal } from './ShareBeatModal';
import {
  Heart,
  MessageCircle,
  Music,
  Pause,
  Play,
  Share2,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { HwLed } from './hardware';

interface BeatCardProps {
  beat: Beat;
  playlist: Beat[];
  whatsAppPhone?: string;
  currencySymbol?: string;
  brandName?: string;
  onSelectLicense?: (beat: Beat) => void;
  isEditor?: boolean;
}

function buildWaveformBars(seedSource: string, bpm: number): number[] {
  let seed = bpm * 31;
  for (let i = 0; i < seedSource.length; i += 1) {
    seed = (seed * 33 + seedSource.charCodeAt(i)) % 9973;
  }
  return Array.from({ length: 16 }, (_, idx) => {
    const val = ((seed + idx * 719 + (idx % 3) * 211) % 68) + 28;
    return Math.min(96, Math.max(24, val));
  });
}

export function BeatCard({
  beat,
  playlist,
  whatsAppPhone = '521234567890',
  currencySymbol = '$',
  brandName = 'BeatMakerPlace',
  onSelectLicense,
  isEditor,
}: BeatCardProps) {
  const { currentBeat, isPlaying, playBeat, togglePlay, openLicenseModal } =
    usePlayer();
  const { isFavoriteBeat, toggleFavoriteBeat } = useCustomerProfile();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const beatPath = getBeatPath(beat.id);

  const handleOpenLicense = () => {
    pushGtmEvent('license_modal_open', {
      beat_id: beat.id,
      beat_title: beat.title,
      price_standard: beat.priceStandard,
    });
    if (onSelectLicense) {
      onSelectLicense(beat);
    } else {
      openLicenseModal(beat);
    }
  };

  const isThisBeatActive = currentBeat?.id === beat.id;
  const isThisBeatPlaying = isThisBeatActive && isPlaying;
  const isFavorite = isFavoriteBeat(beat.id);

  const waveformBars = useMemo(
    () => buildWaveformBars(`${beat.id}-${beat.title}`, beat.bpm),
    [beat.id, beat.title, beat.bpm]
  );

  const handlePlayToggle = () => {
    if (isThisBeatActive) {
      togglePlay();
    } else {
      playBeat(beat, playlist);
      pushGtmEvent('beat_play', {
        beat_id: beat.id,
        beat_title: beat.title,
        bpm: beat.bpm,
        genre: beat.genre,
      });
    }
  };

  const whatsAppLink = generateWhatsAppLink(whatsAppPhone, beat, 'Standard', {
    price: beat.priceStandard,
    currencySymbol,
    brandName,
  });

  return (
    <article
      aria-label={`Beat ${beat.title}`}
      className={`hw-beat-card hw-rack hw-rack-interactive group relative overflow-hidden flex flex-col justify-between rounded-2xl p-3.5 ${
        isThisBeatPlaying ? 'is-playing' : ''
      } ${
        isThisBeatActive
          ? 'border-[rgba(34,211,238,0.72)] shadow-[0_18px_42px_rgba(0,0,0,0.72),0_0_24px_rgba(34,211,238,0.28)]'
          : ''
      }`}
    >
      <div>
        {/* Vinyl Sleeve + Peeking Spinning Vinyl */}
        <div className="relative pr-5">
          <div className="hw-vinyl-peek" aria-hidden="true" />
          <div className="relative z-10 aspect-video w-full overflow-hidden rounded-xl border border-black/60 bg-[#080c14] shadow-[0_8px_20px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(255,255,255,0.2)]">
            {beat.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={beat.coverUrl}
                alt={beat.title}
                className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                  isThisBeatPlaying ? 'scale-105' : ''
                }`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#0d2236_0%,#1b2c48_55%,#3b1c36_100%)] text-cyan-300/60">
                <Music className="h-10 w-10" />
              </div>
            )}

            {/* Subtle acrylic glass sheen on hover */}
            <div className="hw-sleeve-glare" aria-hidden="true" />

            {/* Dark gradient scrim for contrast */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b12]/80 via-transparent to-[#070b12]/35"
              aria-hidden="true"
            />

            {/* Featured Badge */}
            {beat.isFeatured && (
              <div className="absolute left-2 top-2 z-10 flex items-center gap-1 whitespace-nowrap rounded-md border border-cyan-300/50 bg-[#041820]/85 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-cyan-300 backdrop-blur-sm shadow-[0_0_12px_rgba(34,211,238,0.25)]">
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Destacado</span>
              </div>
            )}

            {/* Genre Badge, Share & Favorite Hardware Pads */}
            <div
              className={`absolute right-2 top-2 z-10 flex items-center justify-end gap-1.5 ${
                beat.isFeatured ? 'max-w-[58%]' : 'max-w-[calc(100%-16px)]'
              }`}
            >
              <span className="min-w-0 truncate whitespace-nowrap rounded-md border border-white/15 bg-[#05080f]/80 px-1.5 py-0.5 text-[11px] font-bold text-[var(--hw-ink)] backdrop-blur-sm">
                {beat.genre}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isEditor) {
                    setIsShareModalOpen(true);
                  }
                }}
                aria-label={`Compartir ${beat.title}`}
                title="Compartir beat"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#05080f]/75 text-slate-300 backdrop-blur-sm transition-transform hover:border-cyan-400/55 hover:text-cyan-300 active:scale-90 cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFavoriteBeat(beat.id);
                }}
                aria-label={
                  isFavorite
                    ? `Quitar ${beat.title} de favoritos`
                    : `Agregar ${beat.title} a favoritos`
                }
                title={
                  isFavorite
                    ? 'Quitar de mis favoritos'
                    : 'Guardar en mis favoritos'
                }
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border backdrop-blur-sm transition-transform active:scale-90 cursor-pointer ${
                  isFavorite
                    ? 'border-rose-400/75 bg-rose-500/30 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.45)]'
                    : 'border-white/15 bg-[#05080f]/75 text-slate-300 hover:border-rose-400/55 hover:text-rose-300'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`}
                />
              </button>
            </div>

            {/* Play/Pause Physical Overlay Trigger */}
            <button
              type="button"
              onClick={handlePlayToggle}
              aria-label={
                isThisBeatPlaying
                  ? `Pausar ${beat.title}`
                  : `Reproducir ${beat.title}`
              }
              className={`absolute inset-0 flex items-center justify-center bg-[#060a12]/35 backdrop-blur-[1px] transition-opacity duration-200 cursor-pointer ${
                isThisBeatActive
                  ? 'opacity-100'
                  : 'opacity-0 group-hover:opacity-100 focus:opacity-100'
              }`}
            >
              <div
                className={`${
                  isThisBeatPlaying ? 'hw-key-coral' : 'hw-key-accent'
                } flex h-12 w-12 items-center justify-center rounded-2xl`}
              >
                {isThisBeatPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Title & Price */}
        <div className="mt-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm @[640px]/page:text-base font-extrabold tracking-tight text-[var(--hw-ink)] transition-colors group-hover:text-[var(--hw-accent)]">
              <Link
                href={beatPath}
                onClick={isEditor ? (e) => e.preventDefault() : undefined}
                className="hover:underline focus:outline-none focus:underline"
              >
                {beat.title}
              </Link>
            </h3>
            <p className="truncate text-xs text-[var(--hw-ink-muted)]">
              Prod. {beat.producer}
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <span className="hw-label-silk block" style={{ fontSize: '9px' }}>
              Desde
            </span>
            <span className="font-mono text-base font-black text-[var(--hw-accent)]">
              {currencySymbol}
              {beat.priceStandard}
            </span>
          </div>
        </div>

        {/* Recessed Waveform + BPM/Key Readout */}
        <div className="hw-well mt-3 flex items-center justify-between gap-2.5 rounded-xl px-2.5 py-2">
          <div className="flex h-6 flex-1 items-end gap-[3px]" aria-hidden="true">
            {waveformBars.map((heightPct, idx) => (
              <span
                key={idx}
                className="hw-wf-bar"
                style={{
                  height: `${heightPct}%`,
                  animationDelay: `${(idx * 0.06).toFixed(2)}s`,
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-mono font-bold">
            <span className="text-[var(--hw-ink)]">{beat.bpm}</span>
            <span className="text-[var(--hw-ink-muted)] opacity-50">·</span>
            <span className="text-[var(--hw-accent)]">{beat.musicalKey}</span>
          </div>
        </div>

        {/* Exclusive badge & tags */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap gap-1.5 min-w-0">
            {beat.tags &&
              beat.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-mono text-[var(--hw-ink-muted)] truncate"
                >
                  #{tag}
                </span>
              ))}
          </div>
          {beat.priceExclusive && (
            <span className="rounded-md border border-rose-500/35 bg-rose-500/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-300 shrink-0">
              Excl. {currencySymbol}
              {beat.priceExclusive}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Hardware Action Strip */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--hw-bezel)] pt-3">
        <button
          type="button"
          onClick={handlePlayToggle}
          className={`hw-key inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
            isThisBeatPlaying
              ? 'is-down border-[rgba(244,63,94,0.65)] text-rose-300'
              : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
          }`}
        >
          <HwLed
            state={isThisBeatPlaying ? 'rec' : isThisBeatActive ? 'on' : 'off'}
            size="sm"
            pulse={isThisBeatPlaying}
          />
          <span>{isThisBeatPlaying ? 'Sonando' : 'Escuchar'}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenLicense}
            className="hw-key-accent flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Licenciar</span>
          </button>

          <a
            href={whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={isEditor ? (e) => e.preventDefault() : undefined}
            aria-label={`Consultar por WhatsApp sobre ${beat.title}`}
            title="Compra directa por WhatsApp"
            className="hw-key flex items-center gap-1 rounded-lg border-teal-500/45 px-2.5 py-1.5 text-xs font-bold text-teal-300 hover:text-teal-200"
          >
            <MessageCircle className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {!isEditor && (
        <ShareBeatModal
          beat={isShareModalOpen ? beat : null}
          brandName={brandName}
          currencySymbol={currencySymbol}
          onClose={() => setIsShareModalOpen(false)}
        />
      )}
    </article>
  );
}
