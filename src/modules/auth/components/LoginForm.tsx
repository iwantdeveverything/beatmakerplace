'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Cloud,
  HardDrive,
  KeyRound,
  Lock,
  LogIn,
  Mail,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlayer } from '../../player/context/PlayerContext';
import {
  TurnstileField,
  verifyTurnstileOrThrow,
} from '../../security/components/TurnstileField';
import { HwButton, HwLed, HwRack, HwScreen } from '../../../components/hardware';

export function LoginForm() {
  const {
    loginWithEmail,
    loginWithGoogle,
    loading,
    error,
    isCloudAuth,
    clearError,
  } = useAuth();
  const { currentBeat, isPlayerMinimized } = usePlayer();
  const hasExpandedBottomPlayer = Boolean(currentBeat) && !isPlayerMinimized;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const visibleError = localError || error;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || loading) return;
    setLocalError(null);
    clearError();
    setSubmitting(true);
    try {
      await verifyTurnstileOrThrow(turnstileToken, 'admin_login');
      await loginWithEmail(email, password);
    } catch (err) {
      if (err instanceof Error && !error) {
        setLocalError(err.message);
      }
    } finally {
      setSubmitting(false);
      setTurnstileResetKey((prev) => prev + 1);
    }
  };

  const handleGoogle = async () => {
    if (submitting || loading) return;
    setLocalError(null);
    clearError();
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch {
      // Error is surfaced by AuthContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`flex min-h-[82vh] flex-col items-center justify-center px-4 ${
        hasExpandedBottomPlayer ? 'pt-10 pb-40' : 'py-12'
      }`}
    >
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="hw-key group mb-6 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
          <span>Volver a la tienda pública</span>
        </Link>

        <HwRack trim screws className="overflow-hidden p-7 sm:p-8">
          <div className="mb-7 text-center">
            <div className="hw-well mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(34,211,238,0.4)]">
              <Lock className="h-6 w-6 text-[var(--hw-accent)]" />
            </div>
            <HwScreen className="mx-auto mb-3 inline-flex items-center gap-2 rounded-lg px-3 py-1 text-[10px] font-bold uppercase tracking-widest">
              <HwLed state={isCloudAuth ? 'ok' : 'on'} size="sm" pulse />
              <span>Studio Desk · Auth</span>
            </HwScreen>
            <h1 className="text-2xl font-black tracking-tight text-[var(--hw-ink)]">
              Acceso del productor
            </h1>
            <p className="mt-1 text-xs text-[var(--hw-ink-muted)]">
              Inicia sesión para gestionar tu catálogo, precios y enlaces de venta.
            </p>

            <div className="mt-3 flex justify-center">
              <div className="hw-well inline-flex items-center gap-1.5 rounded-full border border-[var(--hw-bezel)] px-3 py-1 text-[11px]">
                {isCloudAuth ? (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-[var(--hw-ok)]" />
                    <span className="text-[var(--hw-ink)]">Supabase Cloud Auth</span>
                  </>
                ) : process.env.NODE_ENV !== 'production' ? (
                  <>
                    <HardDrive className="h-3.5 w-3.5 text-[var(--hw-warn)]" />
                    <span className="text-[var(--hw-ink)]">Modo Local / Dev Auth</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3.5 w-3.5 text-[var(--hw-rec)]" />
                    <span className="text-[var(--hw-rec)]">Auth en la nube no configurada</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {visibleError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/45 bg-rose-950/60 p-3.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--hw-rec)]" />
              <div className="flex-1">{visibleError}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-email"
                className="hw-label-silk mb-1.5 block text-[11px] font-bold text-[var(--hw-ink-muted)]"
              >
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--hw-ink-muted)]" />
                <input
                  id="admin-login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (localError) setLocalError(null);
                    if (error) clearError();
                  }}
                  placeholder="productor@beatmakerplace.com"
                  required
                  className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] py-2.5 pl-10 pr-4 text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 transition focus:border-[var(--hw-accent)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="hw-label-silk mb-1.5 block text-[11px] font-bold text-[var(--hw-ink-muted)]"
              >
                Contraseña
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--hw-ink-muted)]" />
                <input
                  id="admin-login-password"
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (localError) setLocalError(null);
                    if (error) clearError();
                  }}
                  placeholder="••••••••"
                  required
                  className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] py-2.5 pl-10 pr-4 text-sm text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 transition focus:border-[var(--hw-accent)] focus:outline-none"
                />
              </div>
            </div>

            <TurnstileField
              action="admin_login"
              onTokenChange={setTurnstileToken}
              resetKey={turnstileResetKey}
            />

            <HwButton
              type="submit"
              variant="accent"
              disabled={submitting || loading}
              className="mt-2 w-full justify-center py-2.5 text-xs font-extrabold uppercase tracking-wider disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              <span>{submitting || loading ? 'Verificando...' : 'Iniciar sesión'}</span>
            </HwButton>
          </form>

          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--hw-bezel)]" />
            </div>
            <span className="hw-label-silk relative bg-[var(--hw-chassis-bot)] px-3 text-[10px] text-[var(--hw-ink-muted)]">
              o también
            </span>
          </div>

          <HwButton
            type="button"
            variant="key"
            onClick={handleGoogle}
            disabled={submitting || loading}
            className="w-full justify-center py-2.5 text-xs font-bold disabled:opacity-50"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continuar con Google</span>
          </HwButton>

          {!isCloudAuth && process.env.NODE_ENV !== 'production' && (
            <HwScreen className="mt-6 flex items-start gap-2 rounded-xl p-3 text-[11px] leading-relaxed">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--hw-accent)]" />
              <span>
                <strong>Modo Local (solo desarrollo):</strong> Supabase no tiene credenciales en <code>.env.local</code>. Puedes ingresar con cualquier correo para probar el panel localmente.
              </span>
            </HwScreen>
          )}
        </HwRack>
      </div>
    </div>
  );
}
