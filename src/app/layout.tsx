import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '../modules/auth/context/AuthContext';
import { StoreSettingsProvider } from '../modules/settings/context/StoreSettingsContext';
import { PlayerProvider } from '../modules/player/context/PlayerContext';
import { Navbar } from '../components/Navbar';
import { GlobalBottomPlayer } from '../modules/player/components/GlobalBottomPlayer';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'BeatMakerPlace | Tienda Oficial de Beats & Licencias Instrumentales',
  description:
    'Catálogo oficial de instrumentales para artistas y sellos. Escuchá previews en tiempo real y adquirí licencias MP3, WAV Master, Trackout Stems o Exclusivas directo por WhatsApp.',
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
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100 font-sans selection:bg-amber-500 selection:text-zinc-950">
        <AuthProvider>
          <StoreSettingsProvider>
            <PlayerProvider>
              <Navbar />
              <div className="flex-1">{children}</div>
              <GlobalBottomPlayer />
            </PlayerProvider>
          </StoreSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
