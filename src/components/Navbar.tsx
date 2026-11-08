'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Cpu,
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

interface NavbarProps {
  whatsAppPhone?: string;
}

export function Navbar({ whatsAppPhone }: NavbarProps) {
  const pathname = usePathname();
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
    { href: '/plataforma', label: 'El SaaS', icon: Cpu },
    { href: '/perfil', label: 'Comunidad & Perfil', icon: Heart },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 ring-1 ring-amber-500/30 transition group-hover:bg-amber-500 group-hover:text-zinc-950">
            <Disc3 className="h-5 w-5 transition group-hover:rotate-45" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">
              {settings.brandName}
            </span>
            <span className="hidden xl:inline-block ml-2 text-xs text-zinc-500">
              {settings.tagline || `Prod. ${settings.producerName}`}
            </span>
          </div>
        </Link>

        {/* Primary Internal Pages Navigation */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-1"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/perfil"
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              pathname?.startsWith('/perfil')
                ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                : 'border-zinc-800 bg-zinc-900/90 text-zinc-200 hover:border-amber-500/40 hover:text-amber-400'
            }`}
          >
            {profile ? (
              <>
                <UserCheck className="h-3.5 w-3.5 text-amber-400" />
                <span className="max-w-[110px] truncate">
                  {profile.displayName}
                </span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5 text-amber-400" />
                <span>Mi Perfil / Registro</span>
              </>
            )}
            {favoriteBeatIds.length > 0 && (
              <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-mono font-bold text-rose-400 border border-rose-500/30">
                <Heart className="h-2.5 w-2.5 fill-current" />
                {favoriteBeatIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/admin"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              pathname?.startsWith('/admin')
                ? 'bg-amber-500 text-zinc-950 font-semibold'
                : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Admin CMS</span>
          </Link>

          <a
            href={generalChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-emerald-400"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-500" />
            <span className="hidden sm:inline">Contacto WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Mobile Secondary Navigation Bar */}
      <div className="flex md:hidden items-center justify-around border-t border-zinc-900 bg-zinc-950/95 px-2 py-2">
        {navLinks.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                isActive
                  ? 'bg-amber-500/15 text-amber-400'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
