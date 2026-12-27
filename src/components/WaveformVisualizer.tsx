'use client';

import React, { useMemo, useState } from 'react';

export function generateWaveformBars(seed: string, barCount = 48): number[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const bars: number[] = [];
  for (let i = 0; i < barCount; i++) {
    hash ^= i * 374761393;
    hash = Math.imul(hash, 668265263);
    const normalized = ((hash >>> 0) % 1000) / 1000;
    const position = i / Math.max(1, barCount - 1);
    const envelope =
      position < 0.1
        ? 0.45 + position * 4
        : position > 0.88
          ? 0.4 + (1 - position) * 4.5
          : 0.72 + Math.sin(position * Math.PI * 3.2) * 0.22;
    const height = Math.max(0.16, Math.min(1, normalized * 0.78 * envelope + 0.18));
    bars.push(Number(height.toFixed(3)));
  }

  return bars;
}

export interface WaveformVisualizerProps {
  seed: string;
  barCount?: number;
  progressPercent?: number;
  isPlaying?: boolean;
  interactive?: boolean;
  bpm?: number;
  heightClass?: string;
  onSeekPercent?: (percent: number) => void;
  ariaLabel?: string;
}

export function WaveformVisualizer({
  seed,
  barCount = 44,
  progressPercent = 0,
  isPlaying = false,
  interactive = false,
  bpm = 120,
  heightClass = 'h-9',
  onSeekPercent,
  ariaLabel = 'Forma de onda del instrumental',
}: WaveformVisualizerProps) {
  const [hoverPercent, setHoverPercent] = useState<number | null>(null);
  const bars = useMemo(
    () => generateWaveformBars(seed, barCount),
    [seed, barCount]
  );

  const clampedProgress = Math.max(0, Math.min(100, progressPercent));
  const beatDuration = Math.max(0.32, Math.min(0.95, 60 / Math.max(60, bpm)));

  const computePercent = (clientX: number, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
  };

  return (
    <div
      role={interactive ? 'slider' : undefined}
      aria-label={interactive ? ariaLabel : undefined}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? 100 : undefined}
      aria-valuenow={interactive ? Math.round(clampedProgress) : undefined}
      tabIndex={interactive ? 0 : undefined}
      onMouseMove={
        interactive
          ? (e) => setHoverPercent(computePercent(e.clientX, e.currentTarget))
          : undefined
      }
      onMouseLeave={interactive ? () => setHoverPercent(null) : undefined}
      onClick={
        interactive && onSeekPercent
          ? (e) => {
              e.stopPropagation();
              onSeekPercent(computePercent(e.clientX, e.currentTarget));
            }
          : undefined
      }
      onKeyDown={
        interactive && onSeekPercent
          ? (e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                onSeekPercent(Math.min(100, clampedProgress + 5));
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                onSeekPercent(Math.max(0, clampedProgress - 5));
              }
            }
          : undefined
      }
      className={`relative flex w-full items-center gap-[2px] rounded-lg select-none ${heightClass} ${
        interactive
          ? 'cursor-pointer group/wave focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70'
          : ''
      }`}
    >
      {bars.map((amp, idx) => {
        const barPosition = ((idx + 0.5) / bars.length) * 100;
        const nextBarPosition = ((idx + 1) / bars.length) * 100;
        const isPlayed = barPosition <= clampedProgress;
        const isPlayhead =
          clampedProgress > 0 &&
          barPosition <= clampedProgress &&
          nextBarPosition > clampedProgress;
        const isHovered =
          hoverPercent !== null &&
          barPosition > clampedProgress &&
          barPosition <= hoverPercent;

        return (
          <span
            key={idx}
            className={`flex-1 rounded-full transition-colors duration-150 ${
              isPlaying ? 'hw-wf-bar' : ''
            }`}
            style={{
              height: `${Math.round(amp * 100)}%`,
              backgroundColor: isPlayhead
                ? 'var(--hw-accent-2)'
                : isPlayed
                  ? 'var(--hw-accent)'
                  : isHovered
                    ? 'rgba(103, 232, 249, 0.55)'
                    : 'rgba(148, 184, 224, 0.22)',
              animationDuration: isPlaying ? `${beatDuration}s` : undefined,
              animationDelay: isPlaying ? `${(idx % 9) * 0.06}s` : undefined,
            }}
          />
        );
      })}

      {hoverPercent !== null && interactive && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-[var(--hw-accent-2)] shadow-[0_0_8px_var(--hw-glow-coral)]"
          style={{ left: `${hoverPercent}%` }}
        />
      )}
    </div>
  );
}
