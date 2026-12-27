'use client';

import React from 'react';
import { usePlayer } from '../context/PlayerContext';
import { useStoreSettings } from '../../settings/context/StoreSettingsContext';
import { generateWhatsAppLink } from '../../beats/domain/beat.entity';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  MessageCircle,
  Music,
  Repeat,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { HwKnob, HwLed, HwScreen } from '../../../components/hardware';
import {
  getMinimizedPlayerPositionClass,
  getPlayerBarPositionClass,
  type PlayerContextMode,
} from '../domain/player-visibility.helpers';

interface GlobalBottomPlayerProps {
  whatsAppPhone?: string;
  contextMode?: Exclude<PlayerContextMode, 'editor'>;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export function GlobalBottomPlayer({
  whatsAppPhone,
  contextMode = 'storefront',
}: GlobalBottomPlayerProps) {
  const { settings } = useStoreSettings();
  const effectivePhone = whatsAppPhone || settings.whatsAppPhone;

  const {
    currentBeat,
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    volume,
    isMuted,
    isLooping,
    isPlayerMinimized,
    togglePlay,
    toggleLoop,
    seekTo,
    setVolume,
    toggleMute,
    playNext,
    playPrevious,
    setPlayerMinimized,
    closePlayer,
    openLicenseModal,
  } = usePlayer();

  if (!currentBeat) return null;

  if (isPlayerMinimized) {
    return (
      <div className={getMinimizedPlayerPositionClass(contextMode)}>
        <aside
          aria-label="Reproductor minimizado"
          className="flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-[var(--hw-bezel-strong)] bg-[linear-gradient(180deg,rgba(26,34,48,0.95)_0%,rgba(12,17,26,0.97)_100%)] p-1.5 pr-2 text-[var(--hw-ink)] shadow-[0_12px_32px_rgba(0,0,0,0.72),0_0_20px_-6px_var(--hw-glow-soft)] backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar beat' : 'Reproducir beat'}
            className="hw-key-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          >
            {isBuffering ? (
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#041820] border-t-transparent" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setPlayerMinimized(false)}
            className="flex min-w-0 items-center gap-2 text-left"
            title="Expandir reproductor"
          >
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-cyan-400/35 bg-[#071924]">
              {currentBeat.coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentBeat.coverUrl}
                  alt={currentBeat.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-cyan-300/60">
                  <Music className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
            <div className="min-w-0 max-w-[140px]">
              <p className="truncate text-xs font-extrabold leading-tight">
                {currentBeat.title}
              </p>
              <p className="truncate font-mono text-[10px] text-[var(--hw-ink-muted)]">
                {currentBeat.bpm} BPM
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPlayerMinimized(false)}
            aria-label="Mostrar reproductor"
            title="Mostrar reproductor"
            className="hw-key flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
          >
            <ChevronUp className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={closePlayer}
            aria-label="Cerrar reproductor"
            title="Cerrar reproductor"
            className="hw-key flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--hw-ink-muted)] hover:text-rose-400"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </aside>
      </div>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const whatsAppLink = generateWhatsAppLink(
    effectivePhone,
    currentBeat,
    'Standard',
    {
      price: currentBeat.priceStandard,
      currencySymbol: settings.currencySymbol,
      brandName: settings.brandName,
    }
  );

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPercent = parseFloat(e.target.value);
    const targetSeconds = (newPercent / 100) * duration;
    seekTo(targetSeconds);
  };

  return (
    <aside
      aria-label="Reproductor de audio global"
      className={`${getPlayerBarPositionClass(contextMode)} border-t border-[var(--hw-bezel-strong)] bg-[linear-gradient(180deg,rgba(26,34,48,0.97)_0%,rgba(12,17,26,0.98)_100%)] text-[var(--hw-ink)] shadow-[0_-14px_36px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(186,230,253,0.18)] backdrop-blur-xl`}
    >
      {/* Top Synth Accent Trim */}
      <div className="hw-trim h-1 w-full" aria-hidden="true" />

      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-5 sm:px-6 lg:px-8">
        {/* Track Info inside OLED Screen */}
        <HwScreen className="flex items-center gap-3 px-3 py-2 md:w-72 shrink-0">
          <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg border border-cyan-400/30 bg-[#071924] shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
            {currentBeat.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentBeat.coverUrl}
                alt={currentBeat.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-cyan-300/60">
                <Music className="h-4 w-4" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase opacity-80">
              <HwLed
                state={isPlaying ? 'rec' : isBuffering ? 'on' : 'ok'}
                size="sm"
                pulse={isPlaying || isBuffering}
              />
              <span>
                {isBuffering
                  ? 'BUFFERING'
                  : isPlaying
                    ? 'PLAYING'
                    : 'PAUSED'}
              </span>
              <span className="ml-auto font-mono">
                {currentBeat.bpm} BPM
              </span>
            </div>
            <h4 className="truncate text-xs sm:text-sm font-black tracking-tight">
              {currentBeat.title}
            </h4>
            <div className="flex items-center gap-1.5 text-[11px] opacity-75 truncate">
              <span className="truncate">{currentBeat.producer}</span>
              <span>·</span>
              <span className="font-mono">{currentBeat.musicalKey}</span>
            </div>
          </div>
        </HwScreen>

        {/* Mechanical Transport Controls & Hardware Scrubber */}
        <div className="flex flex-1 flex-col items-center gap-2 min-w-0 md:max-w-xl">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={playPrevious}
              aria-label="Pista anterior"
              className="hw-key flex h-9 w-9 items-center justify-center rounded-xl text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pausar beat' : 'Reproducir beat'}
              className="hw-key-accent flex h-11 w-14 items-center justify-center rounded-xl"
            >
              {isBuffering ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#041820] border-t-transparent" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={playNext}
              aria-label="Siguiente pista"
              className="hw-key flex h-9 w-9 items-center justify-center rounded-xl text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleLoop}
              aria-label={isLooping ? 'Desactivar repetición' : 'Repetir instrumental'}
              aria-pressed={isLooping}
              title={isLooping ? 'Repetición activa' : 'Repetir'}
              className={`hw-key flex h-9 w-9 items-center justify-center gap-1 rounded-xl ${
                isLooping
                  ? 'is-down border-[rgba(34,211,238,0.72)] text-[var(--hw-accent)] shadow-[0_0_12px_var(--hw-glow-soft)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex w-full items-center gap-2.5 text-[11px] font-mono text-[var(--hw-ink-muted)]">
            <span className="w-9 text-right tabular-nums">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={progressPercent || 0}
              onChange={handleSeek}
              aria-label="Barra de progreso de audio"
              className="hw-slider flex-1"
            />
            <span className="w-9 text-left tabular-nums">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Rotary Gain Knob & WhatsApp Buy Keycap */}
        <div className="flex items-center justify-between gap-3 md:justify-end md:border-l md:border-[var(--hw-bezel)] md:pl-4 shrink-0">
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Desactivar silencio' : 'Silenciar'}
              className={`hw-key flex h-9 w-9 items-center justify-center rounded-xl ${
                isMuted || volume === 0
                  ? 'is-down border-rose-500/60 text-rose-400'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <div className="hidden lg:block -my-2">
              <HwKnob
                value={isMuted ? 0 : Math.round(volume)}
                size={54}
                onChange={(val) => setVolume(val)}
              />
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              aria-label="Control de volumen"
              className="hw-slider w-20 lg:hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => openLicenseModal(currentBeat)}
            aria-label={`Licenciar ${currentBeat.title}`}
            className="hw-key-accent flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold whitespace-nowrap"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>
              Licenciar ({settings.currencySymbol}
              {currentBeat.priceStandard})
            </span>
          </button>

          <a
            href={whatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir WhatsApp directo"
            title="Consulta directa por WhatsApp"
            className="hw-key-coral flex h-9 w-9 items-center justify-center rounded-xl shrink-0"
          >
            <MessageCircle className="h-4 w-4" />
          </a>

          <div className="flex items-center gap-1.5 border-l border-[var(--hw-bezel)] pl-2 shrink-0">
            <button
              type="button"
              onClick={() => setPlayerMinimized(true)}
              aria-label="Ocultar reproductor"
              title="Ocultar reproductor"
              className="hw-key flex h-8 w-8 items-center justify-center rounded-lg text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={closePlayer}
              aria-label="Cerrar reproductor"
              title="Cerrar reproductor"
              className="hw-key flex h-8 w-8 items-center justify-center rounded-lg text-[var(--hw-ink-muted)] hover:text-rose-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
