'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Compass } from 'lucide-react';
import { usePageBuilder } from '../../../modules/page-builder/context/PageBuilderContext';
import { PageBuilderDocumentView } from '../../../modules/page-builder/components/renderer/PageBuilderRenderer';
import { HwLed, HwRack, HwScreen } from '../../../components/hardware';

export function CustomBuilderPageClient() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const { getPublishedPage, loading } = usePageBuilder();
  const doc = slug ? getPublishedPage(slug) : null;

  if (doc) {
    return (
      <main className="min-h-screen">
        <PageBuilderDocumentView doc={doc} />
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-4">
        <HwScreen className="inline-flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-xs font-bold">
          <HwLed state="on" size="sm" pulse />
          <span>Cargando página...</span>
        </HwScreen>
      </main>
    );
  }

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <HwRack trim screws className="w-full max-w-md space-y-4 p-8 text-center">
        <div className="hw-well mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-[var(--hw-accent)]">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-black text-[var(--hw-ink)]">
          Página no publicada
        </h1>
        <p className="text-xs text-[var(--hw-ink-muted)]">
          No existe una landing page publicada en <code className="text-[var(--hw-accent)]">/p/{slug}</code>.
        </p>
        <Link
          href="/"
          className="hw-key-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Volver al catálogo</span>
        </Link>
      </HwRack>
    </main>
  );
}
