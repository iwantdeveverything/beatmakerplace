'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ShieldCheck } from 'lucide-react';
import { isPlaceholderValue } from '../../../lib/env';
import { HwLed } from '../../../components/hardware';
import type { TurnstileAction } from '../domain/turnstile.validation';

type TurnstileWidgetId = string;

interface TurnstileRenderOptions {
  sitekey: string;
  action: string;
  theme?: 'dark' | 'light' | 'auto';
  size?: 'normal' | 'compact' | 'flexible';
  language?: string;
  callback: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
}

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: TurnstileRenderOptions
  ) => TurnstileWidgetId;
  reset: (widgetId?: TurnstileWidgetId) => void;
  remove: (widgetId: TurnstileWidgetId) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const TURNSTILE_SCRIPT_ID = 'cf-turnstile-script';
const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const CLOUDFLARE_DEV_TEST_SITEKEY = '1x0000000000000000000000000000000AA';

let turnstileScriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstileScript(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Turnstile solo está disponible en el navegador.'));
  }

  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }

  if (turnstileScriptPromise) {
    return turnstileScriptPromise;
  }

  turnstileScriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;

    const handleReady = () => {
      if (window.turnstile) {
        resolve(window.turnstile);
      } else {
        turnstileScriptPromise = null;
        reject(new Error('No se pudo inicializar la verificación de seguridad.'));
      }
    };

    const handleError = () => {
      turnstileScriptPromise = null;
      reject(new Error('No se pudo cargar la verificación de seguridad.'));
    };

    if (existing) {
      existing.addEventListener('load', handleReady, { once: true });
      existing.addEventListener('error', handleError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = TURNSTILE_SCRIPT_ID;
    script.src = TURNSTILE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', handleReady, { once: true });
    script.addEventListener('error', handleError, { once: true });
    document.head.appendChild(script);
  });

  return turnstileScriptPromise;
}

function resolveClientSiteKey(): { siteKey: string; missingInProd: boolean } {
  const raw = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (raw && !isPlaceholderValue(raw)) {
    return { siteKey: raw.trim(), missingInProd: false };
  }
  if (process.env.NODE_ENV === 'production') {
    return { siteKey: '', missingInProd: true };
  }
  return { siteKey: CLOUDFLARE_DEV_TEST_SITEKEY, missingInProd: false };
}

export async function verifyTurnstileOrThrow(
  token: string,
  action: TurnstileAction
): Promise<void> {
  if (!token || !token.trim()) {
    throw new Error('Completa la verificación de seguridad antes de continuar.');
  }

  const response = await fetch('/api/security/turnstile-verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, action }),
  });

  let data: { ok?: boolean; error?: string } = {};
  try {
    data = (await response.json()) as { ok?: boolean; error?: string };
  } catch {
    throw new Error('No pudimos validar la verificación de seguridad. Inténtalo de nuevo.');
  }

  if (!response.ok || data.ok !== true) {
    throw new Error(
      data.error || 'La verificación de seguridad falló. Vuelve a intentarlo.'
    );
  }
}

interface TurnstileFieldProps {
  action: TurnstileAction;
  onTokenChange: (token: string) => void;
  resetKey?: number;
  className?: string;
}

export function TurnstileField({
  action,
  onTokenChange,
  resetKey = 0,
  className = '',
}: TurnstileFieldProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const onTokenChangeRef = useRef(onTokenChange);
  const [status, setStatus] = useState<'loading' | 'ready' | 'verified' | 'error'>(
    'loading'
  );
  const { siteKey, missingInProd } = resolveClientSiteKey();

  useEffect(() => {
    onTokenChangeRef.current = onTokenChange;
  }, [onTokenChange]);

  useEffect(() => {
    if (missingInProd || !siteKey) {
      onTokenChangeRef.current('');
      return;
    }

    let cancelled = false;
    onTokenChangeRef.current('');

    loadTurnstileScript()
      .then((api) => {
        if (cancelled || !containerRef.current) return;

        if (widgetIdRef.current !== null) {
          try {
            api.remove(widgetIdRef.current);
          } catch {
            // Widget already disposed
          }
          widgetIdRef.current = null;
        }

        containerRef.current.innerHTML = '';
        widgetIdRef.current = api.render(containerRef.current, {
          sitekey: siteKey,
          action,
          theme: 'dark',
          size: 'flexible',
          language: 'es',
          callback: (nextToken: string) => {
            if (cancelled) return;
            setStatus('verified');
            onTokenChangeRef.current(nextToken);
          },
          'expired-callback': () => {
            if (cancelled) return;
            setStatus('ready');
            onTokenChangeRef.current('');
          },
          'error-callback': () => {
            if (cancelled) return;
            setStatus('error');
            onTokenChangeRef.current('');
          },
        });
        setStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        setStatus('error');
        onTokenChangeRef.current('');
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Ignore disposal race
        }
        widgetIdRef.current = null;
      }
    };
  }, [action, missingInProd, siteKey]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (widgetIdRef.current !== null && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // Ignore reset race
      }
    }
    onTokenChangeRef.current('');
    const raf = window.requestAnimationFrame(() => {
      setStatus('ready');
    });
    return () => window.cancelAnimationFrame(raf);
  }, [resetKey]);

  if (missingInProd) {
    return (
      <div
        role="alert"
        className={`flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 ${className}`}
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <span>
          La verificación de seguridad del formulario no está disponible temporalmente. Inténtalo más tarde.
        </span>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-[11px] text-[var(--hw-ink-muted)]">
        <span className="hw-label-silk inline-flex items-center gap-2 font-medium">
          <HwLed
            state={
              status === 'verified'
                ? 'ok'
                : status === 'error'
                  ? 'rec'
                  : 'off'
            }
          />
          <ShieldCheck
            className={`h-3.5 w-3.5 ${
              status === 'verified'
                ? 'text-[var(--hw-ok)]'
                : status === 'error'
                  ? 'text-[var(--hw-rec)]'
                  : 'text-[var(--hw-ink-muted)]'
            }`}
          />
          <span>
            {status === 'verified'
              ? 'Verificación completada'
              : 'Protección antispam'}
          </span>
        </span>
        {status === 'error' && (
          <span className="font-mono text-[10px] text-[var(--hw-rec)]">
            Error al cargar. Recarga la página.
          </span>
        )}
      </div>
      <div
        ref={containerRef}
        className="hw-well min-h-[65px] w-full overflow-hidden rounded-xl border border-[var(--hw-bezel)] p-1"
      />
    </div>
  );
}
