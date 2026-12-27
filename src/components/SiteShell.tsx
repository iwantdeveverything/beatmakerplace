'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { usePageBuilder } from '../modules/page-builder/context/PageBuilderContext';
import { getHeaderPositionMode } from '../modules/page-builder/domain/default-templates';
import { PageBuilderDocumentView } from '../modules/page-builder/components/renderer/PageBuilderRenderer';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CookieConsentBanner } from './CookieConsentBanner';
import { GlobalBottomPlayer } from '../modules/player/components/GlobalBottomPlayer';
import { GlobalLicenseDrawer } from './GlobalLicenseDrawer';

function SiteShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { getPublishedPage } = usePageBuilder();

  if (pathname?.startsWith('/admin/builder')) {
    return (
      <>
        {children}
        <GlobalLicenseDrawer />
      </>
    );
  }

  const publishedHeader = getPublishedPage('header');
  const publishedFooter = getPublishedPage('footer');
  const headerPosition = publishedHeader
    ? getHeaderPositionMode(
        publishedHeader.publishedTree ?? publishedHeader.draftTree
      )
    : 'sticky';
  const headerWrapClass =
    headerPosition === 'overlay'
      ? 'sticky top-0 z-40 -mb-16 w-full'
      : headerPosition === 'static'
        ? 'relative z-40 w-full'
        : 'sticky top-0 z-40 w-full';

  return (
    <>
      {publishedHeader ? (
        <div className={headerWrapClass}>
          <PageBuilderDocumentView doc={publishedHeader} />
        </div>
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
      <GlobalBottomPlayer />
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
