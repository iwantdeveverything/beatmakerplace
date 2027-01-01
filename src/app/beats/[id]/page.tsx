import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import {
  buildBeatShareMetadata,
  getBeatPath,
} from '../../../modules/beats/domain/beat-detail.domain';
import {
  loadServerBeatById,
  loadServerBeatCatalog,
  loadServerStoreSettings,
} from '../../../modules/beats/infrastructure/server-beat-loader';
import { BeatDetailView } from '../../../modules/beats/components/BeatDetailView';
import { HwRack } from '../../../components/hardware';

interface BeatDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: BeatDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const [beat, settings] = await Promise.all([
    loadServerBeatById(decodedId),
    loadServerStoreSettings(),
  ]);

  if (!beat) {
    return {
      title: `Beat | ${settings.brandName}`,
      description: settings.heroSubtitle,
    };
  }

  const meta = buildBeatShareMetadata(beat, settings.brandName);
  const canonicalPath = getBeatPath(beat.id);

  // Omit explicit openGraph.images / twitter.images so Next.js automatically wires opengraph-image.tsx
  return {
    title: meta.pageTitle,
    description: meta.description,
    keywords: meta.keywords,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: meta.ogTitle,
      description: meta.description,
      url: canonicalPath,
      siteName: settings.brandName,
      locale: 'es_LA',
      type: 'music.song',
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.ogTitle,
      description: meta.description,
    },
  };
}

function BeatDetailSkeleton() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-6 pb-36 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="h-10 w-28 rounded-xl bg-white/10 animate-pulse" />
        <div className="h-10 w-36 rounded-xl bg-white/10 animate-pulse" />
      </div>
      <HwRack trim className="p-4 sm:p-8 animate-pulse space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="aspect-[4/3] sm:aspect-square rounded-2xl bg-white/10 lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-8 w-44 rounded-lg bg-white/10" />
            <div className="h-11 w-3/4 rounded-xl bg-white/10" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-16 rounded-xl bg-white/10" />
              <div className="h-16 rounded-xl bg-white/10" />
              <div className="h-16 rounded-xl bg-white/10" />
            </div>
            <div className="h-28 rounded-2xl bg-white/10" />
            <div className="h-14 rounded-2xl bg-white/10" />
          </div>
        </div>
      </HwRack>
    </main>
  );
}

async function BeatDetailServerLoader({ params }: BeatDetailPageProps) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const [initialBeat, initialCatalog] = await Promise.all([
    loadServerBeatById(decodedId),
    loadServerBeatCatalog(),
  ]);

  return (
    <BeatDetailView
      beatId={decodedId}
      initialBeat={initialBeat}
      initialCatalog={initialCatalog}
    />
  );
}

export default function BeatDetailPage({ params }: BeatDetailPageProps) {
  return (
    <Suspense fallback={<BeatDetailSkeleton />}>
      <BeatDetailServerLoader params={params} />
    </Suspense>
  );
}
