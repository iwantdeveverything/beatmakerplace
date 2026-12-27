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
import { HwLed } from '../../../../components/hardware';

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
      ? 'Sin modificaciones aún'
      : skippedCount > 0
        ? `${activeCount} activo${activeCount === 1 ? '' : 's'} · ${skippedCount} omitido${skippedCount === 1 ? '' : 's'}`
        : `${activeCount} activo${activeCount === 1 ? '' : 's'} de ${ledger.entries.length}`;

  const reversedEntries = ledger.entries
    .map((entry, idx) => ({ entry, idx }))
    .reverse();

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header summary & quick actions */}
      <div className="shrink-0 space-y-2 border-b border-[var(--hw-bezel)] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <HwLed
              state={
                ledger.entries.length === 0
                  ? 'off'
                  : skippedCount > 0
                    ? 'on'
                    : 'ok'
              }
              size="sm"
            />
            <span className="truncate font-mono text-[10px] font-bold text-[var(--hw-ink)]">
              {summary}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              title="Deshacer (Ctrl+Z)"
              aria-label="Deshacer último paso"
              className="hw-key flex h-6 w-6 items-center justify-center rounded-md text-[var(--hw-ink-muted)] disabled:opacity-35"
            >
              <Undo2 className="h-3 w-3" />
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              title="Rehacer (Ctrl+Shift+Z)"
              aria-label="Rehacer paso"
              className="hw-key flex h-6 w-6 items-center justify-center rounded-md text-[var(--hw-ink-muted)] disabled:opacity-35"
            >
              <Redo2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {(skippedCount > 0 || canUndo) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {canUndo && (
              <button
                type="button"
                onClick={() => onJumpTo(-1)}
                title="Volver al estado inicial sin perder el historial"
                className="hw-key rounded-md px-2 py-0.5 font-mono text-[9px] font-bold text-[var(--hw-accent)]"
              >
                Ir a Base
              </button>
            )}
            {skippedCount > 0 && (
              <button
                type="button"
                onClick={onPruneDisabled}
                title="Eliminar definitivamente los pasos omitidos"
                className="hw-key rounded-md px-2 py-0.5 font-mono text-[9px] font-bold text-rose-300"
              >
                Limpiar omitidos ({skippedCount})
              </button>
            )}
          </div>
        )}

        <p className="text-[10px] leading-snug text-[var(--hw-ink-muted)]">
          Clic para viajar a un punto · Omitir para saltar solo ese paso
        </p>
      </div>

      {/* Scrollable timeline */}
      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-2.5">
        {reversedEntries.length === 0 ? (
          <div className="hw-well flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--hw-bezel)] px-4 py-8 text-center">
            <History className="mb-2 h-6 w-6 text-[var(--hw-accent)] opacity-70" />
            <p className="text-xs font-bold text-[var(--hw-ink)]">
              Sin cambios todavía
            </p>
            <p className="mt-1 text-[11px] text-[var(--hw-ink-muted)]">
              Cada edición de texto, estilo, layout o bloque aparecerá aquí para
              deshacer, omitir o recuperar de forma puntual.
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

            const ledState = isFuture
              ? 'off'
              : isSkipped
                ? 'rec'
                : isNoop
                  ? 'on'
                  : 'ok';

            const rowClasses = isCurrent
              ? 'border-[rgba(34,211,238,0.75)] bg-cyan-500/12 shadow-[0_0_16px_-6px_rgba(34,211,238,0.45)]'
              : isSkipped
                ? 'border-rose-500/35 bg-rose-950/20 opacity-70'
                : isFuture
                  ? 'border-dashed border-[var(--hw-bezel)] bg-[var(--hw-well)]/50 opacity-60 hover:opacity-90'
                  : 'border-[var(--hw-bezel)] bg-[var(--hw-well)] hover:border-[rgba(34,211,238,0.4)]';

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
                className={`group cursor-pointer rounded-xl border p-2 transition ${rowClasses}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-start gap-2">
                    <span className="mt-1 shrink-0">
                      <HwLed state={ledState} size="sm" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[var(--hw-accent)]">
                          <CategoryIcon category={entry.category} />
                        </span>
                        <span
                          className={`truncate text-[11px] font-bold text-[var(--hw-ink)] ${
                            isSkipped ? 'line-through opacity-75' : ''
                          }`}
                          title={entry.label}
                        >
                          {entry.label}
                        </span>
                      </div>

                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono text-[9px] text-[var(--hw-ink-muted)]">
                        <span className="truncate max-w-[110px]">
                          {entry.nodeName}
                        </span>
                        {entry.detail && (
                          <>
                            <span>·</span>
                            <span>{entry.detail}</span>
                          </>
                        )}
                        <span>·</span>
                        <span>{formatTime(entry.timestamp)}</span>
                      </div>

                      {(isSkipped || isNoop || isFuture || isCurrent) && (
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          {isCurrent && (
                            <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[var(--hw-accent)]">
                              Actual
                            </span>
                          )}
                          {isSkipped && (
                            <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-rose-300">
                              Omitido
                            </span>
                          )}
                          {isNoop && (
                            <span
                              title="El elemento destino fue omitido o eliminado en un paso previo"
                              className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-300"
                            >
                              Sin efecto
                            </span>
                          )}
                          {isFuture && (
                            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[var(--hw-ink-muted)]">
                              Deshecho
                            </span>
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
                      <button
                        type="button"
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
                        className={`hw-key flex h-6 w-6 items-center justify-center rounded-md ${
                          entry.enabled
                            ? 'text-[var(--hw-ink-muted)] hover:text-amber-300'
                            : 'border-[rgba(34,211,238,0.5)] text-[var(--hw-accent)]'
                        }`}
                      >
                        {entry.enabled ? (
                          <EyeOff className="h-3 w-3" />
                        ) : (
                          <RotateCcw className="h-3 w-3" />
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCherryPickEntry(entry.id)}
                        title="Traer solo este paso (saltar los anteriores)"
                        aria-label={`Traer solo ${entry.label}`}
                        className="hw-key flex h-6 w-6 items-center justify-center rounded-md text-[var(--hw-accent)] hover:border-[rgba(34,211,238,0.7)]"
                      >
                        <CornerDownLeft className="h-3 w-3" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveEntry(entry.id)}
                      title="Quitar este paso del historial"
                      aria-label={`Quitar ${entry.label}`}
                      className="hw-key flex h-6 w-6 items-center justify-center rounded-md text-[var(--hw-ink-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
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
          className={`flex w-full items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
            ledger.cursor === -1
              ? 'border-[rgba(34,211,238,0.75)] bg-cyan-500/12'
              : 'border-[var(--hw-bezel)] bg-[var(--hw-well)]/70 hover:border-[rgba(34,211,238,0.4)]'
          }`}
        >
          <HwLed state={ledger.cursor === -1 ? 'ok' : 'off'} size="sm" />
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold text-[var(--hw-ink)]">
              Estado inicial (Base)
            </span>
            <span className="block font-mono text-[9px] text-[var(--hw-ink-muted)]">
              Punto de partida de esta sesión
            </span>
          </div>
          {ledger.cursor === -1 && (
            <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[var(--hw-accent)]">
              Actual
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
