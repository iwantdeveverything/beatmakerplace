'use client';

import React, { useRef, useState } from 'react';
import {
  GripHorizontal,
  LayoutGrid,
  Minus,
  PanelLeftClose,
  PanelRightClose,
  PictureInPicture2,
  Pin,
  Sliders,
} from 'lucide-react';
import { HwLed } from '../../../../components/hardware';
import {
  BubblePos,
  FloatingRect,
  PanelMode,
  PanelSide,
  StudioPanelState,
  clampBubblePos,
  clampDockedWidth,
  clampFloatingRect,
} from './panel-layout';

interface StudioDockPanelProps {
  side: PanelSide;
  title: string;
  state: StudioPanelState;
  zIndex: number;
  onFocus: () => void;
  onModeChange: (mode: PanelMode) => void;
  onMinimize: () => void;
  onRestore: () => void;
  onDockedWidthChange: (width: number) => void;
  onFloatRectChange: (rect: FloatingRect) => void;
  onBubblePosChange: (pos: BubblePos) => void;
  onResetWidth: () => void;
  children: React.ReactNode;
}

export function StudioDockPanel({
  side,
  title,
  state,
  zIndex,
  onFocus,
  onModeChange,
  onMinimize,
  onRestore,
  onDockedWidthChange,
  onFloatRectChange,
  onBubblePosChange,
  onResetWidth,
  children,
}: StudioDockPanelProps) {
  const [dragging, setDragging] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  const startPointerSession = (
    e: React.PointerEvent,
    onMove: (dx: number, dy: number) => void,
    onEnd?: (movedDist: number, cancelled: boolean) => void
  ) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    cleanupRef.current?.();

    const startX = e.clientX;
    const startY = e.clientY;
    let lastDx = 0;
    let lastDy = 0;
    let finished = false;
    const prevUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';
    setDragging(true);

    const handleMove = (ev: PointerEvent) => {
      lastDx = ev.clientX - startX;
      lastDy = ev.clientY - startY;
      onMove(lastDx, lastDy);
    };

    const stop = (cancelled: boolean) => {
      if (finished) return;
      finished = true;
      document.body.style.userSelect = prevUserSelect;
      setDragging(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
      cleanupRef.current = null;
      onEnd?.(Math.hypot(lastDx, lastDy), cancelled);
    };

    const handleUp = () => stop(false);
    const handleCancel = () => stop(true);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    cleanupRef.current = () => stop(true);
  };

  if (state.mode === 'hidden') {
    const BubbleIcon = side === 'left' ? LayoutGrid : Sliders;
    const handleBubblePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      const base = state.bubblePos;
      startPointerSession(
        e,
        (dx, dy) => {
          onBubblePosChange(
            clampBubblePos(
              { x: base.x + dx, y: base.y + dy },
              window.innerWidth,
              window.innerHeight
            )
          );
        },
        (movedDist, cancelled) => {
          if (!cancelled && movedDist < 5) {
            onRestore();
          }
        }
      );
    };

    return (
      <button
        type="button"
        onPointerDown={handleBubblePointerDown}
        onClick={(e) => {
          // Pointer clicks/drags are handled on pointerup; e.detail === 0 handles keyboard Enter/Space.
          if (e.detail === 0) onRestore();
        }}
        style={{ position: 'fixed', left: state.bubblePos.x, top: state.bubblePos.y }}
        title={`${title} · Clic para restaurar · Arrastra para mover`}
        aria-label={`Restaurar panel ${title}`}
        className="hw-key fixed z-40 flex h-12 w-12 cursor-grab touch-none items-center justify-center rounded-full border-[rgba(34,211,238,0.55)] shadow-[0_12px_32px_rgba(0,0,0,0.8),0_0_20px_-4px_rgba(34,211,238,0.45)] active:cursor-grabbing"
      >
        <BubbleIcon className="h-5 w-5 text-[var(--hw-accent)]" />
        <span className="pointer-events-none absolute top-1.5 right-1.5">
          <HwLed
            state={state.previousMode === 'floating' ? 'ok' : 'on'}
            size="sm"
            pulse
          />
        </span>
      </button>
    );
  }

  const CloseIcon = side === 'left' ? PanelLeftClose : PanelRightClose;

  if (state.mode === 'floating') {
    const { x, y, width, height } = state.floatRect;

    const handleDragTitle = (e: React.PointerEvent) => {
      onFocus();
      const base = state.floatRect;
      startPointerSession(e, (dx, dy) => {
        onFloatRectChange(
          clampFloatingRect(
            { ...base, x: base.x + dx, y: base.y + dy },
            window.innerWidth,
            window.innerHeight
          )
        );
      });
    };

    const handleResizeRight = (e: React.PointerEvent) => {
      onFocus();
      const base = state.floatRect;
      startPointerSession(e, (dx) => {
        onFloatRectChange(
          clampFloatingRect(
            { ...base, width: base.width + dx },
            window.innerWidth,
            window.innerHeight
          )
        );
      });
    };

    const handleResizeBottom = (e: React.PointerEvent) => {
      onFocus();
      const base = state.floatRect;
      startPointerSession(e, (_dx, dy) => {
        onFloatRectChange(
          clampFloatingRect(
            { ...base, height: base.height + dy },
            window.innerWidth,
            window.innerHeight
          )
        );
      });
    };

    const handleResizeCorner = (e: React.PointerEvent) => {
      onFocus();
      const base = state.floatRect;
      startPointerSession(e, (dx, dy) => {
        onFloatRectChange(
          clampFloatingRect(
            { ...base, width: base.width + dx, height: base.height + dy },
            window.innerWidth,
            window.innerHeight
          )
        );
      });
    };

    return (
      <aside
        onPointerDown={onFocus}
        style={{ left: x, top: y, width, height, zIndex }}
        className="fixed flex flex-col overflow-hidden rounded-2xl border border-[rgba(34,211,238,0.45)] bg-[#0c111a]/95 shadow-[0_24px_64px_rgba(0,0,0,0.85),0_0_24px_-8px_rgba(34,211,238,0.35)] backdrop-blur-xl"
        aria-label={`Panel flotante ${title}`}
      >
        <div className="hw-trim h-0.5 w-full shrink-0" aria-hidden="true" />
        <div
          onPointerDown={handleDragTitle}
          onDoubleClick={onMinimize}
          title="Arrastra para mover · Doble clic para minimizar a bolita"
          className="flex shrink-0 cursor-grab items-center justify-between gap-2 border-b border-[var(--hw-bezel)] bg-[linear-gradient(180deg,#1a2230_0%,#111621_100%)] px-2.5 py-1.5 active:cursor-grabbing"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-[var(--hw-accent)]" />
            <span className="hw-label-silk truncate text-[10px] font-bold text-[var(--hw-ink)]">
              {title}
            </span>
          </div>
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1"
          >
            <button
              type="button"
              onClick={onMinimize}
              title="Minimizar a bolita"
              aria-label={`Minimizar panel ${title}`}
              className="hw-key flex h-6 w-6 items-center justify-center rounded-md text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
            >
              <Minus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onModeChange('docked')}
              title="Acoplar panel"
              aria-label={`Acoplar panel ${title}`}
              className="hw-key flex h-6 w-6 items-center justify-center rounded-md text-[var(--hw-accent)]"
            >
              <Pin className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={onMinimize}
              title="Ocultar panel"
              aria-label={`Ocultar panel ${title}`}
              className="hw-key flex h-6 w-6 items-center justify-center rounded-md text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
            >
              <CloseIcon className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>

        {/* Right resize handle */}
        <div
          onPointerDown={handleResizeRight}
          role="separator"
          aria-orientation="vertical"
          aria-label={`Redimensionar ancho de ${title}`}
          className={`absolute top-8 right-0 bottom-3 w-1 cursor-ew-resize transition-colors ${
            dragging ? 'bg-cyan-400/60' : 'hover:bg-cyan-400/40'
          }`}
        />
        {/* Bottom resize handle */}
        <div
          onPointerDown={handleResizeBottom}
          role="separator"
          aria-orientation="horizontal"
          aria-label={`Redimensionar alto de ${title}`}
          className={`absolute right-3 bottom-0 left-2 h-1.5 cursor-ns-resize transition-colors ${
            dragging ? 'bg-cyan-400/60' : 'hover:bg-cyan-400/40'
          }`}
        />
        {/* Bottom-right corner resize grip */}
        <div
          onPointerDown={handleResizeCorner}
          title="Redimensionar panel"
          aria-label={`Redimensionar esquina de ${title}`}
          className="absolute right-0 bottom-0 h-3.5 w-3.5 cursor-nwse-resize rounded-br-2xl bg-[linear-gradient(135deg,transparent_45%,rgba(34,211,238,0.65)_46%,rgba(34,211,238,0.65)_60%,transparent_61%,transparent_75%,rgba(34,211,238,0.85)_76%)]"
        />
      </aside>
    );
  }

  // Docked mode
  const handleResizeDocked = (e: React.PointerEvent) => {
    const baseWidth = state.dockedWidth;
    startPointerSession(e, (dx) => {
      const nextWidth = side === 'left' ? baseWidth + dx : baseWidth - dx;
      onDockedWidthChange(clampDockedWidth(side, nextWidth));
    });
  };

  return (
    <aside
      style={{ width: state.dockedWidth }}
      className={`relative flex shrink-0 flex-col bg-[#0c111a] ${
        side === 'left'
          ? 'border-r border-[var(--hw-bezel)]'
          : 'border-l border-[var(--hw-bezel)]'
      }`}
      aria-label={`Panel ${title}`}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--hw-bezel)] bg-[#0f1520] px-2.5 py-1">
        <span className="hw-label-silk truncate text-[9px] font-bold text-[var(--hw-ink-muted)]">
          {title}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onModeChange('floating')}
            title="Hacer flotante"
            aria-label={`Hacer flotante panel ${title}`}
            className="hw-key flex h-5 w-5 items-center justify-center rounded text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
          >
            <PictureInPicture2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={onMinimize}
            title="Ocultar panel"
            aria-label={`Ocultar panel ${title}`}
            className="hw-key flex h-5 w-5 items-center justify-center rounded text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
          >
            <CloseIcon className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {children}
      </div>

      {/* Interactive vertical resize sash */}
      <div
        onPointerDown={handleResizeDocked}
        onDoubleClick={onResetWidth}
        role="separator"
        aria-orientation="vertical"
        aria-label={`Redimensionar panel ${title} (doble clic para restablecer)`}
        title="Arrastra para redimensionar · Doble clic para restablecer"
        className={`group absolute top-0 bottom-0 z-20 w-1.5 cursor-col-resize transition-colors ${
          side === 'left' ? '-right-[3px]' : '-left-[3px]'
        } ${dragging ? 'bg-cyan-400/75' : 'hover:bg-cyan-400/45'}`}
      />
    </aside>
  );
}
