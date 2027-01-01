'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Music,
  Pause,
  Play,
  Repeat,
  Share2,
  ShoppingBag,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { Beat } from '../../beats/domain/beat.entity';
import { getBeatPath } from '../../beats/domain/beat-detail.domain';
import { HwKnob, HwLed, HwScreen, HwScrew } from '../../../components/hardware';
import {
  type PlayerAppearanceConfig,
  getSafeExternalHref,
  getSafeMediaUrl,
  hexToRgba,
  resolveEffectivePlayerConfig,
  resolvePlayerEasingCss,
} from '../domain/player-appearance.entity';
import type { PlayerContextMode } from '../domain/player-visibility.helpers';
import { useCoverPalette } from '../infrastructure/cover-palette.service';

export type PlayerMotionPhase = 'idle' | 'enter' | 'exit';

export interface GlobalBottomPlayerViewProps {
  beat: Beat;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isLooping: boolean;
  isMinimized: boolean;
  config: PlayerAppearanceConfig;
  currencySymbol: string;
  whatsAppLink: string;
  contextMode: PlayerContextMode;
  motionPhase?: PlayerMotionPhase;
  replayNonce?: number;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleLoop: () => void;
  onPlayNext: () => void;
  onPlayPrevious: () => void;
  onOpenLicense: () => void;
  onShare?: () => void;
  onMinimize: () => void;
  onExpand: () => void;
  onClose: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  // Guard against YouTube 24/7 live streams returning huge elapsed durations (e.g. > 24h)
  if (seconds > 86400) return 'LIVE';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function getMaxWidthClass(config: PlayerAppearanceConfig): string {
  if (config.shape === 'full-width') return 'w-full';
  if (config.layout === 'compact-card' || config.maxWidth === 'compact') {
    return 'w-full max-w-[380px]';
  }
  switch (config.maxWidth) {
    case 'full':
      return 'w-full';
    case '7xl':
      return 'w-full max-w-7xl';
    case '6xl':
      return 'w-full max-w-6xl';
    case '5xl':
      return 'w-full max-w-5xl';
    case '4xl':
      return 'w-full max-w-4xl';
    default:
      return 'w-full max-w-7xl';
  }
}

function getAlignmentClass(alignment: PlayerAppearanceConfig['dockAlignment']): string {
  if (alignment === 'left') return 'justify-start';
  if (alignment === 'right') return 'justify-end';
  return 'justify-center';
}

function getShapeRadiusClass(shape: PlayerAppearanceConfig['shape']): string {
  switch (shape) {
    case 'capsule':
      return 'rounded-2xl @[1024px]/player-shell:rounded-full';
    case 'rounded':
      return 'rounded-2xl';
    case 'square':
      return 'rounded-none';
    case 'full-width':
    default:
      return 'rounded-none';
  }
}

function getButtonRadiusClass(
  buttonStyle: PlayerAppearanceConfig['buttonStyle'],
  isPrimary = false
): string {
  switch (buttonStyle) {
    case 'pills':
      return 'rounded-full';
    case 'square':
      return 'rounded-none';
    case 'minimal':
      return 'rounded-lg';
    case 'neon-outline':
      return isPrimary ? 'rounded-xl' : 'rounded-lg';
    case 'keycaps':
    default:
      return 'rounded-xl';
  }
}

function getSecondaryButtonClasses(
  buttonStyle: PlayerAppearanceConfig['buttonStyle'],
  active = false
): string {
  const radius = getButtonRadiusClass(buttonStyle);
  switch (buttonStyle) {
    case 'pills':
      return `${radius} border transition-colors ${
        active
          ? 'border-[var(--player-accent)] bg-[var(--player-accent-soft)] text-[var(--player-accent)]'
          : 'border-white/15 bg-white/8 text-slate-200 hover:bg-white/16 hover:text-white'
      }`;
    case 'square':
      return `${radius} border transition-colors ${
        active
          ? 'border-[var(--player-accent)] bg-[var(--player-accent-soft)] text-[var(--player-accent)]'
          : 'border-white/20 bg-white/5 text-slate-200 hover:border-white/40 hover:bg-white/12'
      }`;
    case 'minimal':
      return `${radius} transition-colors ${
        active
          ? 'bg-[var(--player-accent-soft)] text-[var(--player-accent)]'
          : 'text-slate-300 hover:bg-white/10 hover:text-white'
      }`;
    case 'neon-outline':
      return `${radius} border transition-all ${
        active
          ? 'border-[var(--player-accent)] bg-[var(--player-accent-soft)] text-[var(--player-accent)] shadow-[0_0_14px_var(--player-accent-glow)]'
          : 'border-[var(--player-accent-border)] bg-black/30 text-[var(--player-accent)] hover:shadow-[0_0_12px_var(--player-accent-glow)]'
      }`;
    case 'keycaps':
    default:
      return `hw-key ${radius} ${
        active
          ? 'is-down border-[var(--player-accent)] text-[var(--player-accent)] shadow-[0_0_12px_var(--player-accent-glow)]'
          : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
      }`;
  }
}

function getPrimaryButtonClasses(
  buttonStyle: PlayerAppearanceConfig['buttonStyle']
): string {
  const radius = getButtonRadiusClass(buttonStyle, true);
  switch (buttonStyle) {
    case 'pills':
      return `${radius} border border-white/25 text-[#04121a] shadow-[0_6px_18px_var(--player-accent-glow)] transition-transform hover:scale-105 active:scale-95`;
    case 'square':
      return `${radius} border border-white/25 text-[#04121a] transition-opacity hover:opacity-90`;
    case 'minimal':
      return `${radius} bg-white text-slate-950 transition-transform hover:scale-105 active:scale-95`;
    case 'neon-outline':
      return `${radius} border-2 border-[var(--player-accent)] bg-[var(--player-accent-soft)] text-[var(--player-accent)] shadow-[0_0_18px_var(--player-accent-glow)] transition-all hover:brightness-110`;
    case 'keycaps':
    default:
      return `hw-key-accent ${radius}`;
  }
}

function getCoverShapeClass(coverShape: PlayerAppearanceConfig['coverShape']): string {
  if (coverShape === 'square') return 'rounded-none';
  if (coverShape === 'circle' || coverShape === 'vinyl') return 'rounded-full';
  return 'rounded-lg';
}

const EQ_BAR_HEIGHTS = [14, 22, 11, 20, 16];

export function GlobalBottomPlayerView({
  beat,
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  volume,
  isMuted,
  isLooping,
  isMinimized,
  config: rawConfig,
  currencySymbol,
  whatsAppLink,
  contextMode,
  motionPhase = 'idle',
  replayNonce = 0,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleLoop,
  onPlayNext,
  onPlayPrevious,
  onOpenLicense,
  onShare,
  onMinimize,
  onExpand,
  onClose,
}: GlobalBottomPlayerViewProps) {
  const config = resolveEffectivePlayerConfig(rawConfig, contextMode);
  const safeCoverUrl = getSafeMediaUrl(beat.coverUrl);
  const safeWhatsAppLink = getSafeExternalHref(whatsAppLink);
  const [failedCoverUrl, setFailedCoverUrl] = React.useState<string | null>(null);
  const activeCoverUrl =
    safeCoverUrl && failedCoverUrl !== safeCoverUrl ? safeCoverUrl : null;

  const needsDynamicPalette =
    config.surfaceStyle === 'dynamic-cover' || config.useDynamicAccent;
  const coverPalette = useCoverPalette(
    safeCoverUrl ?? undefined,
    `${beat.id}-${beat.title}`,
    needsDynamicPalette
  );

  const effectiveAccent = config.useDynamicAccent
    ? coverPalette.primary
    : config.accentColor;
  const effectiveAccentGlow = hexToRgba(effectiveAccent, 0.48);
  const effectiveAccentSoft = hexToRgba(effectiveAccent, 0.16);
  const effectiveAccentBorder = hexToRgba(effectiveAccent, 0.46);

  const progressPercent =
    duration > 0 ? Math.max(0, Math.min(100, (currentTime / duration) * 100)) : 0;
  const progressValueText = `${formatTime(currentTime)} de ${formatTime(duration)}`;

  const handleCoverError = () => {
    if (safeCoverUrl) {
      setFailedCoverUrl(safeCoverUrl);
    }
  };

  const handleSeekInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pct = parseFloat(e.target.value);
    if (duration > 0 && Number.isFinite(pct)) {
      onSeek((pct / 100) * duration);
    }
  };

  const alpha = config.bgOpacity / 100;
  const dynamicAlpha = config.dynamicIntensity / 100;
  const easingCss = resolvePlayerEasingCss(config.animationEasing);

  const motionClass =
    motionPhase === 'enter' && config.enterAnimation !== 'none'
      ? `pb-enter-${config.enterAnimation}`
      : motionPhase === 'exit' && config.exitAnimation !== 'none'
        ? `pb-exit-${config.exitAnimation}`
        : '';

  const cssVars = {
    '--player-accent': effectiveAccent,
    '--player-accent-glow': effectiveAccentGlow,
    '--player-accent-soft': effectiveAccentSoft,
    '--player-accent-border': effectiveAccentBorder,
    '--pb-duration': `${config.animationDurationMs}ms`,
    '--pb-delay': '0ms',
    '--pb-ease': easingCss,
  } as React.CSSProperties;

  const isFloating = config.shape !== 'full-width';
  const shapeRadius = getShapeRadiusClass(config.shape);
  const borderColor = config.showGlowBorder
    ? effectiveAccentBorder
    : config.surfaceStyle === 'cyber-neon'
      ? hexToRgba(effectiveAccent, 0.55)
      : 'rgba(148, 184, 224, 0.24)';

  const surfaceStyle: React.CSSProperties = {
    borderColor,
    backdropFilter:
      config.surfaceStyle === 'frosted' ||
      config.surfaceStyle === 'dynamic-cover' ||
      config.surfaceStyle === 'hardware' ||
      config.surfaceStyle === 'cyber-neon' ||
      config.surfaceStyle === 'minimal-transparent'
        ? `blur(${config.blurPx}px) saturate(${
            config.surfaceStyle === 'frosted' ||
            config.surfaceStyle === 'dynamic-cover'
              ? 185
              : 140
          }%)`
        : undefined,
    WebkitBackdropFilter:
      config.surfaceStyle === 'frosted' ||
      config.surfaceStyle === 'dynamic-cover' ||
      config.surfaceStyle === 'hardware' ||
      config.surfaceStyle === 'cyber-neon' ||
      config.surfaceStyle === 'minimal-transparent'
        ? `blur(${config.blurPx}px) saturate(${
            config.surfaceStyle === 'frosted' ||
            config.surfaceStyle === 'dynamic-cover'
              ? 185
              : 140
          }%)`
        : undefined,
    boxShadow: config.showGlowBorder
      ? `0 18px 46px rgba(0,0,0,0.68), 0 0 28px -6px ${effectiveAccentGlow}, inset 0 1px 0 rgba(255,255,255,0.16)`
      : isFloating
        ? '0 18px 46px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,255,255,0.14)'
        : '0 -14px 36px rgba(0,0,0,0.68), inset 0 1px 0 rgba(186,230,253,0.16)',
    ...(config.surfaceStyle === 'hardware'
      ? {
          backgroundImage: `linear-gradient(180deg, rgba(26,34,48,${alpha.toFixed(2)}) 0%, rgba(12,17,26,${Math.min(1, alpha + 0.02).toFixed(2)}) 100%)`,
        }
      : config.surfaceStyle === 'frosted'
        ? {
            backgroundColor: `rgba(15, 23, 42, ${Math.min(0.88, alpha).toFixed(2)})`,
          }
        : config.surfaceStyle === 'dynamic-cover'
          ? {
              backgroundColor: hexToRgba(
                coverPalette.tintBg,
                Math.max(0.55, alpha * 0.85)
              ),
            }
          : config.surfaceStyle === 'solid-dark'
            ? {
                backgroundColor: hexToRgba(config.customBgColor, alpha),
              }
            : config.surfaceStyle === 'cyber-neon'
              ? {
                  backgroundImage: `linear-gradient(180deg, rgba(7,25,36,${alpha.toFixed(2)}) 0%, rgba(8,12,20,${alpha.toFixed(2)}) 100%)`,
                }
              : {
                  backgroundColor: `rgba(8, 12, 20, ${Math.min(0.55, alpha).toFixed(2)})`,
                }),
    ...cssVars,
  };

  const primaryInlineStyle: React.CSSProperties =
    config.buttonStyle === 'pills' || config.buttonStyle === 'square'
      ? { backgroundColor: effectiveAccent }
      : {};

  // Outer anchor wrapper keeps `fixed` isolated from `.hw-key` / `.hw-rack` rules
  const outerPositionClass =
    contextMode === 'admin'
      ? 'fixed bottom-0 left-0 right-0 z-30 lg:left-64 pointer-events-none @container/player-shell'
      : contextMode === 'editor'
        ? 'relative z-20 w-full pointer-events-auto @container/player-shell'
        : 'fixed bottom-0 left-0 right-0 z-30 pointer-events-none @container/player-shell';

  const outerMinPositionClass =
    contextMode === 'editor'
      ? 'relative z-20 inline-flex max-w-full pointer-events-auto'
      : 'fixed bottom-0 right-0 z-30 pointer-events-auto';

  const fixedSafeAreaStyle: React.CSSProperties | undefined =
    contextMode === 'editor'
      ? isFloating
        ? { paddingBottom: `${config.bottomOffsetPx}px` }
        : undefined
      : {
          paddingBottom: isFloating
            ? `calc(${config.bottomOffsetPx}px + env(safe-area-inset-bottom, 0px))`
            : 'env(safe-area-inset-bottom, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)',
        };

  const minSafeAreaStyle: React.CSSProperties | undefined =
    contextMode === 'editor'
      ? undefined
      : {
          paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
          paddingRight: 'calc(0.75rem + env(safe-area-inset-right, 0px))',
          paddingLeft: 'calc(0.75rem + env(safe-area-inset-left, 0px))',
        };

  const tabSafeAreaStyle: React.CSSProperties | undefined =
    contextMode === 'editor'
      ? undefined
      : {
          paddingRight: 'calc(0.75rem + env(safe-area-inset-right, 0px))',
          paddingLeft: 'calc(0.75rem + env(safe-area-inset-left, 0px))',
        };

  const tabInnerSafeAreaStyle: React.CSSProperties | undefined =
    contextMode === 'editor'
      ? undefined
      : {
          paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))',
        };

  const focusRing =
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--player-accent)]';
  const secBtn = (active = false) =>
    `${getSecondaryButtonClasses(config.buttonStyle, active)} touch-manipulation ${focusRing}`;
  const priBtn = `${getPrimaryButtonClasses(config.buttonStyle)} touch-manipulation ${focusRing}`;

  const renderDynamicCoverBackdrop = (opacity: number, isExpanded = false) => {
    if (config.surfaceStyle !== 'dynamic-cover' || !activeCoverUrl) return null;
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeCoverUrl}
          alt=""
          aria-hidden="true"
          onError={handleCoverError}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
            isExpanded
              ? 'scale-[1.85] blur-[42px] saturate-[2.15] transition-opacity duration-500'
              : 'scale-150 blur-2xl saturate-200'
          }`}
          style={{ opacity }}
        />
        {isExpanded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(6,10,18,${(
                0.62 -
                dynamicAlpha * 0.12
              ).toFixed(2)}) 0%, rgba(6,10,18,${(
                0.82 -
                dynamicAlpha * 0.1
              ).toFixed(2)}) 100%)`,
            }}
          />
        )}
      </>
    );
  };

  // ============== MINIMIZED VIEW ==============
  if (isMinimized) {
    const minSurface: React.CSSProperties = {
      ...surfaceStyle,
      borderColor: config.showGlowBorder ? effectiveAccentBorder : borderColor,
      ...(config.surfaceStyle === 'frosted' ||
      config.surfaceStyle === 'minimal-transparent'
        ? {
            backgroundColor: `rgba(11, 17, 29, ${Math.max(0.86, alpha).toFixed(2)})`,
          }
        : {}),
    };

    if (config.minimizedStyle === 'orb') {
      return (
        <div
          key={`min-orb-${replayNonce}`}
          className={`${outerMinPositionClass} ${motionClass}`.trim()}
          style={{ ...cssVars, ...minSafeAreaStyle }}
        >
          <aside
            aria-label="Reproductor minimizado"
            style={minSurface}
            className="relative flex max-w-[min(100%,calc(100vw-1.5rem))] items-center gap-2 overflow-hidden rounded-full border p-1.5 text-[var(--hw-ink)]"
          >
            {renderDynamicCoverBackdrop(dynamicAlpha * 0.65)}
            <button
              type="button"
              onClick={onExpand}
              title={`Expandir ${beat.title}`}
              aria-label={`Expandir reproductor: ${beat.title}`}
              className={`touch-manipulation ${focusRing} relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/25`}
            >
              {activeCoverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeCoverUrl}
                  alt={beat.title}
                  onError={handleCoverError}
                  className={`h-full w-full object-cover ${
                    isPlaying ? 'pb-player-vinyl-spin' : ''
                  }`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#071924] text-cyan-300">
                  <Music className="h-5 w-5" />
                </div>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                <ChevronUp className="h-4 w-4 text-white drop-shadow" aria-hidden="true" />
              </span>
            </button>
            <div className="relative flex flex-col gap-1.5 pr-0.5">
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pausar beat' : 'Reproducir beat'}
                className={`${secBtn(isPlaying)} flex h-9 w-9 items-center justify-center rounded-full`}
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="ml-0.5 h-3.5 w-3.5" />
                )}
              </button>
              {config.allowClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar reproductor"
                  className={`${secBtn(false)} flex h-9 w-9 items-center justify-center rounded-full hover:text-rose-400`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </aside>
        </div>
      );
    }

    if (config.minimizedStyle === 'tab') {
      return (
        <div
          key={`min-tab-${replayNonce}`}
          className={`${
            contextMode === 'editor'
              ? 'relative z-20 inline-flex max-w-full pointer-events-auto'
              : 'fixed bottom-0 right-0 z-30 max-w-full pointer-events-auto'
          } ${motionClass}`.trim()}
          style={{ ...cssVars, ...tabSafeAreaStyle }}
        >
          <aside
            aria-label="Reproductor minimizado"
            style={{ ...minSurface, ...tabInnerSafeAreaStyle }}
            className="relative flex max-w-[min(100%,calc(100vw-1.5rem))] items-center gap-2 overflow-hidden rounded-t-xl border border-b-0 px-3 pt-2 text-[var(--hw-ink)]"
          >
            {renderDynamicCoverBackdrop(dynamicAlpha * 0.55)}
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pausar beat' : 'Reproducir beat'}
              style={primaryInlineStyle}
              className={`${priBtn} relative flex h-9 w-9 shrink-0 items-center justify-center`}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={onExpand}
              aria-label={`Expandir reproductor: ${beat.title}`}
              className={`touch-manipulation ${focusRing} relative flex min-w-0 flex-1 max-w-[180px] items-center gap-1.5 rounded-lg py-1.5 text-left`}
              title="Mostrar reproductor"
            >
              {config.showStatusLed && (
                <HwLed
                  state={isPlaying ? 'rec' : isBuffering ? 'on' : 'ok'}
                  size="sm"
                  pulse={isPlaying}
                />
              )}
              <span className="truncate text-xs font-extrabold">{beat.title}</span>
              <ChevronUp className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
            </button>
            {config.allowClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar reproductor"
                className={`touch-manipulation ${focusRing} relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-rose-400`}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </aside>
        </div>
      );
    }

    // Default minimized style: pill
    return (
      <div
        key={`min-pill-${replayNonce}`}
        className={`${outerMinPositionClass} max-w-full ${motionClass}`.trim()}
        style={{ ...cssVars, ...minSafeAreaStyle }}
      >
        <aside
          aria-label="Reproductor minimizado"
          style={minSurface}
          className="relative flex max-w-[min(100%,calc(100vw-1.5rem))] items-center gap-2 overflow-hidden rounded-full border p-1.5 pr-2 text-[var(--hw-ink)]"
        >
          {renderDynamicCoverBackdrop(dynamicAlpha * 0.55)}
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pausar beat' : 'Reproducir beat'}
            style={primaryInlineStyle}
            className={`${priBtn} relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full`}
          >
            {isBuffering ? (
              <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={onExpand}
            aria-label={`Expandir reproductor: ${beat.title}`}
            className={`touch-manipulation ${focusRing} relative flex min-w-0 flex-1 items-center gap-2 rounded-full py-1 pr-1.5 text-left`}
            title="Expandir reproductor"
          >
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border border-white/25 bg-[#071924]">
              {activeCoverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeCoverUrl}
                  alt={beat.title}
                  onError={handleCoverError}
                  className={`h-full w-full object-cover ${
                    config.coverSpinOnPlay && isPlaying
                      ? 'pb-player-vinyl-spin'
                      : ''
                  }`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-cyan-300/60">
                  <Music className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
            <div className="min-w-0 max-w-[140px]">
              <p className="truncate text-xs font-extrabold leading-tight">
                {beat.title}
              </p>
              {config.showBpmKey && (
                <p className="truncate font-mono text-[11px] opacity-80">
                  {beat.bpm} BPM
                </p>
              )}
            </div>
            <ChevronUp className="ml-auto h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
          </button>

          {config.allowClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar reproductor"
              title="Cerrar reproductor"
              className={`${secBtn(false)} relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:text-rose-400`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </aside>
      </div>
    );
  }

  const beatDetailPath = getBeatPath(beat.id);

  // ============== SHARED SUB-BLOCKS ==============
  const coverArtworkNode = (
    <div
      className={`relative h-9 w-9 @[640px]/player:h-10 @[640px]/player:w-10 shrink-0 overflow-hidden border border-white/20 bg-[#071924] shadow-[0_2px_8px_rgba(0,0,0,0.55)] ${getCoverShapeClass(
        config.coverShape
      )}`}
    >
      {activeCoverUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={activeCoverUrl}
          alt={beat.title}
          onError={handleCoverError}
          className={`h-full w-full object-cover ${
            config.coverSpinOnPlay && isPlaying ? 'pb-player-vinyl-spin' : ''
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-cyan-300/60">
          <Music className="h-4 w-4" />
        </div>
      )}
      {config.coverShape === 'vinyl' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-[#0b0f17]"
        />
      )}
    </div>
  );

  const coverArtwork =
    contextMode === 'editor' ? (
      coverArtworkNode
    ) : (
      <Link
        href={beatDetailPath}
        aria-label={`Abrir página de ${beat.title}`}
        className="shrink-0 transition-transform hover:scale-105"
      >
        {coverArtworkNode}
      </Link>
    );

  const eqBars = config.showWaveformBars ? (
    <div className="hidden @[640px]/player:flex h-5 shrink-0 items-end gap-0.5" aria-hidden="true">
      {EQ_BAR_HEIGHTS.map((h, i) => (
        <span
          key={i}
          className={`pb-player-eq-bar ${isPlaying ? 'is-active' : ''}`}
          style={{
            height: `${isPlaying ? h : Math.max(5, Math.round(h * 0.4))}px`,
            backgroundColor: effectiveAccent,
            opacity: isPlaying ? 0.92 : 0.35,
            animationDelay: `${i * 110}ms`,
          }}
        />
      ))}
    </div>
  ) : null;

  const trackMetaInner = (
    <>
      {coverArtwork}
      <div className="min-w-0 flex-1">
        {(config.showStatusLed || config.showBpmKey) && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase opacity-85">
            {config.showStatusLed && (
              <>
                <HwLed
                  state={isPlaying ? 'rec' : isBuffering ? 'on' : 'ok'}
                  size="sm"
                  pulse={isPlaying || isBuffering}
                />
                <span className="truncate">
                  {isBuffering
                    ? 'BUFFERING'
                    : isPlaying
                      ? 'PLAYING'
                      : 'PAUSED'}
                </span>
              </>
            )}
            {config.showBpmKey && (
              <span className="ml-auto shrink-0 font-mono">{beat.bpm} BPM</span>
            )}
          </div>
        )}
        <h4 className="truncate text-xs font-black tracking-tight @[640px]/player:text-sm">
          {contextMode === 'editor' ? (
            beat.title
          ) : (
            <Link
              href={beatDetailPath}
              className="hover:underline focus:outline-none focus:underline"
            >
              {beat.title}
            </Link>
          )}
        </h4>
        <div className="flex items-center gap-1.5 truncate text-[11px] opacity-80">
          <span className="truncate">{beat.producer}</span>
          {config.showBpmKey && (
            <>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 font-mono">{beat.musicalKey}</span>
            </>
          )}
        </div>
      </div>
      {eqBars}
    </>
  );

  const trackBlock = config.showOledScreen ? (
    <HwScreen
      className={`flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-1.5 @[640px]/player:gap-3 @[640px]/player:px-3 @[640px]/player:py-2 ${
        config.layout === 'compact-card'
          ? 'w-full'
          : '@[1024px]/player:w-56 @[1280px]/player:w-72 @[1024px]/player:flex-none @[1024px]/player:shrink-0'
      }`}
    >
      {trackMetaInner}
    </HwScreen>
  ) : (
    <div
      className={`flex min-w-0 flex-1 items-center gap-2.5 @[640px]/player:gap-3 ${
        config.layout === 'compact-card'
          ? 'w-full'
          : '@[1024px]/player:w-56 @[1280px]/player:w-72 @[1024px]/player:flex-none @[1024px]/player:shrink-0'
      }`}
    >
      {trackMetaInner}
    </div>
  );

  const transportButtons = (
    <div className="flex shrink-0 items-center gap-1.5 @[640px]/player:gap-2">
      <button
        type="button"
        onClick={onPlayPrevious}
        aria-label="Pista anterior"
        className={`${secBtn(false)} flex h-10 w-10 @[640px]/player:h-9 @[640px]/player:w-9 items-center justify-center`}
      >
        <SkipBack className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pausar beat' : 'Reproducir beat'}
        style={primaryInlineStyle}
        className={`${priBtn} flex h-10 w-12 items-center justify-center ${
          config.buttonStyle === 'pills' ? 'w-11' : '@[640px]/player:h-11 @[640px]/player:w-14'
        }`}
      >
        {isBuffering ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : isPlaying ? (
          <Pause className="h-5 w-5 fill-current" />
        ) : (
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        )}
      </button>

      <button
        type="button"
        onClick={onPlayNext}
        aria-label="Siguiente pista"
        className={`${secBtn(false)} flex h-10 w-10 @[640px]/player:h-9 @[640px]/player:w-9 items-center justify-center`}
      >
        <SkipForward className="h-4 w-4" />
      </button>

      {config.showLoopButton && (
        <button
          type="button"
          onClick={onToggleLoop}
          aria-label={isLooping ? 'Desactivar repetición' : 'Repetir instrumental'}
          aria-pressed={isLooping}
          title={isLooping ? 'Repetición activa' : 'Repetir'}
          className={`${secBtn(isLooping)} hidden @[640px]/player:flex h-9 w-9 items-center justify-center`}
        >
          <Repeat className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  const renderInlineProgress = () => {
    if (config.progressStyle === 'top-edge') {
      return (
        <div className="flex w-full items-center justify-center gap-2 font-mono text-[11px] opacity-80 tabular-nums">
          <span>{formatTime(currentTime)}</span>
          <span aria-hidden="true">/</span>
          <span>{formatTime(duration)}</span>
        </div>
      );
    }

    if (config.progressStyle === 'segmented') {
      const segments = 24;
      const activeCount = Math.round((progressPercent / 100) * segments);
      return (
        <div className="flex w-full min-w-0 items-center gap-2 font-mono text-[11px] opacity-85">
          <span className="min-w-9 shrink-0 whitespace-nowrap text-right tabular-nums">
            {formatTime(currentTime)}
          </span>
          <div className="relative flex h-8 min-w-0 flex-1 items-center rounded-md focus-within:ring-2 focus-within:ring-[var(--player-accent)]">
            <div
              className="pointer-events-none flex h-3 w-full items-center gap-0.5"
              aria-hidden="true"
            >
              {Array.from({ length: segments }).map((_, i) => {
                const filled = i < activeCount;
                return (
                  <span
                    key={i}
                    className="h-2.5 flex-1 rounded-[2px] transition-colors"
                    style={{
                      backgroundColor: filled
                        ? effectiveAccent
                        : 'rgba(255,255,255,0.16)',
                      boxShadow: filled
                        ? `0 0 6px ${effectiveAccentGlow}`
                        : undefined,
                    }}
                  />
                );
              })}
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={progressPercent}
              onChange={handleSeekInput}
              aria-label="Barra de progreso de audio"
              aria-valuetext={progressValueText}
              className="touch-manipulation absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
          <span className="min-w-9 shrink-0 whitespace-nowrap text-left tabular-nums">
            {formatTime(duration)}
          </span>
        </div>
      );
    }

    if (config.progressStyle === 'sleek-bar') {
      return (
        <div className="flex w-full min-w-0 items-center gap-2 font-mono text-[11px] opacity-85">
          <span className="min-w-9 shrink-0 whitespace-nowrap text-right tabular-nums">
            {formatTime(currentTime)}
          </span>
          <div className="relative flex h-8 min-w-0 flex-1 items-center">
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={progressPercent}
              onChange={handleSeekInput}
              aria-label="Barra de progreso de audio"
              aria-valuetext={progressValueText}
              className="pb-sleek-range w-full"
              style={{
                background: `linear-gradient(90deg, ${effectiveAccent} ${progressPercent}%, rgba(255,255,255,0.18) ${progressPercent}%)`,
              }}
            />
          </div>
          <span className="min-w-9 shrink-0 whitespace-nowrap text-left tabular-nums">
            {formatTime(duration)}
          </span>
        </div>
      );
    }

    // Default: hw-fader
    return (
      <div className="flex w-full min-w-0 items-center gap-2 font-mono text-[11px] opacity-85">
        <span className="min-w-9 shrink-0 whitespace-nowrap text-right tabular-nums">
          {formatTime(currentTime)}
        </span>
        <div className="relative flex h-8 min-w-0 flex-1 items-center">
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progressPercent}
            onChange={handleSeekInput}
            aria-label="Barra de progreso de audio"
            aria-valuetext={progressValueText}
            className="hw-slider w-full"
          />
        </div>
        <span className="min-w-9 shrink-0 whitespace-nowrap text-left tabular-nums">
          {formatTime(duration)}
        </span>
      </div>
    );
  };

  const volumeBlock = config.showVolumeControl ? (
    <div className="hidden items-center gap-2 @[1024px]/player:flex">
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Desactivar silencio' : 'Silenciar'}
        className={`${secBtn(isMuted || volume === 0)} flex h-9 w-9 items-center justify-center ${
          isMuted || volume === 0 ? 'border-rose-500/60 text-rose-400' : ''
        }`}
      >
        {isMuted || volume === 0 ? (
          <VolumeX className="h-4 w-4" />
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </button>

      {config.volumeStyle === 'knob' && (
        <div className="hidden -my-2 @[1280px]/player:block">
          <HwKnob
            label="Control de volumen"
            value={isMuted ? 0 : Math.round(volume)}
            size={54}
            onChange={(val) => onVolumeChange(val)}
          />
        </div>
      )}

      {config.volumeStyle !== 'mute-only' && (
        <input
          type="range"
          min="0"
          max="100"
          value={isMuted ? 0 : volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          aria-label="Control de volumen"
          className={`${
            config.progressStyle === 'sleek-bar' ? 'pb-sleek-range' : 'hw-slider'
          } w-16 @[1280px]/player:w-20 ${config.volumeStyle === 'knob' ? '@[1280px]/player:hidden' : ''}`}
          style={
            config.progressStyle === 'sleek-bar'
              ? {
                  background: `linear-gradient(90deg, ${effectiveAccent} ${
                    isMuted ? 0 : volume
                  }%, rgba(255,255,255,0.18) ${isMuted ? 0 : volume}%)`,
                }
              : undefined
          }
        />
      )}
    </div>
  ) : null;

  const dismissButtons =
    config.allowMinimize || config.allowClose ? (
      <div className="flex shrink-0 items-center gap-1.5 @[1024px]/player:border-l @[1024px]/player:border-white/15 @[1024px]/player:pl-2">
        {config.allowMinimize && (
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Ocultar reproductor"
            title="Ocultar reproductor"
            className={`${secBtn(false)} flex h-9 w-9 @[640px]/player:h-8 @[640px]/player:w-8 items-center justify-center`}
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        )}
        {config.allowClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reproductor"
            title="Cerrar reproductor"
            className={`${secBtn(false)} flex h-9 w-9 @[640px]/player:h-8 @[640px]/player:w-8 items-center justify-center hover:text-rose-400`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    ) : null;

  const hasActions = Boolean(
    config.showLicenseCta ||
      (config.showWhatsAppButton && safeWhatsAppLink) ||
      config.showVolumeControl
  );

  const ctaAndActions = () => (
    <div className="flex min-w-0 max-w-full items-center justify-between gap-2 @[1024px]/player:shrink-0 @[1024px]/player:justify-end @[1024px]/player:gap-2.5">
      {volumeBlock}

      <div className="flex min-w-0 items-center gap-1.5 @[640px]/player:gap-2">
        {onShare && (
          <button
            type="button"
            onClick={onShare}
            aria-label={`Compartir ${beat.title}`}
            title="Compartir beat"
            className={`${secBtn(false)} flex h-10 w-10 @[640px]/player:h-9 @[640px]/player:w-9 shrink-0 items-center justify-center`}
          >
            <Share2 className="h-4 w-4" />
          </button>
        )}

        {config.showLicenseCta && (
          <button
            type="button"
            onClick={onOpenLicense}
            aria-label={`${config.licenseCtaLabel} ${beat.title}`}
            style={primaryInlineStyle}
            className={`${priBtn} flex min-w-0 max-w-full items-center gap-1.5 px-2.5 py-2 text-xs font-extrabold @[640px]/player:px-3`}
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate hidden @[640px]/player:inline">
              {config.licenseCtaLabel} ({currencySymbol}
              {beat.priceStandard})
            </span>
            <span className="whitespace-nowrap @[640px]/player:hidden">
              {currencySymbol}
              {beat.priceStandard}
            </span>
          </button>
        )}

        {config.showWhatsAppButton && safeWhatsAppLink && (
          <a
            href={safeWhatsAppLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={contextMode === 'editor' ? (e) => e.preventDefault() : undefined}
            aria-label="Abrir WhatsApp directo"
            title="Consulta directa por WhatsApp"
            className={`touch-manipulation ${focusRing} hw-key-coral ${getButtonRadiusClass(
              config.buttonStyle
            )} flex h-10 w-10 @[640px]/player:h-9 @[640px]/player:w-9 shrink-0 items-center justify-center`}
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        )}
      </div>

      {dismissButtons && (
        <div className="hidden @[1024px]/player:flex shrink-0">{dismissButtons}</div>
      )}
    </div>
  );

  // ============== LAYOUT BODY ==============
  const renderBody = () => {
    if (config.layout === 'compact-card') {
      return (
        <div className="flex flex-col gap-2.5 p-3 @[640px]/player:gap-3 @[640px]/player:p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">{trackBlock}</div>
            {dismissButtons && <div className="shrink-0">{dismissButtons}</div>}
          </div>
          {renderInlineProgress()}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {transportButtons}
            <div className="flex items-center gap-1.5">
              {config.showLicenseCta && (
                <button
                  type="button"
                  onClick={onOpenLicense}
                  aria-label={`${config.licenseCtaLabel} ${beat.title}`}
                  style={primaryInlineStyle}
                  className={`${priBtn} flex shrink-0 items-center gap-1 whitespace-nowrap px-2.5 py-2 text-xs font-extrabold`}
                >
                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {currencySymbol}
                    {beat.priceStandard}
                  </span>
                </button>
              )}
              {config.showWhatsAppButton && safeWhatsAppLink && (
                <a
                  href={safeWhatsAppLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={contextMode === 'editor' ? (e) => e.preventDefault() : undefined}
                  aria-label="Abrir WhatsApp directo"
                  title="Consulta directa por WhatsApp"
                  className={`touch-manipulation ${focusRing} hw-key-coral ${getButtonRadiusClass(
                    config.buttonStyle
                  )} flex h-10 w-10 @[640px]/player:h-9 @[640px]/player:w-9 shrink-0 items-center justify-center`}
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (config.layout === 'centered-deck') {
      return (
        <div className="mx-auto flex max-w-7xl flex-col items-stretch gap-1.5 px-3 py-2 @[640px]/player:px-5 @[640px]/player:py-2.5 @[1024px]/player:items-center @[1024px]/player:gap-2.5 [@media(max-height:500px)]:py-1.5">
          <div className="flex w-full min-w-0 items-center justify-between gap-2 @[1024px]/player:flex-wrap @[1024px]/player:gap-3">
            {trackBlock}
            {dismissButtons && <div className="@[1024px]/player:hidden">{dismissButtons}</div>}
            <div className="hidden @[1024px]/player:flex items-center justify-center">
              {transportButtons}
            </div>
            <div className="hidden @[1024px]/player:flex">{ctaAndActions()}</div>
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 @[1024px]/player:hidden">
            {transportButtons}
            {ctaAndActions()}
          </div>
          <div className="w-full max-w-3xl">{renderInlineProgress()}</div>
        </div>
      );
    }

    if (config.layout === 'minimal-strip') {
      return (
        <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-3 py-2 @[640px]/player:px-5 @[1024px]/player:flex-row @[1024px]/player:items-center @[1024px]/player:justify-between @[1024px]/player:gap-3 [@media(max-height:500px)]:py-1.5">
          <div className="flex w-full min-w-0 items-center justify-between gap-2 @[1024px]/player:w-auto @[1024px]/player:flex-1 @[1024px]/player:justify-start @[1024px]/player:gap-3">
            {coverArtwork}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-extrabold">{beat.title}</p>
              <p className="truncate text-[11px] opacity-75">{beat.producer}</p>
            </div>
            {eqBars}
            {dismissButtons && <div className="@[1024px]/player:hidden">{dismissButtons}</div>}
          </div>
          <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 @[1024px]/player:w-auto @[1024px]/player:flex-nowrap @[1024px]/player:justify-center">
            {transportButtons}
            <div className="min-w-0 @[1024px]/player:hidden">{ctaAndActions()}</div>
          </div>
          <div className="w-full min-w-0 @[1024px]/player:min-w-[140px] @[1024px]/player:flex-1 @[1024px]/player:max-w-md">
            {renderInlineProgress()}
          </div>
          <div className="hidden @[1024px]/player:flex">{ctaAndActions()}</div>
        </div>
      );
    }

    if (config.layout === 'studio-rack') {
      return (
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-1.5 px-3 py-2 @[640px]/player:px-5 @[640px]/player:py-2.5 @[1024px]/player:grid-cols-[auto_minmax(0,1fr)_auto] @[1024px]/player:gap-4 @[1024px]/player:px-8 [@media(max-height:500px)]:py-1.5">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {config.showScrews && <HwScrew angle={22} className="hidden @[1280px]/player:inline-block" />}
              {trackBlock}
            </div>
            {dismissButtons && <div className="@[1024px]/player:hidden">{dismissButtons}</div>}
          </div>
          <div className="flex min-w-0 flex-col items-center gap-1 rounded-xl border border-white/10 bg-black/25 px-2.5 py-1.5 @[640px]/player:gap-2 @[640px]/player:px-3 @[640px]/player:py-2 [@media(max-height:500px)]:border-0 [@media(max-height:500px)]:bg-transparent [@media(max-height:500px)]:p-0">
            <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 @[1024px]/player:w-auto @[1024px]/player:justify-center">
              {transportButtons}
              {hasActions && <div className="min-w-0 @[1024px]/player:hidden">{ctaAndActions()}</div>}
            </div>
            {renderInlineProgress()}
          </div>
          {(hasActions || dismissButtons) && (
            <div className="hidden @[1024px]/player:flex min-w-0 items-center justify-end gap-2">
              {ctaAndActions()}
              {config.showScrews && <HwScrew angle={-34} className="hidden @[1280px]/player:inline-block" />}
            </div>
          )}
        </div>
      );
    }

    // Default: classic-3zone
    return (
      <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-3 py-2 @[640px]/player:px-5 @[640px]/player:py-2.5 @[1024px]/player:flex-row @[1024px]/player:items-center @[1024px]/player:justify-between @[1024px]/player:gap-3 @[1280px]/player:gap-5 @[1280px]/player:px-8 [@media(max-height:500px)]:py-1.5">
        <div className="flex min-w-0 items-center justify-between gap-2 @[1024px]/player:justify-start">
          {trackBlock}
          {dismissButtons && <div className="@[1024px]/player:hidden">{dismissButtons}</div>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1 @[1024px]/player:max-w-xl">
          <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 @[1024px]/player:w-auto @[1024px]/player:justify-center">
            {transportButtons}
            <div className="min-w-0 @[1024px]/player:hidden">{ctaAndActions()}</div>
          </div>
          {renderInlineProgress()}
        </div>
        <div className="hidden @[1024px]/player:block @[1024px]/player:border-l @[1024px]/player:border-white/15 @[1024px]/player:pl-2.5 @[1280px]/player:pl-4">
          {ctaAndActions()}
        </div>
      </div>
    );
  };

  return (
    <div
      className={outerPositionClass}
      style={fixedSafeAreaStyle}
    >
      <div
        className={`flex w-full ${
          isFloating ? `px-3 @[640px]/player-shell:px-5 ${getAlignmentClass(config.dockAlignment)}` : ''
        }`}
      >
        <aside
          key={`player-${replayNonce}`}
          aria-label="Reproductor de audio global"
          style={surfaceStyle}
          className={`@container/player pointer-events-auto relative overflow-hidden text-[var(--hw-ink)] ${getMaxWidthClass(
            config
          )} ${shapeRadius} ${
            isFloating ? 'border' : 'border-t'
          } ${motionClass}`.trim()}
        >
          {/* Dynamic Cover-Art GPU-Blurred Backdrop (works on ANY host with zero CORS) */}
          {renderDynamicCoverBackdrop(dynamicAlpha, true)}

          {/* Subtle frosted inner highlight */}
          {config.surfaceStyle === 'frosted' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.09)_0%,rgba(255,255,255,0.01)_45%,rgba(0,0,0,0.16)_100%)]"
            />
          )}

          {/* Interactive Top-Edge Progress Bar (full unclipped 24px touch target inside <aside>) */}
          {config.progressStyle === 'top-edge' && (
            <div className="relative z-20 flex h-6 w-full items-start focus-within:ring-2 focus-within:ring-inset focus-within:ring-[var(--player-accent)]">
              <div className="pointer-events-none h-2 w-full bg-white/10">
                <div
                  className="h-full transition-[width] duration-150"
                  style={{
                    width: `${progressPercent}%`,
                    backgroundColor: effectiveAccent,
                    boxShadow: `0 0 10px ${effectiveAccentGlow}`,
                  }}
                />
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="0.1"
                value={progressPercent}
                onChange={handleSeekInput}
                aria-label="Barra de progreso de audio"
                aria-valuetext={progressValueText}
                className="touch-manipulation absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          )}

          {/* Top Synth Accent Trim */}
          {config.showTopTrim && config.progressStyle !== 'top-edge' && (
            <div
              className={`relative z-10 h-1 w-full ${
                config.useDynamicAccent ? '' : 'hw-trim'
              }`}
              style={
                config.useDynamicAccent
                  ? {
                      background: `linear-gradient(90deg, ${coverPalette.primary} 0%, ${coverPalette.secondary} 100%)`,
                    }
                  : undefined
              }
              aria-hidden="true"
            />
          )}

          <div className="relative z-10">{renderBody()}</div>
        </aside>
      </div>
    </div>
  );
}
