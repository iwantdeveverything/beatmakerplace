'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Disc3,
  Heart,
  MessageCircle,
  ShieldCheck,
  Sliders,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { useCustomerProfile } from '../modules/customers/context/CustomerProfileContext';
import { sanitizeWhatsAppPhone } from '../modules/settings/domain/store-settings.entity';
import { HwLed, HwScrew } from './hardware';

interface NavbarProps {
  whatsAppPhone?: string;
}

function NavbarView({
  whatsAppPhone,
  pathname,
}: {
  whatsAppPhone?: string;
  pathname: string | null;
}) {
  const { settings } = useStoreSettings();
  const { profile, favoriteBeatIds } = useCustomerProfile();
  const effectivePhone = whatsAppPhone || settings.whatsAppPhone;
  const cleanPhone = sanitizeWhatsAppPhone(effectivePhone);
  const generalChatUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `¡Hola ${settings.producerName}! Estuve viendo tu catálogo en ${settings.brandName} y me gustaría consultar sobre beats personalizados y licencias.`
  )}`;

  const navLinks = [
    { href: '/', label: 'Catálogo', icon: null },
    { href: '/como-funciona', label: 'Cómo Funciona', icon: BookOpen },
    { href: '/licencias', label: 'Licencias', icon: ShieldCheck },
    { href: '/perfil', label: 'Comunidad & Perfil', icon: Heart },
  ];

  return (
    <header className="@container/navbar sticky top-0 z-40 w-full backdrop-blur-md">
      {/* Synth Rack Top Accent Trim */}
      <div className="hw-trim h-1 w-full" aria-hidden="true" />

      <div className="border-b border-[var(--hw-bezel)] bg-[linear-gradient(180deg,rgba(26,34,48,0.96)_0%,rgba(14,19,29,0.94)_100%)] shadow-[0_10px_28px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(186,230,253,0.16)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 @[640px]/navbar:px-6 @[1280px]/navbar:px-8">
          {/* Brand Module */}
          <div className="flex items-center gap-3 min-w-0">
            <HwScrew angle={28} className="hidden @[1280px]/navbar:inline-block" />
            <Link href="/" className="group flex items-center gap-2.5 min-w-0">
              <div className="hw-key-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                <Disc3 className="h-5 w-5 transition-transform duration-500 group-hover:rotate-180" />
              </div>
              <div className="min-w-0 leading-tight">
                <span className="block truncate text-sm @[640px]/navbar:text-base font-black tracking-tight text-[var(--hw-ink)]">
                  {settings.brandName}
                </span>
                <span className="hidden @[1280px]/navbar:inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--hw-ink-muted)]">
                  <HwLed state="ok" size="sm" pulse />
                  <span className="truncate max-w-[180px]">
                    {settings.tagline || `Prod. ${settings.producerName}`}
                  </span>
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Hardware Keycap Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden @[1024px]/navbar:flex items-center gap-1.5 hw-well rounded-xl p-1"
          >
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/' || Boolean(pathname?.startsWith('/beats'))
                  : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hw-key flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                    isActive
                      ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
                      : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                  }`}
                >
                  <HwLed state={isActive ? 'on' : 'off'} size="sm" />
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Control Strip */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/perfil"
              aria-label={profile ? profile.displayName : 'Mi Perfil'}
              className={`hw-key flex items-center gap-1.5 rounded-xl px-2.5 @[1280px]/navbar:px-3 py-1.5 text-xs font-bold ${
                pathname?.startsWith('/perfil')
                  ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink)]'
              }`}
            >
              {profile ? (
                <>
                  <UserCheck className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                  <span className="max-w-[96px] truncate hidden @[1280px]/navbar:inline">
                    {profile.displayName}
                  </span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5 text-[var(--hw-accent)]" />
                  <span className="hidden @[1280px]/navbar:inline">Mi Perfil</span>
                </>
              )}
              {favoriteBeatIds.length > 0 && (
                <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-mono font-bold text-rose-300 border border-rose-500/40 shadow-[0_0_8px_rgba(244,63,94,0.28)]">
                  <Heart className="h-2.5 w-2.5 fill-current" />
                  {favoriteBeatIds.length}
                </span>
              )}
            </Link>

            <Link
              href="/admin"
              aria-label="Admin CMS"
              className={`hw-key flex items-center gap-1.5 rounded-xl px-2.5 @[640px]/navbar:px-3 py-1.5 text-xs font-bold ${
                pathname?.startsWith('/admin')
                  ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              <Sliders className="h-3.5 w-3.5" />
              <span className="hidden @[1280px]/navbar:inline">Admin</span>
            </Link>

            <a
              href={generalChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hw-key-accent flex items-center gap-1.5 rounded-xl px-3 @[640px]/navbar:px-3.5 py-1.5 text-xs font-extrabold"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span className="hidden @[640px]/navbar:inline">WhatsApp</span>
            </a>

            <HwScrew angle={118} className="hidden @[1280px]/navbar:inline-block ml-1" />
          </div>
        </div>

        {/* Mobile Recessed Keycap Rail */}
        <div className="flex @[1024px]/navbar:hidden items-center justify-around gap-1 border-t border-[var(--hw-bezel)] bg-[var(--hw-well)] px-2 py-2">
          {navLinks.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/' || Boolean(pathname?.startsWith('/beats'))
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`hw-key flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold whitespace-nowrap ${
                  isActive
                    ? 'is-down border-[rgba(34,211,238,0.6)] text-[var(--hw-accent)]'
                    : 'text-[var(--hw-ink-muted)]'
                }`}
              >
                <HwLed state={isActive ? 'on' : 'off'} size="sm" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}

function NavbarPathnameReader({ whatsAppPhone }: NavbarProps) {
  const pathname = usePathname();
  return <NavbarView whatsAppPhone={whatsAppPhone} pathname={pathname} />;
}

export function Navbar({ whatsAppPhone }: NavbarProps) {
  return (
    <React.Suspense
      fallback={<NavbarView whatsAppPhone={whatsAppPhone} pathname={null} />}
    >
      <NavbarPathnameReader whatsAppPhone={whatsAppPhone} />
    </React.Suspense>
  );
}
