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
import { StudioIconButton } from './StudioUiPrimitives';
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
    const handleBubblePointerDown = (
      e: React.PointerEvent<HTMLButtonElement>
    ) => {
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
          if (e.detail === 0) onRestore();
        }}
        style={{
          position: 'fixed',
          left: state.bubblePos.x,
          top: state.bubblePos.y,
        }}
        title={`${title} · Clic para restaurar · Arrastra para mover`}
        aria-label={`Restaurar panel ${title}`}
        className="fixed z-40 flex h-11 w-11 cursor-grab touch-none items-center justify-center rounded-full border border-[#22d3ee]/40 bg-[#0e141f] text-[#22d3ee] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-colors hover:border-[#22d3ee]/70 hover:bg-[#131b29] active:cursor-grabbing"
      >
        <BubbleIcon className="h-4.5 w-4.5" />
        <span
          className={`pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-full ${
            state.previousMode === 'floating' ? 'bg-teal-400' : 'bg-[#22d3ee]'
          }`}
        />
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
        className="fixed flex flex-col overflow-hidden rounded-2xl border border-[rgba(148,184,224,0.2)] bg-[#0e141f]/96 shadow-[0_24px_64px_rgba(0,0,0,0.75)] backdrop-blur-xl"
        aria-label={`Panel flotante ${title}`}
      >
        <div
          onPointerDown={handleDragTitle}
          onDoubleClick={onMinimize}
          title="Arrastra para mover · Doble clic para minimizar"
          className="flex shrink-0 cursor-grab items-center justify-between gap-2 border-b border-[rgba(148,184,224,0.12)] bg-[#0c111a] px-3 py-1.5 active:cursor-grabbing"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <GripHorizontal className="h-3.5 w-3.5 shrink-0 text-[#7c90ad]" />
            <span className="truncate text-[11px] font-semibold text-[#cbd5e1]">
              {title}
            </span>
          </div>
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            className="flex items-center gap-0.5"
          >
            <StudioIconButton
              size="xs"
              onClick={onMinimize}
              title="Minimizar"
              aria-label={`Minimizar panel ${title}`}
            >
              <Minus className="h-3 w-3" />
            </StudioIconButton>
            <StudioIconButton
              size="xs"
              active
              onClick={() => onModeChange('docked')}
              title="Acoplar panel"
              aria-label={`Acoplar panel ${title}`}
            >
              <Pin className="h-3 w-3" />
            </StudioIconButton>
            <StudioIconButton
              size="xs"
              onClick={onMinimize}
              title="Ocultar panel"
              aria-label={`Ocultar panel ${title}`}
            >
              <CloseIcon className="h-3 w-3" />
            </StudioIconButton>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </div>

        {/* Right resize handle */}
        <div
          onPointerDown={handleResizeRight}
          role="separator"
          aria-orientation="vertical"
          aria-label={`Redimensionar ancho de ${title}`}
          className={`absolute top-8 right-0 bottom-3 w-1 cursor-ew-resize transition-colors ${
            dragging ? 'bg-[#22d3ee]/60' : 'hover:bg-[#22d3ee]/40'
          }`}
        />
        {/* Bottom resize handle */}
        <div
          onPointerDown={handleResizeBottom}
          role="separator"
          aria-orientation="horizontal"
          aria-label={`Redimensionar alto de ${title}`}
          className={`absolute right-3 bottom-0 left-2 h-1.5 cursor-ns-resize transition-colors ${
            dragging ? 'bg-[#22d3ee]/60' : 'hover:bg-[#22d3ee]/40'
          }`}
        />
        {/* Bottom-right corner resize grip */}
        <div
          onPointerDown={handleResizeCorner}
          title="Redimensionar panel"
          aria-label={`Redimensionar esquina de ${title}`}
          className="absolute right-0 bottom-0 h-3.5 w-3.5 cursor-nwse-resize rounded-br-2xl bg-[linear-gradient(135deg,transparent_48%,rgba(148,184,224,0.45)_50%,transparent_54%,transparent_72%,rgba(34,211,238,0.75)_74%)]"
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
          ? 'border-r border-[rgba(148,184,224,0.12)]'
          : 'border-l border-[rgba(148,184,224,0.12)]'
      }`}
      aria-label={`Panel ${title}`}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[rgba(148,184,224,0.1)] px-3 py-1.5">
        <span className="truncate text-[10px] font-semibold tracking-wider text-[#7c90ad] uppercase">
          {title}
        </span>
        <div className="flex items-center gap-0.5">
          <StudioIconButton
            size="xs"
            onClick={() => onModeChange('floating')}
            title="Hacer flotante"
            aria-label={`Hacer flotante panel ${title}`}
          >
            <PictureInPicture2 className="h-3 w-3" />
          </StudioIconButton>
          <StudioIconButton
            size="xs"
            onClick={onMinimize}
            title="Ocultar panel"
            aria-label={`Ocultar panel ${title}`}
          >
            <CloseIcon className="h-3 w-3" />
          </StudioIconButton>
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
        } ${dragging ? 'bg-[#22d3ee]/70' : 'hover:bg-[#22d3ee]/40'}`}
      />
    </aside>
  );
}
