'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Maximize2 } from 'lucide-react';
import type { ViewportMode } from '../../domain/builder-node.entity';

interface BreakpointPreset {
  width: number;
  label: string;
}

const BREAKPOINT_PRESETS: BreakpointPreset[] = [
  { width: 390, label: 'Móvil' },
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
  effectiveScale?: number;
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
  effectiveScale = 1,
  onWidthChange,
  onHeightChange,
  showBoxOverlay,
  onToggleBoxOverlay,
}: ViewportRulerProps) {
  const [draftWidth, setDraftWidth] = useState<string | null>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const widthInputRef = useRef<HTMLInputElement | null>(null);

  const safeWidth = Math.max(MIN_VIEWPORT_WIDTH, Math.round(activeWidth || 1280));
  const rulerSpan = Math.max(
    MIN_VIEWPORT_WIDTH,
    Math.min(MAX_VIEWPORT_WIDTH, safeWidth)
  );
  const scalePct = Math.round(effectiveScale * 100);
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
      ? 'Móvil'
      : viewport === 'tablet'
        ? 'Tablet'
        : 'Desktop';
  const vpDotCls =
    viewport === 'mobile'
      ? 'bg-rose-400'
      : viewport === 'tablet'
        ? 'bg-[#22d3ee]'
        : 'bg-teal-400';

  return (
    <div className="shrink-0 select-none">
      {/* Sleek single-row 36px viewport bar */}
      <div className="flex min-h-[36px] flex-wrap items-center justify-between gap-2 border-b border-[rgba(148,184,224,0.1)] bg-[#0c111a]/92 px-3 py-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#cbd5e1]">
            <span className={`h-1.5 w-1.5 rounded-full ${vpDotCls}`} />
            <span>{vpLabel}</span>
          </span>

          <span
            className="h-3.5 w-px bg-[rgba(148,184,224,0.14)]"
            aria-hidden="true"
          />

          <div
            onPointerDown={handleWidthScrub}
            title="Arrastra arriba/abajo · Flechas (Shift ±10) · Escribe ancho en px"
            className={`inline-flex cursor-ns-resize touch-none items-center gap-0.5 rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-medium ${
              scrubbing
                ? 'border-[#22d3ee]/50 bg-[#22d3ee]/12 text-[#67e8f9]'
                : 'border-[rgba(148,184,224,0.12)] bg-[#090d14] text-[#67e8f9]'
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
                  e.preventDefault();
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
              className="w-10 bg-transparent text-right font-mono text-[11px] text-[#67e8f9] outline-none tabular-nums"
            />
            <span className="text-[9px] text-[#7c90ad]">px</span>
          </div>

          <span className="font-mono text-[10px] text-[#64748b]">×</span>

          {viewportHeight !== null ? (
            <button
              type="button"
              onClick={() => onHeightChange(null)}
              title="Restablecer altura automática"
              className="cursor-pointer rounded px-1 font-mono text-[10px] text-[#cbd5e1] hover:bg-[#131b29] hover:text-[#67e8f9]"
            >
              {viewportHeight}px ↺
            </button>
          ) : (
            <span className="font-mono text-[10px] text-[#7c90ad]">Auto</span>
          )}
        </div>

        {/* Breakpoint quick pills */}
        <div className="hidden items-center gap-0.5 md:flex">
          {BREAKPOINT_PRESETS.map((bp) => {
            const isMatch = !isFluid && Math.abs(safeWidth - bp.width) <= 4;
            return (
              <button
                key={bp.width}
                type="button"
                onClick={() => onWidthChange(bp.width)}
                title={`${bp.label} (${bp.width}px)`}
                className={`cursor-pointer rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums transition-colors ${
                  isMatch
                    ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                    : 'border-transparent text-[#8ea1bd] hover:bg-[#131b29] hover:text-[#eef4ff]'
                }`}
              >
                {bp.width}
              </button>
            );
          })}
        </div>

        {/* Fluid 100% + Box overlay */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onWidthChange(null)}
            title="Usar ancho fluido 100%"
            aria-pressed={isFluid}
            className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border px-2 font-mono text-[10px] font-medium transition-colors ${
              isFluid
                ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                : 'border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#8ea1bd] hover:text-[#eef4ff]'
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
            className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border px-2 text-[10px] font-medium transition-colors ${
              showBoxOverlay
                ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                : 'border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#8ea1bd] hover:text-[#eef4ff]'
            }`}
          >
            {showBoxOverlay ? (
              <Eye className="h-3 w-3" />
            ) : (
              <EyeOff className="h-3 w-3" />
            )}
            <span>Box</span>
          </button>
        </div>
      </div>

      {/* Compact graduated pixel ruler integrated above canvas frame */}
      <div className="flex w-full justify-center px-3 pt-2.5 sm:px-5">
        <div
          onClick={handleRulerClick}
          title="Haz clic en la regla para ajustar el ancho exacto del viewport"
          style={{
            width: isFluid
              ? '100%'
              : `${Math.round(safeWidth * effectiveScale)}px`,
            maxWidth: '100%',
          }}
          className="relative h-5 cursor-crosshair overflow-hidden rounded-t-lg border border-b-0 border-[rgba(148,184,224,0.16)] bg-[#0c111a]/95"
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
                {isMajor && px < rulerSpan - 56 && (
                  <span className="mb-0.5 pl-0.5 font-mono text-[8px] font-medium leading-none text-[#7c90ad]">
                    {px}
                  </span>
                )}
                <span
                  className={`block w-px ${
                    isMajor
                      ? 'h-2 bg-[#22d3ee]/60'
                      : isMedium
                        ? 'h-1.5 bg-[#64748b]/50'
                        : 'h-1 bg-[#334155]/60'
                  }`}
                />
              </div>
            );
          })}

          <div
            className="pointer-events-none absolute top-0 right-0 bottom-0 flex items-center gap-1 bg-gradient-to-l from-[#22d3ee]/15 to-transparent pr-1"
            aria-hidden="true"
          >
            {effectiveScale < 0.99 && (
              <span className="rounded border border-[rgba(148,184,224,0.22)] bg-[#090d14]/90 px-1 font-mono text-[8px] font-semibold text-[#94a3b8] tabular-nums">
                {scalePct}%
              </span>
            )}
            <span className="rounded border border-[#22d3ee]/30 bg-[#090d14]/90 px-1 font-mono text-[8px] font-semibold text-[#67e8f9] tabular-nums">
              {safeWidth}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
