'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LoginForm } from './LoginForm';

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-4" />
        <p className="text-xs text-zinc-500 tracking-wider uppercase font-medium">
          Verificando credenciales...
        </p>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  if (!user.isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-zinc-900 p-8 text-center shadow-2xl space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400 ring-1 ring-red-500/30">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-white">Acceso Restringido</h1>
            <p className="text-xs leading-relaxed text-zinc-400">
              Tu cuenta (<span className="font-mono text-zinc-200">{user.email}</span>) no tiene permisos de administrador para gestionar el catálogo ni la configuración de la tienda.
            </p>
            <p className="text-[11px] text-zinc-500">
              Solo el productor con rol <code className="text-amber-400">app_metadata.role = &apos;admin&apos;</code> puede acceder a <code className="text-zinc-300">/admin</code>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-amber-500/50 hover:text-amber-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a la tienda</span>
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-500 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
