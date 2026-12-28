'use client';

import React from 'react';
import {
  CornerDownLeft,
  EyeOff,
  History,
  Layers,
  LayoutGrid,
  Palette,
  Redo2,
  RotateCcw,
  Sparkles,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import type {
  HistoryCategory,
  HistoryLedger,
} from '../../domain/history-ledger';
import { AdminBadge } from '../../../admin/components/ui/AdminPrimitives';
import { StudioIconButton } from './StudioUiPrimitives';

interface HistoryPanelProps {
  ledger: HistoryLedger;
  noopIds: Set<string>;
  onUndo: () => void;
  onRedo: () => void;
  onJumpTo: (index: number) => void;
  onToggleEntry: (entryId: string) => void;
  onCherryPickEntry: (entryId: string) => void;
  onRemoveEntry: (entryId: string) => void;
  onPruneDisabled: () => void;
  onSelectNode: (nodeId: string) => void;
}

function CategoryIcon({ category }: { category: HistoryCategory }) {
  const cls = 'h-3 w-3 shrink-0';
  switch (category) {
    case 'content':
      return <Type className={cls} />;
    case 'style':
      return <Palette className={cls} />;
    case 'layout':
      return <LayoutGrid className={cls} />;
    case 'motion':
      return <Sparkles className={cls} />;
    case 'structure':
      return <Layers className={cls} />;
  }
}

function formatTime(timestamp: number): string {
  try {
    return new Date(timestamp).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

export function HistoryPanel({
  ledger,
  noopIds,
  onUndo,
  onRedo,
  onJumpTo,
  onToggleEntry,
  onCherryPickEntry,
  onRemoveEntry,
  onPruneDisabled,
  onSelectNode,
}: HistoryPanelProps) {
  const canUndo = ledger.cursor >= 0;
  const canRedo = ledger.cursor < ledger.entries.length - 1;
  const activeCount = ledger.entries
    .slice(0, ledger.cursor + 1)
    .filter((e) => e.enabled).length;
  const skippedCount = ledger.entries.filter((e) => !e.enabled).length;

  const summary =
    ledger.entries.length === 0
      ? 'Sin cambios aún'
      : skippedCount > 0
        ? `${activeCount} activo${activeCount === 1 ? '' : 's'} · ${skippedCount} omitido${skippedCount === 1 ? '' : 's'}`
        : `${activeCount} activo${activeCount === 1 ? '' : 's'} de ${ledger.entries.length}`;

  const reversedEntries = ledger.entries
    .map((entry, idx) => ({ entry, idx }))
    .reverse();

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#0c111a]">
      {/* Header summary & quick actions */}
      <div className="shrink-0 space-y-2 border-b border-[rgba(148,184,224,0.1)] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                ledger.entries.length === 0
                  ? 'bg-[#475569]'
                  : skippedCount > 0
                    ? 'bg-amber-400'
                    : 'bg-teal-400'
              }`}
            />
            <span className="truncate text-[11px] font-medium text-[#cbd5e1]">
              {summary}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            <StudioIconButton
              size="xs"
              disabled={!canUndo}
              onClick={onUndo}
              title="Deshacer (Ctrl+Z)"
              aria-label="Deshacer último paso"
            >
              <Undo2 className="h-3 w-3" />
            </StudioIconButton>
            <StudioIconButton
              size="xs"
              disabled={!canRedo}
              onClick={onRedo}
              title="Rehacer (Ctrl+Shift+Z)"
              aria-label="Rehacer paso"
            >
              <Redo2 className="h-3 w-3" />
            </StudioIconButton>
          </div>
        </div>

        {(skippedCount > 0 || canUndo) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {canUndo && (
              <button
                type="button"
                onClick={() => onJumpTo(-1)}
                title="Volver al estado inicial sin perder el historial"
                className="cursor-pointer rounded-md border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-2 py-0.5 text-[10px] font-medium text-[#67e8f9] hover:bg-[#131b29]"
              >
                Ir a Base
              </button>
            )}
            {skippedCount > 0 && (
              <button
                type="button"
                onClick={onPruneDisabled}
                title="Eliminar definitivamente los pasos omitidos"
                className="cursor-pointer rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-300 hover:bg-rose-500/20"
              >
                Limpiar omitidos ({skippedCount})
              </button>
            )}
          </div>
        )}

        <p className="text-[10px] leading-snug text-[#7c90ad]">
          Clic para viajar a un punto · Omitir salta solo ese paso
        </p>
      </div>

      {/* Scrollable timeline */}
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-2.5">
        {reversedEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[rgba(148,184,224,0.18)] bg-[#090d14]/60 px-4 py-8 text-center">
            <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#131b29] text-[#22d3ee]">
              <History className="h-4 w-4" />
            </div>
            <p className="text-xs font-semibold text-[#eef4ff]">
              Sin cambios todavía
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#7c90ad]">
              Cada edición aparecerá aquí para deshacer, omitir o recuperar.
            </p>
          </div>
        ) : (
          reversedEntries.map(({ entry, idx }) => {
            const isPastOrCurrent = idx <= ledger.cursor;
            const isCurrent = idx === ledger.cursor;
            const isSkipped = isPastOrCurrent && !entry.enabled;
            const isNoop =
              isPastOrCurrent && entry.enabled && noopIds.has(entry.id);
            const isFuture = idx > ledger.cursor;

            const dotCls = isFuture
              ? 'bg-[#475569]'
              : isSkipped
                ? 'bg-rose-400'
                : isNoop
                  ? 'bg-amber-400'
                  : 'bg-teal-400';

            const rowClasses = isCurrent
              ? 'border-[#22d3ee]/45 bg-[#22d3ee]/8'
              : isSkipped
                ? 'border-rose-500/25 bg-rose-950/15 opacity-75'
                : isFuture
                  ? 'border-dashed border-[rgba(148,184,224,0.14)] bg-[#090d14]/40 opacity-60 hover:opacity-90'
                  : 'border-[rgba(148,184,224,0.12)] bg-[#0e141f] hover:border-[rgba(148,184,224,0.26)]';

            return (
              <div
                key={entry.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  onJumpTo(idx);
                  onSelectNode(entry.nodeId);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onJumpTo(idx);
                    onSelectNode(entry.nodeId);
                  }
                }}
                className={`group cursor-pointer rounded-xl border p-2 transition-colors ${rowClasses}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-start gap-2">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dotCls}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#22d3ee]">
                          <CategoryIcon category={entry.category} />
                        </span>
                        <span
                          className={`truncate text-[11px] font-medium text-[#eef4ff] ${
                            isSkipped ? 'line-through opacity-75' : ''
                          }`}
                          title={entry.label}
                        >
                          {entry.label}
                        </span>
                      </div>

                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[9px] text-[#7c90ad]">
                        <span className="max-w-[110px] truncate">
                          {entry.nodeName}
                        </span>
                        {entry.detail && (
                          <>
                            <span>·</span>
                            <span>{entry.detail}</span>
                          </>
                        )}
                        <span>·</span>
                        <span className="tabular-nums">
                          {formatTime(entry.timestamp)}
                        </span>
                      </div>

                      {(isSkipped || isNoop || isFuture || isCurrent) && (
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          {isCurrent && (
                            <AdminBadge tone="cyan" className="px-1.5 py-0 text-[9px]">
                              Actual
                            </AdminBadge>
                          )}
                          {isSkipped && (
                            <AdminBadge tone="rose" className="px-1.5 py-0 text-[9px]">
                              Omitido
                            </AdminBadge>
                          )}
                          {isNoop && (
                            <AdminBadge tone="amber" className="px-1.5 py-0 text-[9px]">
                              Sin efecto
                            </AdminBadge>
                          )}
                          {isFuture && (
                            <AdminBadge tone="neutral" className="px-1.5 py-0 text-[9px]">
                              Deshecho
                            </AdminBadge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Per-step actions */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex shrink-0 items-center gap-0.5"
                  >
                    {isPastOrCurrent ? (
                      <StudioIconButton
                        size="xs"
                        tone={entry.enabled ? 'neutral' : 'cyan'}
                        onClick={() => onToggleEntry(entry.id)}
                        title={
                          entry.enabled
                            ? 'Omitir este paso sin deshacer los siguientes'
                            : 'Reactivar este paso'
                        }
                        aria-label={
                          entry.enabled
                            ? `Omitir ${entry.label}`
                            : `Reactivar ${entry.label}`
                        }
                      >
                        {entry.enabled ? (
                          <EyeOff className="h-3 w-3" />
                        ) : (
                          <RotateCcw className="h-3 w-3" />
                        )}
                      </StudioIconButton>
                    ) : (
                      <StudioIconButton
                        size="xs"
                        tone="cyan"
                        onClick={() => onCherryPickEntry(entry.id)}
                        title="Traer solo este paso"
                        aria-label={`Traer solo ${entry.label}`}
                      >
                        <CornerDownLeft className="h-3 w-3" />
                      </StudioIconButton>
                    )}

                    <StudioIconButton
                      size="xs"
                      tone="danger"
                      onClick={() => onRemoveEntry(entry.id)}
                      title="Quitar este paso del historial"
                      aria-label={`Quitar ${entry.label}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </StudioIconButton>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Base snapshot anchor */}
        <button
          type="button"
          onClick={() => onJumpTo(-1)}
          className={`flex w-full cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors ${
            ledger.cursor === -1
              ? 'border-[#22d3ee]/45 bg-[#22d3ee]/8'
              : 'border-[rgba(148,184,224,0.12)] bg-[#090d14]/70 hover:border-[rgba(148,184,224,0.26)]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              ledger.cursor === -1 ? 'bg-teal-400' : 'bg-[#475569]'
            }`}
          />
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium text-[#eef4ff]">
              Estado inicial (Base)
            </span>
            <span className="block text-[10px] text-[#7c90ad]">
              Punto de partida de esta sesión
            </span>
          </div>
          {ledger.cursor === -1 && (
            <AdminBadge tone="cyan" className="px-1.5 py-0 text-[9px]">
              Actual
            </AdminBadge>
          )}
        </button>
      </div>
    </div>
  );
}
