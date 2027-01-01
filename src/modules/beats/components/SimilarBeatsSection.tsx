'use client';

import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { Beat } from '../domain/beat.entity';
import {
  getSimilarBeats,
  getSimilarityReasons,
} from '../domain/beat-detail.domain';
import { StoreSettings } from '../../settings/domain/store-settings.entity';
import { BeatCard } from '../../../components/BeatCard';

interface SimilarBeatsSectionProps {
  beat: Beat;
  catalog: Beat[];
  settings: StoreSettings;
  onSelectLicense: (chosenBeat: Beat) => void;
}

export function SimilarBeatsSection({
  beat,
  catalog,
  settings,
  onSelectLicense,
}: SimilarBeatsSectionProps) {
  const similarBeats = useMemo(
    () => getSimilarBeats(beat, catalog, 4),
    [beat, catalog]
  );

  if (similarBeats.length === 0) {
    return null;
  }

  const playbackQueue = [beat, ...similarBeats];

  return (
    <section
      aria-labelledby="similar-beats-heading"
      className="space-y-4"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--hw-accent)]">
            <Sparkles className="h-4 w-4" />
            <span>Recomendaciones del catálogo</span>
          </div>
          <h2
            id="similar-beats-heading"
            className="mt-1 text-xl font-black tracking-tight text-[var(--hw-ink)] sm:text-2xl"
          >
            Beats parecidos a &ldquo;{beat.title}&rdquo;
          </h2>
        </div>
        <p className="text-xs text-[var(--hw-ink-muted)] sm:hidden">
          Desliza horizontalmente para explorar más
        </p>
      </div>

      {/* Mobile-first horizontal snap carousel -> Desktop grid */}
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
        {similarBeats.map((candidate) => {
          const reasons = getSimilarityReasons(beat, candidate);
          return (
            <div
              key={candidate.id}
              className="flex min-w-[84vw] max-w-[320px] shrink-0 snap-center flex-col gap-2 sm:min-w-0 sm:max-w-none"
            >
              <div className="flex flex-wrap gap-1.5">
                {reasons.map((reason) => (
                  <span
                    key={reason}
                    className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300"
                  >
                    {reason}
                  </span>
                ))}
              </div>

              <div className="flex-1">
                <BeatCard
                  beat={candidate}
                  playlist={playbackQueue}
                  whatsAppPhone={settings.whatsAppPhone}
                  currencySymbol={settings.currencySymbol}
                  brandName={settings.brandName}
                  onSelectLicense={onSelectLicense}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
