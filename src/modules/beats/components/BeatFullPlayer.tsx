'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Share2,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Beat } from '../domain/beat.entity';
import { usePlayer } from '../../player/context/PlayerContext';
import { useCustomerProfile } from '../../customers/context/CustomerProfileContext';
import { pushGtmEvent } from '../../../components/GoogleTagManager';
import {
  HwKnob,
  HwLed,
  HwPeakBar,
  HwRack,
  HwScreen,
  HwScrew,
  HwVuMeter,
} from '../../../components/hardware';

interface BeatFullPlayerProps {
  beat: Beat;
  playlist: Beat[];
  currencySymbol: string;
  onShareClick: () => void;
  onSelectLicenseClick: () => void;
}

function buildWaveformBars(seedSource: string, bpm: number, count: number): number[] {
  let seed = bpm * 37;
  for (let i = 0; i < seedSource.length; i += 1) {
    seed = (seed * 31 + seedSource.charCodeAt(i)) % 9973;
  }
  return Array.from({ length: count }, (_, idx) => {
    const wave = Math.sin((idx / count) * Math.PI) * 26;
    const raw = ((seed + idx * 593 + (idx % 4) * 197) % 58) + 20 + wave;
    return Math.min(98, Math.max(18, Math.round(raw)));
  });
}

function formatTime(seconds: number): string {
  if (Number.isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function BeatFullPlayer({
  beat,
  playlist,
  currencySymbol,
  onShareClick,
  onSelectLicenseClick,
}: BeatFullPlayerProps) {
  const {
    currentBeat,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    playBeat,
    togglePlay,
    seekTo,
    setVolume,
    toggleMute,
    playNext,
    playPrevious,
  } = usePlayer();
  const { isFavoriteBeat, toggleFavoriteBeat } = useCustomerProfile();

  const [meterTick, setMeterTick] = useState(0);

  const isThisBeatActive = currentBeat?.id === beat.id;
  const isThisBeatPlaying = isThisBeatActive && isPlaying;
  const isThisBeatBuffering = isThisBeatActive && isBuffering;
  const isFavorite = isFavoriteBeat(beat.id);

  const displayedTime = isThisBeatActive ? currentTime : 0;
  const displayedDuration = isThisBeatActive ? duration : 0;
  const progressRatio =
    displayedDuration > 0 ? Math.min(1, displayedTime / displayedDuration) : 0;
  const progressPercent = progressRatio * 100;

  const waveformBars = useMemo(
    () => buildWaveformBars(`${beat.id}-${beat.title}`, beat.bpm, 32),
    [beat.id, beat.title, beat.bpm]
  );

  // Deterministic meter animation while this beat is actively playing
  useEffect(() => {
    if (!isThisBeatPlaying) return;

    const timer = window.setInterval(() => {
      setMeterTick((prev) => (prev + 1) % 64);
    }, 180);

    return () => window.clearInterval(timer);
  }, [isThisBeatPlaying]);

  const leftPeak = isThisBeatPlaying
    ? 6 + Math.round((Math.sin(meterTick * 0.75) * 0.5 + 0.5) * 5)
    : 0;
  const rightPeak = isThisBeatPlaying
    ? 5 + Math.round((Math.cos(meterTick * 0.62) * 0.5 + 0.5) * 6)
    : 0;
  const vuLevel = isThisBeatPlaying
    ? 0.42 + (Math.sin(meterTick * 0.5) * 0.5 + 0.5) * 0.44
    : 0.08;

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
        surface: 'beat_detail_full_player',
      });
    }
  };

  const handleSeekOffset = (deltaSeconds: number) => {
    if (!isThisBeatActive) {
      playBeat(beat, playlist);
      return;
    }
    const maxSec = displayedDuration > 0 ? displayedDuration : displayedTime + 30;
    const nextSec = Math.max(0, Math.min(maxSec, displayedTime + deltaSeconds));
    seekTo(nextSec);
  };

  const handleWaveformClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickRatio = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width)
    );

    if (!isThisBeatActive) {
      playBeat(beat, playlist);
      return;
    }

    if (displayedDuration > 0) {
      seekTo(clickRatio * displayedDuration);
    }
  };

  const handleSliderSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextPercent = parseFloat(event.target.value);
    if (!isThisBeatActive) {
      playBeat(beat, playlist);
      return;
    }
    if (displayedDuration > 0) {
      seekTo((nextPercent / 100) * displayedDuration);
    }
  };

  return (
    <HwRack trim className="relative overflow-hidden p-4 sm:p-6 lg:p-8">
      <HwScrew
        angle={22}
        className="absolute left-3.5 top-3.5 hidden sm:inline-block"
      />
      <HwScrew
        angle={112}
        className="absolute right-3.5 top-3.5 hidden sm:inline-block"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start">
        {/* Cover Art & Vinyl Deck */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className={`hw-beat-card relative pr-4 sm:pr-6 ${
              isThisBeatPlaying ? 'is-playing' : ''
            }`}
          >
            <div className="hw-vinyl-peek !h-28 !w-28 sm:!h-36 sm:!w-36 !top-6 !right-0" aria-hidden="true" />
            <div className="relative z-10 aspect-[4/3] sm:aspect-square w-full overflow-hidden rounded-2xl border border-white/15 bg-[#080c14] shadow-[0_14px_32px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.2)]">
              {beat.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={beat.coverUrl}
                  alt={`Portada de ${beat.title}`}
                  className={`h-full w-full object-cover transition-transform duration-700 ${
                    isThisBeatPlaying ? 'scale-105' : ''
                  }`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#0d2236_0%,#1b2c48_55%,#3b1c36_100%)] text-cyan-300/60">
                  <Music className="h-16 w-16" />
                </div>
              )}

              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060a12]/80 via-transparent to-[#060a12]/30"
                aria-hidden="true"
              />

              {/* Top badges */}
              <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                {beat.isFeatured ? (
                  <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-300/50 bg-[#041820]/85 px-2.5 py-1 text-[11px] font-extrabold text-cyan-300 backdrop-blur-sm">
                    <Sparkles className="h-3 w-3" />
                    Destacado
                  </span>
                ) : (
                  <span />
                )}
                <span className="rounded-lg border border-white/15 bg-[#05080f]/80 px-2.5 py-1 text-[11px] font-bold text-[var(--hw-ink)] backdrop-blur-sm">
                  {beat.genre}
                </span>
              </div>

              {/* Center Physical Play Button Overlay */}
              <button
                type="button"
                onClick={handlePlayToggle}
                aria-label={
                  isThisBeatPlaying
                    ? `Pausar ${beat.title}`
                    : `Reproducir ${beat.title}`
                }
                className="absolute inset-0 flex items-center justify-center bg-[#060a12]/25 transition hover:bg-[#060a12]/35 cursor-pointer"
              >
                <span
                  className={`${
                    isThisBeatPlaying ? 'hw-key-coral' : 'hw-key-accent'
                  } flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl`}
                >
                  {isThisBeatBuffering ? (
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#041820] border-t-transparent" />
                  ) : isThisBeatPlaying ? (
                    <Pause className="h-7 w-7 fill-current" />
                  ) : (
                    <Play className="ml-1 h-7 w-7 fill-current" />
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Analog Hardware VU & Peak Meters (Tablet / Desktop) */}
          <div className="hidden sm:grid grid-cols-12 gap-3 items-stretch">
            <HwScreen className="col-span-7 flex flex-col justify-center gap-2 rounded-xl px-3.5 py-3">
              <div className="flex items-center justify-between text-[10px] font-bold tracking-widest opacity-80">
                <span>STEREO OUTPUT</span>
                <span>{isThisBeatPlaying ? 'LIVE' : 'STANDBY'}</span>
              </div>
              <HwPeakBar label="L" level={leftPeak} peak={leftPeak > 0 ? Math.min(11, leftPeak + 1) : -1} />
              <HwPeakBar label="R" level={rightPeak} peak={rightPeak > 0 ? Math.min(11, rightPeak + 1) : -1} />
            </HwScreen>
            <HwVuMeter level={vuLevel} label="VU" className="col-span-5 h-24" />
          </div>
        </div>

        {/* Metadata & Full Studio Controls */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          {/* Status Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="hw-well inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--hw-ink-muted)]">
              <HwLed
                state={
                  isThisBeatPlaying
                    ? 'rec'
                    : isThisBeatBuffering
                      ? 'on'
                      : isThisBeatActive
                        ? 'ok'
                        : 'off'
                }
                size="sm"
                pulse={isThisBeatPlaying || isThisBeatBuffering}
              />
              <span>
                {isThisBeatBuffering
                  ? 'Cargando audio'
                  : isThisBeatPlaying
                    ? 'Reproduciendo'
                    : isThisBeatActive
                      ? 'En pausa'
                      : 'Listo para escuchar'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavoriteBeat(beat.id)}
                aria-label={
                  isFavorite
                    ? `Quitar ${beat.title} de favoritos`
                    : `Guardar ${beat.title} en favoritos`
                }
                className={`hw-key flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                  isFavorite
                    ? 'is-down border-rose-400/70 text-rose-300'
                    : 'text-[var(--hw-ink-muted)] hover:text-rose-300'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
                />
                <span>{isFavorite ? 'Guardado' : 'Favorito'}</span>
              </button>

              <button
                type="button"
                onClick={onShareClick}
                aria-label={`Compartir ${beat.title}`}
                className="hw-key flex min-h-[44px] items-center gap-1.5 rounded-xl border-cyan-400/40 px-3.5 py-2 text-xs font-bold text-[var(--hw-accent)]"
              >
                <Share2 className="h-4 w-4" />
                <span>Compartir</span>
              </button>
            </div>
          </div>

          {/* Title & Producer */}
          <div className="space-y-1">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--hw-accent)]">
              Prod. {beat.producer}
            </p>
            <h1 className="text-2xl font-black tracking-tight text-[var(--hw-ink)] sm:text-4xl">
              {beat.title}
            </h1>
          </div>

          {/* 3-Cell Technical Hardware Spec Grid */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="hw-well rounded-xl px-3 py-2.5 text-center sm:text-left">
              <span className="hw-label-silk block" style={{ fontSize: '9px' }}>
                BPM
              </span>
              <span className="mt-0.5 block font-mono text-lg font-black text-[var(--hw-ink)] sm:text-xl">
                {beat.bpm}
              </span>
            </div>
            <div className="hw-well rounded-xl px-3 py-2.5 text-center sm:text-left">
              <span className="hw-label-silk block" style={{ fontSize: '9px' }}>
                Tonalidad
              </span>
              <span className="mt-0.5 block truncate font-mono text-base font-black text-[var(--hw-accent)] sm:text-xl">
                {beat.musicalKey}
              </span>
            </div>
            <div className="hw-well rounded-xl px-3 py-2.5 text-center sm:text-left">
              <span className="hw-label-silk block" style={{ fontSize: '9px' }}>
                Género
              </span>
              <span className="mt-0.5 block truncate font-mono text-base font-black text-[var(--hw-ink)] sm:text-xl">
                {beat.genre}
              </span>
            </div>
          </div>

          {/* Full Tags Strip */}
          {beat.tags && beat.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5" aria-label="Etiquetas del beat">
              {beat.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[var(--hw-bezel)] bg-[var(--hw-well)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--hw-ink-muted)]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Interactive 32-Bar Waveform & Scrubber */}
          <div className="hw-well space-y-3 rounded-2xl p-3.5 sm:p-4">
            <div
              onClick={handleWaveformClick}
              role="presentation"
              className="flex h-16 sm:h-20 w-full cursor-pointer items-end gap-[3px] sm:gap-1"
            >
              {waveformBars.map((heightPct, idx) => {
                const barRatio = (idx + 0.5) / waveformBars.length;
                const isElapsed = isThisBeatActive && barRatio <= progressRatio;
                return (
                  <span
                    key={idx}
                    className={`flex-1 rounded-sm transition-colors duration-150 ${
                      isElapsed
                        ? 'bg-[var(--hw-accent)] shadow-[0_0_8px_rgba(34,211,238,0.55)]'
                        : isThisBeatPlaying
                          ? 'bg-[var(--hw-ink-muted)]/55'
                          : 'bg-[var(--hw-ink-muted)]/35'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                );
              })}
            </div>

            <div className="space-y-1.5">
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={progressPercent}
                onChange={handleSliderSeek}
                aria-label="Posición de reproducción del beat"
                className="hw-slider w-full"
              />

              <HwScreen className="flex items-center justify-between rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums">
                <span>{formatTime(displayedTime)}</span>
                <span className="text-[10px] tracking-widest opacity-70">
                  {beat.bpm} BPM · {beat.musicalKey}
                </span>
                <span>{formatTime(displayedDuration)}</span>
              </HwScreen>
            </div>
          </div>

          {/* Thumb-Friendly Mobile-First Transport Controls */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-2 sm:justify-start">
              <button
                type="button"
                onClick={() => handleSeekOffset(-10)}
                aria-label="Retroceder 10 segundos"
                className="hw-key flex h-11 min-w-[44px] items-center justify-center rounded-xl px-2.5 text-xs font-mono font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-0.5" />
                <span>10s</span>
              </button>

              <button
                type="button"
                onClick={playPrevious}
                aria-label="Beat anterior"
                className="hw-key flex h-11 w-11 items-center justify-center rounded-xl text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handlePlayToggle}
                aria-label={isThisBeatPlaying ? 'Pausar beat' : 'Reproducir beat'}
                className={`${
                  isThisBeatPlaying ? 'hw-key-coral' : 'hw-key-accent'
                } flex h-14 flex-1 sm:flex-none sm:px-8 items-center justify-center gap-2 rounded-2xl text-xs font-extrabold uppercase tracking-wider`}
              >
                {isThisBeatBuffering ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#041820] border-t-transparent" />
                ) : isThisBeatPlaying ? (
                  <>
                    <Pause className="h-5 w-5 fill-current" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5 fill-current" />
                    <span>Reproducir</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={playNext}
                aria-label="Siguiente beat"
                className="hw-key flex h-11 w-11 items-center justify-center rounded-xl text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
              >
                <SkipForward className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => handleSeekOffset(10)}
                aria-label="Adelantar 10 segundos"
                className="hw-key flex h-11 min-w-[44px] items-center justify-center rounded-xl px-2.5 text-xs font-mono font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
              >
                <span>10s</span>
                <RotateCw className="h-3.5 w-3.5 ml-0.5" />
              </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-2.5 sm:justify-end">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                className={`hw-key flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  isMuted || volume === 0
                    ? 'is-down border-rose-500/60 text-rose-300'
                    : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                }`}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>

              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                aria-label="Volumen del reproductor"
                className="hw-slider flex-1 sm:w-28 lg:hidden"
              />

              <div className="hidden lg:block -my-2">
                <HwKnob
                  value={isMuted ? 0 : Math.round(volume)}
                  size={56}
                  onChange={(val) => setVolume(val)}
                />
              </div>
            </div>
          </div>

          {/* Primary Conversion Strip */}
          <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
            <button
              type="button"
              onClick={onSelectLicenseClick}
              className="hw-key-accent flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold uppercase tracking-wider"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>
                Elegir Licencia · Desde {currencySymbol}
                {beat.priceStandard}
              </span>
            </button>

            <button
              type="button"
              onClick={onShareClick}
              className="hw-key flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[var(--hw-ink)]"
            >
              <Share2 className="h-4 w-4 text-[var(--hw-accent)]" />
              <span>Compartir este Beat</span>
            </button>
          </div>
        </div>
      </div>
    </HwRack>
  );
}
