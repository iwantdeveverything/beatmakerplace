'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Maximize2 } from 'lucide-react';
import type { ViewportMode } from '../../domain/builder-node.entity';
import { HwLed } from '../../../../components/hardware';

interface BreakpointPreset {
  width: number;
  label: string;
}

const BREAKPOINT_PRESETS: BreakpointPreset[] = [
  { width: 320, label: 'Móvil S' },
  { width: 390, label: 'Móvil' },
  { width: 480, label: 'Móvil L' },
  { width: 640, label: 'sm' },
  { width: 768, label: 'Tablet' },
  { width: 1024, label: 'Laptop' },
  { width: 1280, label: 'Desktop' },
  { width: 1440, label: 'Wide' },
];

export const MIN_VIEWPORT_WIDTH = 320;
export const MAX_VIEWPORT_WIDTH = 1920;

interface ViewportRulerProps {
  viewport: ViewportMode;
  activeWidth: number;
  isFluid: boolean;
  viewportHeight: number | null;
  onWidthChange: (width: number | null) => void;
  onHeightChange: (height: number | null) => void;
  showBoxOverlay: boolean;
  onToggleBoxOverlay: () => void;
}

function clampViewportWidth(width: number): number {
  return Math.round(
    Math.max(MIN_VIEWPORT_WIDTH, Math.min(MAX_VIEWPORT_WIDTH, width))
  );
}

export function ViewportRuler({
  viewport,
  activeWidth,
  isFluid,
  viewportHeight,
  onWidthChange,
  onHeightChange,
  showBoxOverlay,
  onToggleBoxOverlay,
}: ViewportRulerProps) {
  const [draftWidth, setDraftWidth] = useState<string | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const widthInputRef = useRef<HTMLInputElement | null>(null);

  const safeWidth = Math.max(MIN_VIEWPORT_WIDTH, Math.round(activeWidth || 1280));
  const rulerSpan = Math.max(640, Math.min(MAX_VIEWPORT_WIDTH, safeWidth));
  const ticks = useMemo(() => {
    const list: number[] = [];
    for (let px = 0; px <= rulerSpan; px += 10) {
      list.push(px);
    }
    return list;
  }, [rulerSpan]);

  const handleWidthScrub = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const base = safeWidth;
    let moved = false;

    const prevCursor = document.body.style.cursor;
    const prevSelect = document.body.style.userSelect;
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';

    const onMove = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 4) {
        return;
      }
      if (!moved) {
        moved = true;
        setScrubbing(true);
      }
      const dy = startY - ev.clientY;
      const mult = ev.shiftKey ? 4 : ev.altKey ? 0.5 : 1;
      onWidthChange(clampViewportWidth(base + dy * mult));
    };

    const onEnd = () => {
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevSelect;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      setScrubbing(false);
      if (!moved) {
        widthInputRef.current?.focus();
        widthInputRef.current?.select();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  };

  const commitWidthDraft = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      onWidthChange(null);
      return;
    }
    const parsed = Number(trimmed.replace(/px$/i, ''));
    if (Number.isFinite(parsed)) {
      onWidthChange(clampViewportWidth(parsed));
    }
  };

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (e.clientX - rect.left) / rect.width;
    const clickedPx = ratio * rulerSpan;
    onWidthChange(clampViewportWidth(clickedPx));
  };

  const vpLabel =
    viewport === 'mobile'
      ? 'MÓVIL'
      : viewport === 'tablet'
        ? 'TABLET'
        : 'DESKTOP';
  const vpLed =
    viewport === 'mobile' ? 'rec' : viewport === 'tablet' ? 'on' : 'ok';

  return (
    <div className="mb-2.5 shrink-0 space-y-1.5 select-none">
      {/* Row 1: OLED Dimensions Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="hw-well inline-flex flex-wrap items-center gap-2 rounded-xl border border-[var(--hw-bezel)] px-2.5 py-1">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-[var(--hw-ink)]">
            <HwLed state={vpLed} size="sm" />
            <span>{vpLabel}</span>
          </span>

          <span className="h-3.5 w-px bg-[var(--hw-bezel)]" aria-hidden="true" />

          {/* Width scrub/input */}
          <div
            onPointerDown={handleWidthScrub}
            title="Arrastra arriba/abajo · Flechas (Shift ±10) · Escribe ancho en px"
            className={`inline-flex cursor-ns-resize touch-none items-center gap-0.5 rounded px-1 py-0.5 font-mono text-[11px] font-bold ${
              scrubbing
                ? 'bg-cyan-500/20 text-[var(--hw-accent)]'
                : 'text-[var(--hw-accent)]'
            }`}
          >
            <input
              ref={widthInputRef}
              type="text"
              inputMode="numeric"
              aria-label="Ancho del viewport en píxeles"
              value={draftWidth !== null ? draftWidth : String(safeWidth)}
              onPointerDown={(e) => {
                if (document.activeElement === e.currentTarget) {
                  e.stopPropagation();
                }
              }}
              onFocus={() => setDraftWidth(String(safeWidth))}
              onChange={(e) => setDraftWidth(e.target.value)}
              onBlur={() => {
                if (draftWidth !== null) {
                  commitWidthDraft(draftWidth);
                  setDraftWidth(null);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                  e.preventDefault();
                  const step = e.shiftKey ? 10 : e.altKey ? 0.5 : 1;
                  const dir = e.key === 'ArrowUp' ? 1 : -1;
                  setDraftWidth(null);
                  onWidthChange(clampViewportWidth(safeWidth + dir * step));
                } else if (e.key === 'Enter') {
                  if (draftWidth !== null) {
                    commitWidthDraft(draftWidth);
                    setDraftWidth(null);
                  }
                  widthInputRef.current?.blur();
                } else if (e.key === 'Escape') {
                  setDraftWidth(null);
                  widthInputRef.current?.blur();
                }
              }}
              className="w-11 bg-transparent text-right font-mono text-[11px] font-bold text-[var(--hw-accent)] outline-none"
            />
            <span className="text-[9px] text-[var(--hw-ink-muted)]">px</span>
          </div>

          <span className="font-mono text-[10px] text-[var(--hw-ink-muted)]">×</span>

          {/* Height readout/reset */}
          {viewportHeight !== null ? (
            <button
              type="button"
              onClick={() => onHeightChange(null)}
              title="Restablecer altura automática"
              className="rounded px-1 font-mono text-[10px] font-bold text-[var(--hw-ink)] hover:bg-white/10 hover:text-[var(--hw-accent)]"
            >
              {viewportHeight}px ↺
            </button>
          ) : (
            <span className="font-mono text-[10px] text-[var(--hw-ink-muted)]">
              Auto
            </span>
          )}

          <button
            type="button"
            onClick={() => onWidthChange(null)}
            title="Usar ancho fluido 100%"
            aria-pressed={isFluid}
            className={`hw-key inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
              isFluid
                ? 'is-down border-[rgba(34,211,238,0.6)] text-[var(--hw-accent)]'
                : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
            }`}
          >
            <Maximize2 className="h-2.5 w-2.5" />
            <span>100%</span>
          </button>

          <button
            type="button"
            onClick={onToggleBoxOverlay}
            aria-pressed={showBoxOverlay}
            title="Mostrar/ocultar visor de margins y paddings del elemento seleccionado"
            className={`hw-key inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
              showBoxOverlay
                ? 'is-down border-[rgba(34,211,238,0.6)] text-[var(--hw-accent)]'
                : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]'
            }`}
          >
            {showBoxOverlay ? (
              <Eye className="h-2.5 w-2.5" />
            ) : (
              <EyeOff className="h-2.5 w-2.5" />
            )}
            <span>Box</span>
          </button>
        </div>
      </div>

      {/* Row 2: Chrome DevTools Breakpoint Strip */}
      <div className="flex flex-wrap items-center justify-center gap-1 px-2">
        {BREAKPOINT_PRESETS.map((bp) => {
          const isMatch = !isFluid && Math.abs(safeWidth - bp.width) <= 4;
          return (
            <button
              key={bp.width}
              type="button"
              onClick={() => onWidthChange(bp.width)}
              title={`${bp.label} (${bp.width}px)`}
              className={`hw-key rounded px-1.5 py-0.5 font-mono text-[9px] font-bold transition ${
                isMatch
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
              }`}
            >
              {bp.width}
              <span className="ml-1 hidden opacity-65 xl:inline">
                {bp.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Graduated Pixel Ruler */}
      <div className="flex w-full justify-center px-1">
        <div
          onClick={handleRulerClick}
          title="Haz clic en la regla para ajustar el ancho exacto del viewport"
          style={{ width: isFluid ? '100%' : `${rulerSpan}px`, maxWidth: '100%' }}
          className="relative h-6 cursor-crosshair overflow-hidden rounded-t-lg border border-b-0 border-[var(--hw-bezel)] bg-[#0a0f18]/95"
        >
          {ticks.map((px) => {
            const leftPct = (px / rulerSpan) * 100;
            const isMajor = px % 100 === 0;
            const isMedium = !isMajor && px % 50 === 0;
            return (
              <div
                key={px}
                style={{ left: `${leftPct}%` }}
                className="pointer-events-none absolute bottom-0 flex flex-col items-start"
              >
                {isMajor && px < rulerSpan - 24 && (
                  <span className="mb-0.5 pl-0.5 font-mono text-[8px] font-bold leading-none text-[var(--hw-ink-muted)]">
                    {px}
                  </span>
                )}
                <span
                  className={`block w-px ${
                    isMajor
                      ? 'h-2.5 bg-cyan-400/70'
                      : isMedium
                        ? 'h-2 bg-slate-400/50'
                        : 'h-1 bg-slate-600/45'
                  }`}
                />
              </div>
            );
          })}

          {/* Current width right-edge marker */}
          <div
            className="pointer-events-none absolute top-0 right-0 bottom-0 flex items-center bg-gradient-to-l from-cyan-500/25 to-transparent pr-1"
            aria-hidden="true"
          >
            <span className="rounded bg-[#071924]/90 px-1 font-mono text-[8px] font-black text-[var(--hw-accent)] border border-cyan-400/45">
              {safeWidth}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
