'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Music, Share2 } from 'lucide-react';
import { Beat } from '../domain/beat.entity';
import { BeatCatalogUseCases } from '../application/beats.use-cases';
import { getBeatRepository } from '../infrastructure/beat-repository.factory';
import { useStoreSettings } from '../../settings/context/StoreSettingsContext';
import { BeatFullPlayer } from './BeatFullPlayer';
import { BeatLicenseExplainer } from './BeatLicenseExplainer';
import { SimilarBeatsSection } from './SimilarBeatsSection';
import { CreateAccountCtaSection } from './CreateAccountCtaSection';
import { ShareBeatModal } from '../../../components/ShareBeatModal';
import { LicenseSelectModal } from '../../../components/LicenseSelectModal';
import { HwRack } from '../../../components/hardware';

interface BeatDetailViewProps {
  beatId: string;
  initialBeat: Beat | null;
  initialCatalog: Beat[];
}

export function BeatDetailView({
  beatId,
  initialBeat,
  initialCatalog,
}: BeatDetailViewProps) {
  const { settings } = useStoreSettings();
  const [beat, setBeat] = useState<Beat | null>(initialBeat);
  const [catalog, setCatalog] = useState<Beat[]>(initialCatalog);
  const [resolvedClientLookup, setResolvedClientLookup] = useState(
    Boolean(initialBeat)
  );
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [licensingBeat, setLicensingBeat] = useState<Beat | null>(null);

  const catalogUseCases = useMemo(
    () => new BeatCatalogUseCases(getBeatRepository()),
    []
  );

  // Sync with client repository so localStorage-backed beats created in /admin also work
  useEffect(() => {
    let active = true;

    Promise.all([
      catalogUseCases.getBeatById(beatId),
      catalogUseCases.listBeats(),
    ])
      .then(([clientBeat, clientCatalog]) => {
        if (!active) return;
        if (clientBeat) {
          setBeat(clientBeat);
        }
        if (clientCatalog && clientCatalog.length > 0) {
          setCatalog(clientCatalog);
        }
        setResolvedClientLookup(true);
      })
      .catch((error) => {
        console.warn('Error refreshing beat detail on client:', error);
        if (active) {
          setResolvedClientLookup(true);
        }
      });

    return () => {
      active = false;
    };
  }, [beatId, catalogUseCases]);

  const scrollToLicenses = () => {
    const target = document.getElementById('beat-licencias');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (beat) {
      setLicensingBeat(beat);
    }
  };

  if (!beat && !resolvedClientLookup) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-36">
        <HwRack trim className="p-6 sm:p-10 animate-pulse space-y-4">
          <div className="h-6 w-40 rounded-lg bg-white/10" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="aspect-square rounded-2xl bg-white/10 lg:col-span-5" />
            <div className="space-y-4 lg:col-span-7">
              <div className="h-10 w-3/4 rounded-xl bg-white/10" />
              <div className="grid grid-cols-3 gap-2">
                <div className="h-16 rounded-xl bg-white/10" />
                <div className="h-16 rounded-xl bg-white/10" />
                <div className="h-16 rounded-xl bg-white/10" />
              </div>
              <div className="h-28 rounded-2xl bg-white/10" />
            </div>
          </div>
        </HwRack>
      </main>
    );
  }

  if (!beat) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 pb-36">
        <HwRack trim className="flex flex-col items-center p-8 text-center sm:p-12">
          <div className="hw-well flex h-16 w-16 items-center justify-center rounded-2xl text-[var(--hw-accent)]">
            <Music className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-black text-[var(--hw-ink)]">
            Beat no encontrado
          </h1>
          <p className="mt-2 max-w-md text-sm text-[var(--hw-ink-muted)]">
            El instrumental que buscas no existe o fue retirado del catálogo. Explora las pistas disponibles en la tienda.
          </p>
          <Link
            href="/"
            className="hw-key-accent mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver al catálogo</span>
          </Link>
        </HwRack>
      </main>
    );
  }

  const effectivePlaylist =
    catalog.length > 0 ? catalog : [beat];

  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-6 pb-36 sm:space-y-14 sm:px-6 sm:py-8 lg:px-8">
      {/* Top Navigation & Quick Share Strip */}
      <nav
        aria-label="Ruta del beat"
        className="flex items-center justify-between gap-3"
      >
        <Link
          href="/"
          className="hw-key inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Catálogo</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsShareOpen(true)}
          className="hw-key inline-flex min-h-[42px] items-center gap-2 rounded-xl border-cyan-400/35 px-3.5 py-2 text-xs font-bold text-[var(--hw-accent)]"
        >
          <Share2 className="h-4 w-4" />
          <span>Compartir enlace</span>
        </button>
      </nav>

      {/* Full Mobile-First Hardware Audio Player */}
      <BeatFullPlayer
        beat={beat}
        playlist={effectivePlaylist}
        currencySymbol={settings.currencySymbol}
        onShareClick={() => setIsShareOpen(true)}
        onSelectLicenseClick={scrollToLicenses}
      />

      {/* Interactive License Explainer & Direct Checkout */}
      <BeatLicenseExplainer beat={beat} settings={settings} />

      {/* Cross-Selling Similar Beats Carousel / Grid */}
      <SimilarBeatsSection
        beat={beat}
        catalog={catalog}
        settings={settings}
        onSelectLicense={(chosenBeat) => setLicensingBeat(chosenBeat)}
      />

      {/* Artist Account Creation Call to Action */}
      <CreateAccountCtaSection beat={beat} />

      {/* Modals */}
      <ShareBeatModal
        beat={isShareOpen ? beat : null}
        brandName={settings.brandName}
        currencySymbol={settings.currencySymbol}
        hideOpenPageLink
        onClose={() => setIsShareOpen(false)}
      />

      <LicenseSelectModal
        beat={licensingBeat}
        settings={settings}
        onClose={() => setLicensingBeat(null)}
      />
    </main>
  );
}
