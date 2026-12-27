'use client';

import React, { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { AdminButton } from './ui/AdminPrimitives';

export interface AdminDeleteConfirmModalProps {
  open: boolean;
  title: string;
  itemLabel: string;
  description?: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function AdminDeleteConfirmModal({
  open,
  title,
  itemLabel,
  description = 'Esta acción es permanente y no se puede deshacer.',
  confirmLabel = 'Eliminar',
  busy = false,
  onCancel,
  onConfirm,
}: AdminDeleteConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-delete-modal-title"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        className="w-full max-w-md space-y-5 rounded-2xl border border-rose-500/25 bg-[#0e141f] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/12 text-rose-400">
              <Trash2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="admin-delete-modal-title"
                className="text-base font-semibold text-[#eef4ff]"
              >
                {title}
              </h2>
              <p className="mt-1 truncate text-sm font-medium text-rose-200">
                “{itemLabel}”
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8ea1bd]">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Cerrar confirmación de eliminación"
            className="rounded-lg p-1.5 text-[#8ea1bd] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff] disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[rgba(148,184,224,0.1)] pt-4">
          <AdminButton variant="secondary" onClick={onCancel} disabled={busy}>
            Cancelar
          </AdminButton>
          <AdminButton variant="danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Eliminando...' : confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}
