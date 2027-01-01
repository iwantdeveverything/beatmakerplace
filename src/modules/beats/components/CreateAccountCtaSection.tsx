'use client';

import React from 'react';
import Link from 'next/link';
import {
  Heart,
  LogIn,
  Share2,
  Sparkles,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Beat } from '../domain/beat.entity';
import { useAuth } from '../../auth/context/AuthContext';
import { useCustomerProfile } from '../../customers/context/CustomerProfileContext';
import { useStoreSettings } from '../../settings/context/StoreSettingsContext';
import { HwLed, HwRack } from '../../../components/hardware';

interface CreateAccountCtaSectionProps {
  beat: Beat;
}

export function CreateAccountCtaSection({ beat }: CreateAccountCtaSectionProps) {
  const { user } = useAuth();
  const { profile, isFavoriteBeat, toggleFavoriteBeat } = useCustomerProfile();
  const { settings } = useStoreSettings();

  const isFavorite = isFavoriteBeat(beat.id);

  if (user) {
    return (
      <HwRack trim className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="hw-well flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--hw-accent)]">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                <HwLed state="ok" size="sm" />
                <span>Sesión activa</span>
              </div>
              <h2 className="mt-0.5 text-base font-black text-[var(--hw-ink)] sm:text-lg">
                Sesión activa como {profile?.displayName || user.email}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--hw-ink-muted)]">
                Guarda &ldquo;{beat.title}&rdquo; en tus favoritos para tenerlo listo en tu próxima sesión de estudio.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
            <button
              type="button"
              onClick={() => toggleFavoriteBeat(beat.id)}
              className={`${
                isFavorite ? 'hw-key-coral' : 'hw-key-accent'
              } flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              <span>
                {isFavorite ? 'En tus favoritos' : 'Guardar en favoritos'}
              </span>
            </button>

            <Link
              href="/perfil"
              className="hw-key flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold text-[var(--hw-ink)]"
            >
              Ir a Mi Perfil
            </Link>
          </div>
        </div>
      </HwRack>
    );
  }

  return (
    <HwRack trim className="p-5 sm:p-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="space-y-4 lg:col-span-8">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--hw-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Cuenta gratuita de artista · {settings.brandName}</span>
            </span>
            <h2 className="text-xl font-black tracking-tight text-[var(--hw-ink)] sm:text-3xl">
              Crea tu cuenta para guardar &ldquo;{beat.title}&rdquo; y recibir beats a tu medida
            </h2>
            <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)] sm:text-sm">
              Accede desde tu teléfono o tu computadora sin perder tus instrumentales favoritas, tus géneros preferidos ni tu tarjeta pública de artista.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="hw-well flex items-start gap-2.5 rounded-xl p-3">
              <Heart className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p className="text-xs text-[var(--hw-ink)]">
                Guarda &ldquo;{beat.title}&rdquo; y tus favoritos de forma permanente.
              </p>
            </div>

            <div className="hw-well flex items-start gap-2.5 rounded-xl p-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hw-accent)]" />
              <p className="text-xs text-[var(--hw-ink)]">
                Desbloquea recomendaciones filtradas por {beat.genre} y tus estilos.
              </p>
            </div>

            <div className="hw-well flex items-start gap-2.5 rounded-xl p-3">
              <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              <p className="text-xs text-[var(--hw-ink)]">
                Publica tu perfil con enlaces a Spotify, Instagram, YouTube y TikTok.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 lg:col-span-4 lg:border-l lg:border-[var(--hw-bezel)] lg:pl-6">
          <Link
            href="/perfil"
            className="hw-key-accent flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold uppercase tracking-wider"
          >
            <UserPlus className="h-4 w-4" />
            <span>Crear Cuenta Gratis</span>
          </Link>

          <Link
            href="/perfil"
            className="hw-key flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-[var(--hw-ink)]"
          >
            <LogIn className="h-4 w-4 text-[var(--hw-accent)]" />
            <span>Iniciar Sesión</span>
          </Link>

          <p className="text-center text-[11px] text-[var(--hw-ink-muted)]">
            Registro gratuito en menos de un minuto
          </p>
        </div>
      </div>
    </HwRack>
  );
}
