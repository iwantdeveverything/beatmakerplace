import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../modules/auth/context/AuthContext';
import { StoreSettingsProvider } from '../modules/settings/context/StoreSettingsContext';
import { CookieConsentProvider } from '../modules/compliance/context/CookieConsentContext';
import { CustomerProfileProvider } from '../modules/customers/context/CustomerProfileContext';
import { PlayerProvider } from '../modules/player/context/PlayerContext';
import { PageBuilderProvider } from '../modules/page-builder/context/PageBuilderContext';
import { loadCachedPublishedPages } from '../modules/page-builder/infrastructure/page-builder-server.loader';
import { GoogleTagManager } from '../components/GoogleTagManager';
import { SiteShell } from '../components/SiteShell';
import { resolveEnvConfig } from '../lib/env';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

function resolveMetadataBase(): URL {
  const { siteUrl } = resolveEnvConfig();
  try {
    return new URL(siteUrl);
  } catch {
    return new URL('https://beatmakerplace.vercel.app');
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: 'BeatMakerPlace | Estudio Oficial de Instrumentales y Licencias',
  description:
    'Catálogo oficial de instrumentales para artistas y sellos. Escucha previews en tiempo real y adquiere licencias MP3, WAV Master, Trackout Stems o Derechos Exclusivos directo por WhatsApp.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const preloadedPages = await loadCachedPublishedPages();

  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full dark antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip hw-canvas text-[var(--hw-ink)] font-sans selection:bg-cyan-400 selection:text-slate-950">
        <AuthProvider>
          <StoreSettingsProvider>
            <CookieConsentProvider>
              <CustomerProfileProvider>
                <PlayerProvider>
                  <PageBuilderProvider
                    initialPages={preloadedPages.pages}
                    initialSource={preloadedPages.source}
                  >
                    <GoogleTagManager />
                    <SiteShell>{children}</SiteShell>
                  </PageBuilderProvider>
                </PlayerProvider>
              </CustomerProfileProvider>
            </CookieConsentProvider>
          </StoreSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
