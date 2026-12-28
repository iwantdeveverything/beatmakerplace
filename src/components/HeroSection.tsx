'use client';

import React, { useEffect, useState } from 'react';
import { Flame, Gauge, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { usePlayer } from '../modules/player/context/PlayerContext';
import {
  HwLed,
  HwPeakBar,
  HwRack,
  HwScreen,
  HwVuMeter,
} from './hardware';

export type TempoFilter = 'all' | 'slow' | 'mid' | 'fast';

const TEMPO_OPTIONS: Array<{ id: TempoFilter; label: string }> = [
  { id: 'all', label: 'Todos BPM' },
  { id: 'slow', label: '< 100' },
  { id: 'mid', label: '100–130' },
  { id: 'fast', label: '> 130' },
];

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedGenre: string;
  onGenreChange: (genre: string) => void;
  availableGenres: string[];
  tempoFilter: TempoFilter;
  onTempoChange: (tempo: TempoFilter) => void;
}

interface MeterState {
  vuL: number;
  vuR: number;
  segL: number;
  segR: number;
  peakL: number;
  peakR: number;
}

const IDLE_METERS: MeterState = {
  vuL: 0.04,
  vuR: 0.04,
  segL: 0,
  segR: 0,
  peakL: -1,
  peakR: -1,
};

export function HeroSection({
  searchQuery,
  onSearchChange,
  selectedGenre,
  onGenreChange,
  availableGenres,
  tempoFilter,
  onTempoChange,
}: HeroSectionProps) {
  const { settings } = useStoreSettings();
  const { currentBeat, isPlaying, volume, isMuted } = usePlayer();
  const [meters, setMeters] = useState<MeterState>(IDLE_METERS);

  const signalActive = isPlaying && !isMuted && volume > 0;

  useEffect(() => {
    if (!signalActive) {
      return;
    }

    const levelScale = Math.max(0.15, volume / 100);
    const intervalId = window.setInterval(() => {
      const nextL = Math.min(1, (0.28 + Math.random() * 0.72) * levelScale);
      const nextR = Math.min(1, (0.25 + Math.random() * 0.74) * levelScale);
      const segL = Math.max(1, Math.min(12, Math.round(nextL * 12)));
      const segR = Math.max(1, Math.min(12, Math.round(nextR * 12)));

      setMeters((prev) => ({
        vuL: nextL,
        vuR: nextR,
        segL,
        segR,
        peakL: segL - 1 >= prev.peakL ? segL - 1 : Math.max(0, prev.peakL - 0.5),
        peakR: segR - 1 >= prev.peakR ? segR - 1 : Math.max(0, prev.peakR - 0.5),
      }));
    }, 150);

    return () => window.clearInterval(intervalId);
  }, [signalActive, volume]);

  const activeMeters = signalActive ? meters : IDLE_METERS;

  return (
    <section className="@container/hero relative w-full">
      <div className="relative mx-auto max-w-7xl px-4 pt-6 @[640px]/hero:px-6 @[640px]/hero:pt-8 @[1024px]/hero:px-8">
      {/* Subtle atmospheric synth glow */}
      <div
        className="pointer-events-none absolute -top-20 right-12 -z-10 h-72 w-72 rounded-full bg-cyan-500/12 blur-[110px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-8 -z-10 h-64 w-64 rounded-full bg-rose-500/10 blur-[110px]"
        aria-hidden="true"
      />

      <HwRack trim screws>
        <div className="p-5 @[640px]/hero:p-8">
          <div className="grid grid-cols-1 gap-6 @[640px]/hero:px-3 @[1024px]/hero:grid-cols-12 @[1024px]/hero:items-center @[1024px]/hero:gap-8">
          {/* Left Column: OLED Eyebrow, Headline, Search & Genre Pads */}
          <div className="space-y-4 @[1024px]/hero:col-span-7">
            <HwScreen className="inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase">
              <HwLed state={signalActive ? 'rec' : 'on'} size="sm" pulse />
              <Flame className="h-3.5 w-3.5 shrink-0 text-[var(--hw-accent)]" />
              <span className="truncate">
                {settings.heroBadgeText ||
                  `Catálogo oficial de ${settings.producerName}`}
              </span>
            </HwScreen>

            <h1 className="text-3xl font-black tracking-tight text-[var(--hw-ink)] leading-[1.08] @[640px]/hero:text-4xl @[1024px]/hero:text-5xl">
              {settings.heroTitle}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-[var(--hw-ink-muted)] @[640px]/hero:text-base">
              {settings.heroSubtitle}
            </p>

            {/* Recessed Hardware Search Well */}
            <div className="hw-well flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 transition focus-within:border-[rgba(34,211,238,0.65)] focus-within:shadow-[inset_0_3px_10px_rgba(0,0,0,0.85),0_0_18px_rgba(34,211,238,0.2)]">
              <Search className="h-4 w-4 shrink-0 text-[var(--hw-accent)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar por título, tag, tonalidad o BPM (ej: Trap, 140, Cm)..."
                aria-label="Buscar beats"
                className="w-full bg-transparent text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/75 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpiar búsqueda"
                  className="hw-key rounded-lg p-1 text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Genre & Tempo Filter Keycap Bank */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 hw-label-silk">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                <span>Banco de Géneros</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {availableGenres.map((genre) => {
                  const isSelected = selectedGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => onGenreChange(genre)}
                      aria-pressed={isSelected}
                      className={`hw-key inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                        isSelected
                          ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                          : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                      }`}
                    >
                      <HwLed state={isSelected ? 'on' : 'off'} size="sm" />
                      <span>{genre}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="hw-label-silk mr-1 inline-flex items-center gap-1 text-[10px]">
                  <Gauge className="h-3 w-3 text-[var(--hw-accent-2)]" />
                  <span>Tempo</span>
                </span>
                {TEMPO_OPTIONS.map((opt) => {
                  const isSelected = tempoFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onTempoChange(opt.id)}
                      aria-pressed={isSelected}
                      className={`hw-key inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold ${
                        isSelected
                          ? 'is-down border-[rgba(244,63,94,0.68)] text-rose-300'
                          : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                      }`}
                    >
                      <HwLed state={isSelected ? 'rec' : 'off'} size="sm" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Master Output Monitor Bus */}
          <div className="@[1024px]/hero:col-span-5">
            <div className="hw-well rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="hw-label-silk">Master Output Bus</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[var(--hw-accent)]">
                  <HwLed
                    state={signalActive ? 'rec' : 'ok'}
                    size="sm"
                    pulse={signalActive}
                  />
                  <span>
                    {signalActive ? `LIVE · ${volume}%` : '48kHz / STANDBY'}
                  </span>
                </span>
              </div>

              {/* Dual SVG Analog VU Meters */}
              <div className="grid grid-cols-2 gap-3">
                <HwVuMeter
                  level={activeMeters.vuL}
                  label="VU · L"
                  className="h-24 @[640px]/hero:h-28"
                />
                <HwVuMeter
                  level={activeMeters.vuR}
                  label="VU · R"
                  className="h-24 @[640px]/hero:h-28"
                />
              </div>

              {/* Stereo 12-Segment Peak-Hold LED Bargraph */}
              <div className="space-y-2 pt-0.5">
                <HwPeakBar
                  label="L"
                  level={activeMeters.segL}
                  peak={Math.round(activeMeters.peakL)}
                />
                <HwPeakBar
                  label="R"
                  level={activeMeters.segR}
                  peak={Math.round(activeMeters.peakR)}
                />
                <div className="flex justify-between pl-6 text-[10px] font-mono text-[var(--hw-ink-muted)] opacity-80">
                  <span>-24</span>
                  <span>-12</span>
                  <span>-6</span>
                  <span>-3</span>
                  <span className="text-rose-400">0 dB</span>
                </div>
              </div>

              {/* Live OLED Signal Readout */}
              <HwScreen className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[11px]">
                <div className="min-w-0">
                  <span className="block truncate font-bold">
                    {currentBeat ? currentBeat.title : 'READY FOR AUDITION'}
                  </span>
                  <span className="block truncate opacity-75">
                    {currentBeat
                      ? `${currentBeat.producer} · ${currentBeat.genre}`
                      : `Elige un beat de ${settings.brandName}`}
                  </span>
                </div>
                <span className="shrink-0 font-mono font-bold opacity-90">
                  {currentBeat
                    ? `${currentBeat.bpm} BPM`
                    : '-- BPM'}
                </span>
              </HwScreen>
            </div>
          </div>
        </div>
        </div>
      </HwRack>
      </div>
    </section>
  );
}
