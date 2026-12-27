import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../modules/auth/context/AuthContext';
import { StoreSettingsProvider } from '../modules/settings/context/StoreSettingsContext';
import { CookieConsentProvider } from '../modules/compliance/context/CookieConsentContext';
import { CustomerProfileProvider } from '../modules/customers/context/CustomerProfileContext';
import { PlayerProvider } from '../modules/player/context/PlayerContext';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { GoogleTagManager } from '../components/GoogleTagManager';
import { CookieConsentBanner } from '../components/CookieConsentBanner';
import { GlobalBottomPlayer } from '../modules/player/components/GlobalBottomPlayer';
import { GlobalLicenseDrawer } from '../components/GlobalLicenseDrawer';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'BeatMakerPlace | Estudio Oficial de Instrumentales y Licencias',
  description:
    'Catálogo oficial de instrumentales para artistas y sellos. Escucha previews en tiempo real y adquiere licencias MP3, WAV Master, Trackout Stems o Derechos Exclusivos directo por WhatsApp.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full dark antialiased`}
    >
      <body className="min-h-full flex flex-col hw-canvas text-[var(--hw-ink)] font-sans selection:bg-cyan-400 selection:text-slate-950">
        <AuthProvider>
          <StoreSettingsProvider>
            <CookieConsentProvider>
              <CustomerProfileProvider>
                <PlayerProvider>
                  <GoogleTagManager />
                  <Navbar />
                  <div className="flex-1">{children}</div>
                  <Footer />
                  <CookieConsentBanner />
                  <GlobalBottomPlayer />
                  <GlobalLicenseDrawer />
                </PlayerProvider>
              </CustomerProfileProvider>
            </CookieConsentProvider>
          </StoreSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
