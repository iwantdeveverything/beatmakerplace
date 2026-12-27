'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../../player/context/PlayerContext';
import { LoginForm } from './LoginForm';
import { HwButton, HwLed, HwRack, HwScreen } from '../../../components/hardware';

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, loading, logout } = useAuth();
  const { currentBeat, isPlayerMinimized } = usePlayer();
  const hasExpandedBottomPlayer = Boolean(currentBeat) && !isPlayerMinimized;

  if (loading) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4">
        <div className="mb-4 h-10 w-10 animate-spin rounded-full border-2 border-[var(--hw-bezel)] border-t-[var(--hw-accent)]" />
        <HwScreen className="inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider">
          <HwLed state="on" size="sm" pulse />
          <span>Verificando credenciales...</span>
        </HwScreen>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  if (!user.isAdmin) {
    return (
      <div
        className={`flex min-h-[78vh] items-center justify-center px-4 ${
          hasExpandedBottomPlayer ? 'pt-12 pb-40' : 'py-12'
        }`}
      >
        <HwRack trim screws className="w-full max-w-md space-y-5 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/45 bg-rose-950/60 text-[var(--hw-rec)]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <HwScreen className="mx-auto inline-flex items-center gap-2 rounded-lg px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-rose-300">
              <HwLed state="rec" size="sm" pulse />
              <span>Access Denied · RBAC</span>
            </HwScreen>
            <h1 className="text-xl font-black text-[var(--hw-ink)]">
              Acceso restringido
            </h1>
            <p className="text-xs leading-relaxed text-[var(--hw-ink-muted)]">
              Tu cuenta (<span className="font-mono text-[var(--hw-ink)]">{user.email}</span>) no tiene permisos de administrador para gestionar el catálogo ni la configuración de la tienda.
            </p>
            <p className="text-[11px] text-[var(--hw-ink-muted)]/80">
              Solo el productor con rol{' '}
              <code className="text-[var(--hw-accent)]">
                app_metadata.role = &apos;admin&apos;
              </code>{' '}
              puede acceder a <code className="text-[var(--hw-ink)]">/admin</code>.
            </p>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
            <Link
              href="/"
              className="hw-key inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-[var(--hw-ink)] sm:w-auto"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver al catálogo</span>
            </Link>
            <HwButton
              type="button"
              variant="coral"
              onClick={() => logout()}
              className="w-full justify-center px-4 py-2.5 text-xs font-extrabold sm:w-auto"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Cerrar sesión</span>
            </HwButton>
          </div>
        </HwRack>
      </div>
    );
  }

  return <>{children}</>;
}
