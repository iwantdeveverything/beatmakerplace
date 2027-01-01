'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Pause, Play, Share2, ShoppingBag } from 'lucide-react';
import { Beat } from '../modules/beats/domain/beat.entity';
import { getBeatPath } from '../modules/beats/domain/beat-detail.domain';
import { usePlayer } from '../modules/player/context/PlayerContext';
import { useCustomerProfile } from '../modules/customers/context/CustomerProfileContext';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { HwLed } from './hardware';
import { WaveformVisualizer } from './WaveformVisualizer';
import { ShareBeatModal } from './ShareBeatModal';
import { pushGtmEvent } from './GoogleTagManager';

export interface BeatTrackRowProps {
  beat: Beat;
  index: number;
  playlist: Beat[];
  currencySymbol?: string;
  onSelectLicense: (beat: Beat) => void;
  onFavoriteToggled?: (title: string, isNowFavorite: boolean) => void;
}

export function BeatTrackRow({
  beat,
  index,
  playlist,
  currencySymbol = '$',
  onSelectLicense,
  onFavoriteToggled,
}: BeatTrackRowProps) {
  const {
    currentBeat,
    isPlaying,
    currentTime,
    duration,
    playBeat,
    togglePlay,
    seekTo,
  } = usePlayer();
  const { isFavoriteBeat, toggleFavoriteBeat } = useCustomerProfile();
  const { settings } = useStoreSettings();
  const [heartPopped, setHeartPopped] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const beatPath = getBeatPath(beat.id);

  const isActive = currentBeat?.id === beat.id;
  const isTrackPlaying = isActive && isPlaying;
  const isFavorite = isFavoriteBeat(beat.id);
  const progressPercent =
    isActive && duration > 0 ? (currentTime / duration) * 100 : 0;

  const handlePlayToggle = () => {
    if (isActive) {
      togglePlay();
    } else {
      playBeat(beat, playlist);
      pushGtmEvent('beat_play', {
        beat_id: beat.id,
        beat_title: beat.title,
        bpm: beat.bpm,
        genre: beat.genre,
        surface: 'track_row',
      });
    }
  };

  const handleSeek = (pct: number) => {
    if (isActive && duration > 0) {
      seekTo((pct / 100) * duration);
    } else {
      handlePlayToggle();
    }
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !isFavorite;
    toggleFavoriteBeat(beat.id);
    setHeartPopped(true);
    window.setTimeout(() => setHeartPopped(false), 360);
    onFavoriteToggled?.(beat.title, nextState);
  };

  return (
    <div className="@container/track-row w-full">
    <article
      aria-label={`Instrumental ${beat.title}`}
      className={`hw-rack hw-rack-interactive group flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 transition-all duration-200 @[580px]/track-row:px-4 @[580px]/track-row:py-3 @[700px]/track-row:grid @[700px]/track-row:grid-cols-12 @[700px]/track-row:gap-3 ${
        isActive ? 'border-[rgba(34,211,238,0.55)] shadow-[0_0_24px_-12px_var(--hw-glow)]' : ''
      }`}
    >
      {/* Channel LED + Index + Cover Play Button */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 @[580px]/track-row:gap-3 @[700px]/track-row:col-span-4">
        <div className="hidden shrink-0 items-center gap-2 @[580px]/track-row:flex">
          <HwLed
            state={isTrackPlaying ? 'on' : isActive ? 'ok' : 'off'}
            size="sm"
            pulse={isTrackPlaying}
          />
          <span className="w-5 text-center font-mono text-[11px] font-bold text-[var(--hw-ink-muted)]">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <button
          type="button"
          onClick={handlePlayToggle}
          aria-label={
            isTrackPlaying ? `Pausar ${beat.title}` : `Reproducir ${beat.title}`
          }
          className="hw-well relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[var(--hw-bezel)]"
        >
          {beat.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={beat.coverUrl}
              alt={beat.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : null}
          <span
            className={`absolute inset-0 flex items-center justify-center bg-[#060a11]/65 transition-opacity ${
              isActive
                ? 'opacity-100'
                : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
            }`}
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full shadow-md ${
                isTrackPlaying
                  ? 'bg-[var(--hw-accent-2)] text-white'
                  : 'bg-[var(--hw-accent)] text-[var(--hw-accent-ink)]'
              }`}
            >
              {isTrackPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
              )}
            </span>
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link
              href={beatPath}
              className="truncate text-left text-sm font-extrabold text-[var(--hw-ink)] transition hover:text-[var(--hw-accent)] hover:underline"
            >
              {beat.title}
            </Link>
            {beat.isFeatured && (
              <span className="hidden rounded-md border border-teal-400/35 bg-teal-400/12 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--hw-ok)] @[580px]/track-row:inline-block">
                Top
              </span>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--hw-ink-muted)]">
            <span>{beat.genre}</span>
            {beat.tags?.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="hidden rounded border border-[var(--hw-bezel)] bg-[var(--hw-well)] px-1.5 py-px font-mono text-[10px] text-[var(--hw-ink-muted)] @[580px]/track-row:inline-block"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Inline interactive waveform in recessed OLED well */}
      <div className="hidden @[700px]/track-row:col-span-4 @[700px]/track-row:block">
        <div className="hw-well rounded-lg border border-[var(--hw-bezel)] px-2.5 py-1">
          <WaveformVisualizer
            seed={beat.id + beat.title}
            barCount={36}
            progressPercent={progressPercent}
            isPlaying={isTrackPlaying}
            bpm={beat.bpm}
            interactive
            heightClass="h-7"
            onSeekPercent={handleSeek}
            ariaLabel={`Progreso de ${beat.title}`}
          />
        </div>
      </div>

      {/* OLED BPM & Key telemetry */}
      <div className="hidden @[920px]/track-row:col-span-2 @[920px]/track-row:flex @[920px]/track-row:justify-end">
        <div className="hw-screen inline-flex flex-col items-end rounded-lg px-2.5 py-1 font-mono text-[11px] leading-tight">
          <span className="font-bold text-[var(--hw-screen-ink)]">
            {beat.bpm} BPM
          </span>
          <span className="text-[10px] text-[var(--hw-ink-muted)]">
            {beat.musicalKey}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center justify-end gap-1.5 @[580px]/track-row:gap-2 @[700px]/track-row:col-span-4 @[920px]/track-row:col-span-2">
        <button
          type="button"
          onClick={() => setIsShareOpen(true)}
          aria-label={`Compartir ${beat.title}`}
          title="Compartir beat"
          className="hw-mpc-pad hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)] @[480px]/track-row:flex"
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleFavorite}
          aria-label={
            isFavorite
              ? `Quitar ${beat.title} de favoritos`
              : `Guardar ${beat.title} en favoritos`
          }
          className={`hw-mpc-pad flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform ${
            isFavorite ? 'is-active text-[var(--hw-accent-2)]' : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
          } ${heartPopped ? 'scale-110' : ''}`}
        >
          <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => {
            pushGtmEvent('license_modal_open', {
              beat_id: beat.id,
              beat_title: beat.title,
              price_standard: beat.priceStandard,
            });
            onSelectLicense(beat);
          }}
          className="hw-key-accent inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-extrabold @[580px]/track-row:px-3"
        >
          <ShoppingBag className="hidden h-3.5 w-3.5 @[580px]/track-row:block" />
          <span className="font-mono">
            {currencySymbol}
            {beat.priceStandard}
          </span>
        </button>
      </div>
    </article>

    <ShareBeatModal
      beat={isShareOpen ? beat : null}
      brandName={settings.brandName}
      currencySymbol={currencySymbol}
      onClose={() => setIsShareOpen(false)}
    />
    </div>
  );
}
