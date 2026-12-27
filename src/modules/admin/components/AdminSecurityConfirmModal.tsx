'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, ShieldCheck, Trash2, X } from 'lucide-react';
import type { TurnstileAction } from '../../security/domain/turnstile.validation';
import {
  TurnstileField,
  verifyTurnstileOrThrow,
} from '../../security/components/TurnstileField';
import { AdminButton } from './ui/AdminPrimitives';

export interface AdminSecurityConfirmModalProps {
  open: boolean;
  action: TurnstileAction;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: 'primary' | 'danger';
  onCancel: () => void;
  onVerified: () => Promise<void>;
}

export function AdminSecurityConfirmModal(props: AdminSecurityConfirmModalProps) {
  if (!props.open) return null;
  return (
    <AdminSecurityConfirmModalInner
      key={`${props.action}-${props.title}`}
      {...props}
    />
  );
}

function AdminSecurityConfirmModalInner({
  action,
  title,
  description,
  confirmLabel = 'Confirmar y guardar',
  variant = 'primary',
  onCancel,
  onVerified,
}: AdminSecurityConfirmModalProps) {
  const [token, setToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onCancel]);

  const handleConfirm = async () => {
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      await verifyTurnstileOrThrow(token, action);
      await onVerified();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo completar la operación. Inténtalo de nuevo.'
      );
      setResetKey((prev) => prev + 1);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-security-modal-title"
      onClick={() => {
        if (!submitting) onCancel();
      }}
    >
      <div
        className={`w-full max-w-md space-y-5 rounded-2xl border bg-[#0e141f] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)] ${
          variant === 'danger'
            ? 'border-rose-500/25'
            : 'border-[rgba(148,184,224,0.2)]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                variant === 'danger'
                  ? 'border-rose-500/30 bg-rose-500/12 text-rose-400'
                  : 'border-[rgba(34,211,238,0.28)] bg-[rgba(34,211,238,0.1)] text-[#22d3ee]'
              }`}
            >
              {variant === 'danger' ? (
                <Trash2 className="h-5 w-5" />
              ) : (
                <ShieldCheck className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2
                id="admin-security-modal-title"
                className="text-base font-semibold text-[#eef4ff]"
              >
                {title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#8ea1bd]">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Cerrar confirmación"
            className="rounded-lg p-1.5 text-[#8ea1bd] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff] disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : null}

        <TurnstileField
          action={action}
          onTokenChange={setToken}
          resetKey={resetKey}
        />

        <div className="flex items-center justify-end gap-2 border-t border-[rgba(148,184,224,0.1)] pt-4">
          <AdminButton variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancelar
          </AdminButton>
          <AdminButton
            variant={variant}
            onClick={handleConfirm}
            disabled={submitting || !token.trim()}
          >
            {submitting ? 'Verificando...' : confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}
