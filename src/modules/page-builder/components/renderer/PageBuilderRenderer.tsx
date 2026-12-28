'use client';

import React, { useMemo } from 'react';
import type { BuilderPageDocument } from '../../domain/builder-page.entity';
import { collectFontsFromTree } from '../../domain/fonts-catalog';
import { usePageBuilder } from '../../context/PageBuilderContext';
import { useLiveViewport } from './useLiveViewport';
import { GoogleFontsLoader } from './GoogleFontsLoader';
import { StorefrontCatalogFilterProvider } from './StorefrontCatalogFilterContext';
import { BuilderNodeRenderer } from './BuilderNodeRenderer';

export function PageBuilderDocumentView({
  doc,
  className = '',
}: {
  doc: BuilderPageDocument;
  className?: string;
}) {
  const viewport = useLiveViewport();
  const tree = doc.publishedTree ?? doc.draftTree;
  const fonts = useMemo(
    () =>
      Array.from(
        new Set([...(doc.googleFonts ?? []), ...collectFontsFromTree(tree)])
      ),
    [doc.googleFonts, tree]
  );

  return (
    <div className={`@container/page w-full ${className}`.trim()}>
      <GoogleFontsLoader families={fonts} />
      <StorefrontCatalogFilterProvider>
        <BuilderNodeRenderer node={tree} viewport={viewport} />
      </StorefrontCatalogFilterProvider>
    </div>
  );
}

export function PageBuilderRenderer({
  slug,
  fallback,
  className = '',
}: {
  slug: string;
  fallback?: React.ReactNode;
  className?: string;
}) {
  const { getPublishedPage } = usePageBuilder();
  const doc = getPublishedPage(slug);

  if (!doc) {
    return fallback ? <>{fallback}</> : null;
  }

  return <PageBuilderDocumentView doc={doc} className={className} />;
}
