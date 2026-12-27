'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { BuilderNode, ViewportMode } from '../../domain/builder-node.entity';
import type { BuilderPageKind } from '../../domain/builder-page.entity';
import { getHeaderScrollBehavior } from '../../domain/default-templates';
import { collectFontsFromTree } from '../../domain/fonts-catalog';
import { GoogleFontsLoader } from '../renderer/GoogleFontsLoader';
import { StickyHeaderShell } from '../renderer/StickyHeaderShell';
import { StorefrontCatalogFilterProvider } from '../renderer/StorefrontCatalogFilterContext';
import {
  BuilderNodeRenderer,
  EditorCanvasCallbacks,
} from '../renderer/BuilderNodeRenderer';
import type { CanvasZoom } from './panel-layout';
import {
  MAX_VIEWPORT_WIDTH,
  MIN_VIEWPORT_WIDTH,
  ViewportRuler,
} from './ViewportRuler';

interface StudioCanvasProps {
  root: BuilderNode;
  activePageSlug: string;
  activePageKind: BuilderPageKind;
  viewport: ViewportMode;
  viewportWidth: number | null;
  viewportHeight: number | null;
  zoom: CanvasZoom;
  showBoxOverlay: boolean;
  headerTree?: BuilderNode | null;
  footerTree?: BuilderNode | null;
  playerTree?: BuilderNode | null;
  homePreviewTree?: BuilderNode | null;
  onViewportWidthChange: (width: number | null) => void;
  onViewportHeightChange: (height: number | null) => void;
  onToggleBoxOverlay: () => void;
  editor: EditorCanvasCallbacks;
}

export function StudioCanvas({
  root,
  activePageSlug,
  activePageKind,
  viewport,
  viewportWidth,
  viewportHeight,
  zoom,
  showBoxOverlay,
  headerTree,
  footerTree,
  playerTree,
  homePreviewTree,
  onViewportWidthChange,
  onViewportHeightChange,
  onToggleBoxOverlay,
  editor,
}: StudioCanvasProps) {
  const isEditingHeader = activePageSlug === 'header';
  const isEditingFooter = activePageSlug === 'footer';
  const isEditingPlayer = activePageSlug === 'player';
  const showGlobalChrome =
    activePageKind !== 'global-part' && editor.previewMode;
  const fonts = Array.from(
    new Set([
      ...collectFontsFromTree(root),
      ...(showGlobalChrome && headerTree
        ? collectFontsFromTree(headerTree)
        : []),
      ...(showGlobalChrome && footerTree
        ? collectFontsFromTree(footerTree)
        : []),
    ])
  );
  const outerScrollRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(0);
  const [resizing, setResizing] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setMeasuredWidth(Math.round(entry.contentRect.width));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewport, zoom, viewportWidth]);

  const isFluid = viewportWidth === null;
  const isScaled =
    viewportWidth === null &&
    viewport === 'desktop' &&
    (zoom === '75' || zoom === '50');
  const scaleFactor = zoom === '75' ? 0.75 : zoom === '50' ? 0.5 : 1;

  const activeWidth =
    viewportWidth !== null
      ? viewportWidth
      : measuredWidth > 0
        ? measuredWidth
        : isScaled
          ? 1440
          : 1280;

  const frameStyle: React.CSSProperties = {
    ...(isFluid
      ? isScaled
        ? {
            width: '1440px',
            transform: `scale(${scaleFactor})`,
            transformOrigin: 'top center',
          }
        : { width: '100%' }
      : {
          width: `${viewportWidth}px`,
          maxWidth: '100%',
          ...(zoom === '75' || zoom === '50'
            ? {
                transform: `scale(${scaleFactor})`,
                transformOrigin: 'top center',
              }
            : {}),
        }),
    ...(viewportHeight !== null
      ? { minHeight: `${viewportHeight}px`, height: `${viewportHeight}px` }
      : {}),
  };

  const startResize = (
    e: React.PointerEvent,
    mode: 'left' | 'right' | 'bottom' | 'corner'
  ) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const frame = frameRef.current;
    const rect = frame?.getBoundingClientRect();
    const startW =
      viewportWidth !== null
        ? viewportWidth
        : rect
          ? Math.round(rect.width / scaleFactor)
          : 1280;
    const startH =
      viewportHeight !== null
        ? viewportHeight
        : rect
          ? Math.round(rect.height / scaleFactor)
          : 720;

    const startX = e.clientX;
    const startY = e.clientY;
    const prevSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = 'none';
    document.body.style.cursor =
      mode === 'bottom'
        ? 'ns-resize'
        : mode === 'corner'
          ? 'nwse-resize'
          : 'ew-resize';
    setResizing(true);

    const handleMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / scaleFactor;
      const dy = (ev.clientY - startY) / scaleFactor;

      if (mode === 'right' || mode === 'corner') {
        const nextW = Math.round(
          Math.max(
            MIN_VIEWPORT_WIDTH,
            Math.min(MAX_VIEWPORT_WIDTH, startW + dx * 2)
          )
        );
        onViewportWidthChange(nextW);
      } else if (mode === 'left') {
        const nextW = Math.round(
          Math.max(
            MIN_VIEWPORT_WIDTH,
            Math.min(MAX_VIEWPORT_WIDTH, startW - dx * 2)
          )
        );
        onViewportWidthChange(nextW);
      }

      if (mode === 'bottom' || mode === 'corner') {
        const nextH = Math.round(Math.max(360, startH + dy));
        onViewportHeightChange(nextH);
      }
    };

    const handleUp = () => {
      document.body.style.userSelect = prevSelect;
      document.body.style.cursor = prevCursor;
      setResizing(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  const vpLabel =
    viewport === 'mobile'
      ? 'MÓVIL'
      : viewport === 'tablet'
        ? 'TABLET'
        : 'DESKTOP';

  const activeHeaderTree = isEditingHeader ? root : headerTree;
  const headerBehavior = getHeaderScrollBehavior(activeHeaderTree, viewport);
  const activeScrollRef = viewportHeight !== null ? frameRef : outerScrollRef;

  return (
    <div
      ref={outerScrollRef}
      onClick={() => editor.onSelect(root.id)}
      className="min-w-0 flex-1 overflow-auto bg-[radial-gradient(circle_at_top,#131b29_0%,#06090f_70%)] p-3 sm:p-5"
    >
      <GoogleFontsLoader families={fonts} />

      <ViewportRuler
        viewport={viewport}
        activeWidth={activeWidth}
        isFluid={isFluid}
        viewportHeight={viewportHeight}
        onWidthChange={onViewportWidthChange}
        onHeightChange={onViewportHeightChange}
        showBoxOverlay={showBoxOverlay}
        onToggleBoxOverlay={onToggleBoxOverlay}
      />

      <div className="flex w-full justify-center pb-12">
        <div
          ref={frameRef}
          style={frameStyle}
          className={`relative min-h-[calc(100vh-190px)] shrink-0 hw-canvas rounded-b-2xl border border-[var(--hw-bezel)] shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-x-clip ${
            resizing ? '' : 'transition-[width,max-width,transform] duration-200'
          } ${viewportHeight !== null ? 'overflow-y-auto' : ''}`}
        >
          {/* Floating live dimensions tooltip while dragging */}
          {resizing && (
            <div className="pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-cyan-400/70 bg-[#071924]/95 px-3 py-1.5 font-mono text-xs font-black text-[var(--hw-accent)] shadow-2xl">
              {activeWidth}px × {viewportHeight !== null ? `${viewportHeight}px` : 'Auto'} · {vpLabel}
            </div>
          )}

          {/* Left viewport resize grip */}
          <div
            onPointerDown={(e) => startResize(e, 'left')}
            onDoubleClick={() => onViewportWidthChange(null)}
            role="separator"
            aria-orientation="vertical"
            aria-label="Redimensionar ancho del viewport desde la izquierda"
            title="Arrastra para redimensionar · Doble clic para 100%"
            className={`group absolute top-0 bottom-4 left-0 z-40 flex w-2.5 cursor-ew-resize touch-none items-center justify-center transition-colors ${
              resizing ? 'bg-cyan-400/20' : 'hover:bg-cyan-400/15'
            }`}
          >
            <span className="h-12 w-1 rounded-full bg-slate-500/45 transition group-hover:bg-cyan-400" />
          </div>

          {/* Right viewport resize grip */}
          <div
            onPointerDown={(e) => startResize(e, 'right')}
            onDoubleClick={() => onViewportWidthChange(null)}
            role="separator"
            aria-orientation="vertical"
            aria-label="Redimensionar ancho del viewport desde la derecha"
            title="Arrastra para redimensionar · Doble clic para 100%"
            className={`group absolute top-0 right-0 bottom-4 z-40 flex w-2.5 cursor-ew-resize touch-none items-center justify-center transition-colors ${
              resizing ? 'bg-cyan-400/20' : 'hover:bg-cyan-400/15'
            }`}
          >
            <span className="h-12 w-1 rounded-full bg-slate-500/45 transition group-hover:bg-cyan-400" />
          </div>

          {/* Bottom viewport height resize grip */}
          <div
            onPointerDown={(e) => startResize(e, 'bottom')}
            onDoubleClick={() => onViewportHeightChange(null)}
            role="separator"
            aria-orientation="horizontal"
            aria-label="Redimensionar alto del viewport"
            title="Arrastra para cambiar alto · Doble clic para Auto"
            className={`group absolute right-4 bottom-0 left-4 z-40 flex h-2.5 cursor-ns-resize touch-none items-center justify-center transition-colors ${
              resizing ? 'bg-cyan-400/20' : 'hover:bg-cyan-400/15'
            }`}
          >
            <span className="h-1 w-14 rounded-full bg-slate-500/45 transition group-hover:bg-cyan-400" />
          </div>

          {/* Bottom-right corner resize grip */}
          <div
            onPointerDown={(e) => startResize(e, 'corner')}
            title="Redimensionar ancho y alto del viewport"
            aria-label="Redimensionar esquina del viewport"
            className="absolute right-0 bottom-0 z-50 h-4 w-4 cursor-nwse-resize touch-none rounded-br-2xl bg-[linear-gradient(135deg,transparent_45%,rgba(34,211,238,0.65)_46%,rgba(34,211,238,0.65)_60%,transparent_61%,transparent_75%,rgba(34,211,238,0.85)_76%)]"
          />

          <div className={showGlobalChrome && footerTree ? '' : 'pb-12'}>
            <StorefrontCatalogFilterProvider>
              {/* Global Header preview on normal pages (only in Preview mode) */}
              {showGlobalChrome && headerTree && (
                <StickyHeaderShell
                  positionMode={headerBehavior.positionMode}
                  hideOnScroll={headerBehavior.hideOnScroll}
                  heightPx={headerBehavior.heightPx}
                  scrollContainerRef={activeScrollRef}
                  zIndexClass="z-30"
                >
                  <div className="pointer-events-none">
                    <BuilderNodeRenderer node={headerTree} viewport={viewport} />
                  </div>
                </StickyHeaderShell>
              )}

              {/* Editable Page / Global Part */}
              {isEditingHeader ? (
                <>
                  <StickyHeaderShell
                    positionMode={headerBehavior.positionMode}
                    hideOnScroll={headerBehavior.hideOnScroll}
                    heightPx={headerBehavior.heightPx}
                    scrollContainerRef={activeScrollRef}
                    zIndexClass="z-30"
                  >
                    <BuilderNodeRenderer
                      node={root}
                      viewport={viewport}
                      editor={editor}
                    />
                  </StickyHeaderShell>
                  {homePreviewTree && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none relative select-none opacity-80"
                    >
                      <div className="absolute top-2 left-1/2 z-20 -translate-x-1/2">
                        <span className="whitespace-nowrap rounded-full border border-[var(--hw-bezel)] bg-[#071924]/90 px-3 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--hw-ink-muted)] shadow">
                          Vista previa (haz scroll para probar Sticky / Auto-ocultar / Frosted)
                        </span>
                      </div>
                      <BuilderNodeRenderer
                        node={homePreviewTree}
                        viewport={viewport}
                      />
                    </div>
                  )}
                </>
              ) : isEditingPlayer ? (
                <div className="relative flex min-h-[600px] w-full flex-col">
                  {homePreviewTree && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none relative flex-1 select-none opacity-85"
                    >
                      <div className="absolute top-3 left-1/2 z-20 -translate-x-1/2">
                        <span className="whitespace-nowrap rounded-full border border-[var(--hw-bezel)] bg-[#071924]/90 px-3 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--hw-ink-muted)] shadow">
                          Fondo de tienda en vivo (prueba Frosted Glass, Cápsula y Cover Dinámico)
                        </span>
                      </div>
                      <BuilderNodeRenderer
                        node={homePreviewTree}
                        viewport={viewport}
                      />
                    </div>
                  )}
                  <div className="sticky bottom-0 z-30 mt-auto w-full pt-8">
                    <BuilderNodeRenderer
                      node={root}
                      viewport={viewport}
                      editor={editor}
                    />
                  </div>
                </div>
              ) : (
                <div className={isEditingFooter ? 'pt-7 w-full' : 'w-full'}>
                  <BuilderNodeRenderer
                    node={root}
                    viewport={viewport}
                    editor={editor}
                  />
                </div>
              )}

              {/* Global Footer preview on normal pages (only in Preview mode) */}
              {showGlobalChrome && footerTree && (
                <div className="pointer-events-none">
                  <BuilderNodeRenderer node={footerTree} viewport={viewport} />
                </div>
              )}

              {/* Global Player preview on normal pages (only in Preview mode) */}
              {showGlobalChrome && playerTree && (
                <div className="sticky bottom-0 z-30 w-full pt-4">
                  <BuilderNodeRenderer node={playerTree} viewport={viewport} />
                </div>
              )}
            </StorefrontCatalogFilterProvider>
          </div>
        </div>
      </div>
    </div>
  );
}
