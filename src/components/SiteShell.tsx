'use client';

import React, { Suspense, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '../modules/auth/context/AuthContext';
import { usePageBuilder } from '../modules/page-builder/context/PageBuilderContext';
import {
  getHeaderScrollBehavior,
  getPlayerAppearanceFromTree,
} from '../modules/page-builder/domain/default-templates';
import type { ViewportMode } from '../modules/page-builder/domain/builder-node.entity';
import { getViewportFromWidth } from '../modules/page-builder/components/renderer/style-resolver';
import { StickyHeaderShell } from '../modules/page-builder/components/renderer/StickyHeaderShell';
import { PageBuilderDocumentView } from '../modules/page-builder/components/renderer/PageBuilderRenderer';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CookieConsentBanner } from './CookieConsentBanner';
import { GlobalBottomPlayer } from '../modules/player/components/GlobalBottomPlayer';
import { GlobalLicenseDrawer } from './GlobalLicenseDrawer';

function subscribeViewport(callback: () => void): () => void {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function getViewportSnapshot(): ViewportMode {
  return getViewportFromWidth(window.innerWidth);
}

function getServerViewportSnapshot(): ViewportMode {
  return 'desktop';
}

function SiteShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { getPublishedPage } = usePageBuilder();
  const viewport = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    getServerViewportSnapshot
  );

  const publishedPlayer = getPublishedPage('player');
  const playerConfig = getPlayerAppearanceFromTree(
    publishedPlayer?.publishedTree ?? publishedPlayer?.draftTree,
    viewport
  );

  if (pathname?.startsWith('/admin/builder')) {
    return (
      <>
        {children}
        <GlobalLicenseDrawer />
      </>
    );
  }

  if (pathname?.startsWith('/admin')) {
    return (
      <>
        <div className="flex-1">{children}</div>
        <GlobalBottomPlayer
          contextMode={user?.isAdmin ? 'admin' : 'storefront'}
          config={playerConfig}
        />
        <GlobalLicenseDrawer />
      </>
    );
  }

  const publishedHeader = getPublishedPage('header');
  const publishedFooter = getPublishedPage('footer');
  const headerBehavior = publishedHeader
    ? getHeaderScrollBehavior(
        publishedHeader.publishedTree ?? publishedHeader.draftTree,
        viewport
      )
    : null;

  return (
    <>
      {publishedHeader && headerBehavior ? (
        <StickyHeaderShell
          positionMode={headerBehavior.positionMode}
          hideOnScroll={headerBehavior.hideOnScroll}
          heightPx={headerBehavior.heightPx}
          zIndexClass="z-40"
        >
          <PageBuilderDocumentView doc={publishedHeader} />
        </StickyHeaderShell>
      ) : (
        <Navbar />
      )}
      <div className="flex-1">{children}</div>
      {publishedFooter ? (
        <PageBuilderDocumentView doc={publishedFooter} />
      ) : (
        <Footer />
      )}
      <CookieConsentBanner />
      <GlobalBottomPlayer config={playerConfig} />
      <GlobalLicenseDrawer />
    </>
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <>
          <div className="h-16 w-full border-b border-[var(--hw-bezel)] bg-[var(--hw-chassis-deep)]" />
          <div className="flex-1">{children}</div>
          <Footer />
          <CookieConsentBanner />
          <GlobalBottomPlayer />
          <GlobalLicenseDrawer />
        </>
      }
    >
      <SiteShellInner>{children}</SiteShellInner>
    </Suspense>
  );
}
