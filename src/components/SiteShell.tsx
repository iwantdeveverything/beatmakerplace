'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '../modules/auth/context/AuthContext';
import { usePageBuilder } from '../modules/page-builder/context/PageBuilderContext';
import { getHeaderScrollBehavior } from '../modules/page-builder/domain/default-templates';
import { StickyHeaderShell } from '../modules/page-builder/components/renderer/StickyHeaderShell';
import { PageBuilderDocumentView } from '../modules/page-builder/components/renderer/PageBuilderRenderer';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CookieConsentBanner } from './CookieConsentBanner';
import { GlobalBottomPlayer } from '../modules/player/components/GlobalBottomPlayer';
import { GlobalLicenseDrawer } from './GlobalLicenseDrawer';

function SiteShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { getPublishedPage } = usePageBuilder();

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
        <GlobalBottomPlayer contextMode={user?.isAdmin ? 'admin' : 'storefront'} />
        <GlobalLicenseDrawer />
      </>
    );
  }

  const publishedHeader = getPublishedPage('header');
  const publishedFooter = getPublishedPage('footer');
  const headerBehavior = publishedHeader
    ? getHeaderScrollBehavior(
        publishedHeader.publishedTree ?? publishedHeader.draftTree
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
