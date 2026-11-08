'use client';

import React from 'react';
import Link from 'next/link';
import { Disc3, MessageCircle, ShieldCheck, Sliders } from 'lucide-react';
import { useStoreSettings } from '../modules/settings/context/StoreSettingsContext';
import { sanitizeWhatsAppPhone } from '../modules/settings/domain/store-settings.entity';

interface NavbarProps {
  whatsAppPhone?: string;
}

export function Navbar({ whatsAppPhone }: NavbarProps) {
  const { settings } = useStoreSettings();
  const effectivePhone = whatsAppPhone || settings.whatsAppPhone;
  const cleanPhone = sanitizeWhatsAppPhone(effectivePhone);
  const generalChatUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `¡Hola ${settings.producerName}! Estuve viendo tu catálogo en ${settings.brandName} y me gustaría consultar sobre beats personalizados y licencias.`
  )}`;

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
            <span className="hidden sm:inline-block ml-2 text-xs text-zinc-500">
              {settings.tagline || `Prod. ${settings.producerName}`}
            </span>
          </div>
        </Link>

        {/* Quick Navigation & Actions */}
        <nav className="flex items-center gap-2 sm:gap-3">
          <a
            href="#licencias"
            className="hidden md:inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-200"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
            <span>Licencias</span>
          </a>

          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-200"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Admin CMS</span>
          </Link>

          <a
            href={generalChatUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:border-emerald-500/50 hover:bg-zinc-800 hover:text-emerald-400"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-500" />
            <span>Contacto WhatsApp</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
