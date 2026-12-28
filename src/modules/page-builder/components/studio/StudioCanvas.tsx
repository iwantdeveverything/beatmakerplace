'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { BuilderNode, ViewportMode } from '../../domain/builder-node.entity';
import type { BuilderPageKind } from '../../domain/builder-page.entity';
import { getHeaderScrollBehavior } from '../../domain/default-templates';
import { collectFontsFromTree } from '../../domain/fonts-catalog';
import { getNodeAncestorPath, getWidgetMeta } from '../../domain/tree-operations';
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
  const fonts = useMemo(
    () =>
      Array.from(
        new Set([
          ...collectFontsFromTree(root),
          ...(showGlobalChrome && headerTree
            ? collectFontsFromTree(headerTree)
            : []),
          ...(showGlobalChrome && footerTree
            ? collectFontsFromTree(footerTree)
            : []),
        ])
      ),
    [root, showGlobalChrome, headerTree, footerTree]
  );

  const breadcrumbPath = useMemo(() => {
    if (editor.previewMode || !editor.selectedNodeId) return [];
    return getNodeAncestorPath(root, editor.selectedNodeId);
  }, [root, editor.selectedNodeId, editor.previewMode]);

  const outerScrollRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const breadcrumbNavRef = useRef<HTMLElement | null>(null);
  const hoveredElRef = useRef<HTMLElement | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(0);
  const [measuredHeight, setMeasuredHeight] = useState<number>(0);
  const [availablePaneWidth, setAvailablePaneWidth] = useState<number>(0);
  const [resizing, setResizing] = useState(false);

  // Auto-scroll breadcrumb bar so the active (rightmost) crumb stays visible
  useEffect(() => {
    const nav = breadcrumbNavRef.current;
    if (!nav) return;
    nav.scrollLeft = nav.scrollWidth;
  }, [editor.selectedNodeId, breadcrumbPath.length]);

  // Clean up stale hover attribute when switching to preview mode
  useEffect(() => {
    if (editor.previewMode && hoveredElRef.current) {
      hoveredElRef.current.removeAttribute('data-pb-hovered');
      hoveredElRef.current = null;
    }
  }, [editor.previewMode]);

  useEffect(() => {
    const el = outerScrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateAvailable = (width: number) => {
      const style = window.getComputedStyle(el);
      const padL = parseFloat(style.paddingLeft) || 0;
      const padR = parseFloat(style.paddingRight) || 0;
      setAvailablePaneWidth(Math.max(160, Math.floor(width - padL - padR)));
    };
    updateAvailable(el.clientWidth);
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateAvailable(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setMeasuredWidth(Math.round(entry.contentRect.width));
        setMeasuredHeight(Math.round(entry.contentRect.height));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewport, zoom, viewportWidth]);

  const handleCanvasMouseOver = (e: React.MouseEvent<HTMLDivElement>) => {
    if (editor.previewMode) return;
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-pb-node-id]'
    );
    if (hoveredElRef.current === target) return;
    if (hoveredElRef.current) {
      hoveredElRef.current.removeAttribute('data-pb-hovered');
    }
    if (target) {
      target.setAttribute('data-pb-hovered', 'true');
      hoveredElRef.current = target;
    } else {
      hoveredElRef.current = null;
    }
  };

  const handleCanvasMouseLeave = () => {
    if (hoveredElRef.current) {
      hoveredElRef.current.removeAttribute('data-pb-hovered');
      hoveredElRef.current = null;
    }
  };

  const isFluid = viewportWidth === null;
  const isScaled =
    viewportWidth === null &&
    viewport === 'desktop' &&
    (zoom === '75' || zoom === '50');
  const effectiveScale =
    viewportWidth !== null
      ? zoom === '75'
        ? 0.75
        : zoom === '50'
          ? 0.5
          : zoom === '100'
            ? 1
            : availablePaneWidth > 0 && viewportWidth > availablePaneWidth
              ? Math.max(0.35, availablePaneWidth / viewportWidth)
              : 1
      : isScaled
        ? zoom === '75'
          ? 0.75
          : 0.5
        : 1;
  const isFixedScaled = viewportWidth !== null && effectiveScale < 0.999;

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
            transform: `scale(${effectiveScale})`,
            transformOrigin: 'top center',
          }
        : { width: '100%' }
      : {
          width: `${viewportWidth}px`,
          ...(isFixedScaled
            ? {
                transform: `scale(${effectiveScale})`,
                transformOrigin: 'top left',
              }
            : {}),
        }),
    ...(viewportHeight !== null
      ? { minHeight: `${viewportHeight}px`, height: `${viewportHeight}px` }
      : {}),
  };

  const footprintStyle: React.CSSProperties | undefined = isFixedScaled
    ? {
        width: `${Math.round(viewportWidth * effectiveScale)}px`,
        minHeight:
          measuredHeight > 0
            ? `${Math.round(measuredHeight * effectiveScale)}px`
            : undefined,
      }
    : undefined;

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
          ? Math.round(rect.width / effectiveScale)
          : 1280;
    const startH =
      viewportHeight !== null
        ? viewportHeight
        : rect
          ? Math.round(rect.height / effectiveScale)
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
      const dx = (ev.clientX - startX) / effectiveScale;
      const dy = (ev.clientY - startY) / effectiveScale;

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
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden studio-canvas-backdrop">
      <GoogleFontsLoader families={fonts} preloadAll />

      {/* Floating live dimensions tooltip while dragging (outside frameRef so transform/container never traps fixed) */}
      {resizing && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[#22d3ee]/50 bg-[#0e141f]/95 px-3 py-1 font-mono text-xs font-semibold text-[#67e8f9] shadow-2xl">
          {activeWidth}px × {viewportHeight !== null ? `${viewportHeight}px` : 'Auto'} · {vpLabel}
        </div>
      )}

      <ViewportRuler
        viewport={viewport}
        activeWidth={activeWidth}
        isFluid={isFluid}
        viewportHeight={viewportHeight}
        effectiveScale={effectiveScale}
        onWidthChange={onViewportWidthChange}
        onHeightChange={onViewportHeightChange}
        showBoxOverlay={showBoxOverlay}
        onToggleBoxOverlay={onToggleBoxOverlay}
      />

      <div
        ref={outerScrollRef}
        onClick={() => editor.onSelect(root.id)}
        className="min-h-0 flex-1 overflow-auto px-3 pb-6 sm:px-5"
      >
        <div className="flex min-w-full w-max justify-center pb-8">
          <div
            style={footprintStyle}
            className={isFixedScaled ? 'relative shrink-0' : 'contents'}
          >
            <div
              ref={frameRef}
              style={frameStyle}
              onMouseOver={handleCanvasMouseOver}
              onMouseLeave={handleCanvasMouseLeave}
              className={`@container/page relative min-h-[calc(100vh-180px)] shrink-0 hw-canvas rounded-b-2xl border border-[rgba(148,184,224,0.16)] shadow-[0_24px_70px_rgba(0,0,0,0.75)] overflow-x-clip ${
                resizing ? '' : 'transition-[width,transform] duration-200'
              } ${viewportHeight !== null ? 'overflow-y-auto' : ''}`}
            >
            {/* Left viewport resize grip */}
            <div
              onPointerDown={(e) => startResize(e, 'left')}
              onDoubleClick={() => onViewportWidthChange(null)}
              role="separator"
              aria-orientation="vertical"
              aria-label="Redimensionar ancho del viewport desde la izquierda"
              title="Arrastra para redimensionar · Doble clic para 100%"
              className={`group absolute top-0 bottom-4 left-0 z-40 flex w-2.5 cursor-ew-resize touch-none items-center justify-center transition-colors ${
                resizing ? 'bg-[#22d3ee]/20' : 'hover:bg-[#22d3ee]/12'
              }`}
            >
              <span className="h-12 w-1 rounded-full bg-slate-500/40 transition-colors group-hover:bg-[#22d3ee]" />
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
                resizing ? 'bg-[#22d3ee]/20' : 'hover:bg-[#22d3ee]/12'
              }`}
            >
              <span className="h-12 w-1 rounded-full bg-slate-500/40 transition-colors group-hover:bg-[#22d3ee]" />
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
                resizing ? 'bg-[#22d3ee]/20' : 'hover:bg-[#22d3ee]/12'
              }`}
            >
              <span className="h-1 w-14 rounded-full bg-slate-500/40 transition-colors group-hover:bg-[#22d3ee]" />
            </div>

            {/* Bottom-right corner resize grip */}
            <div
              onPointerDown={(e) => startResize(e, 'corner')}
              title="Redimensionar ancho y alto del viewport"
              aria-label="Redimensionar esquina del viewport"
              className="absolute right-0 bottom-0 z-50 h-4 w-4 cursor-nwse-resize touch-none rounded-br-2xl bg-[linear-gradient(135deg,transparent_48%,rgba(148,184,224,0.45)_50%,transparent_54%,transparent_72%,rgba(34,211,238,0.8)_74%)]"
            />

            <div className={showGlobalChrome && footerTree ? '' : 'pb-12'}>
              <StorefrontCatalogFilterProvider>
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
                        <div className="absolute inset-x-3 top-2 z-20 flex justify-center">
                          <span className="max-w-full rounded-full border border-[rgba(148,184,224,0.2)] bg-[#0e141f]/92 px-3 py-0.5 text-center text-[10px] leading-tight font-medium text-[#94a3b8] shadow">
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
                        <div className="absolute inset-x-3 top-3 z-20 flex justify-center">
                          <span className="max-w-full rounded-full border border-[rgba(148,184,224,0.2)] bg-[#0e141f]/92 px-3 py-0.5 text-center text-[10px] leading-tight font-medium text-[#94a3b8] shadow">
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

                {showGlobalChrome && footerTree && (
                  <div className="pointer-events-none">
                    <BuilderNodeRenderer node={footerTree} viewport={viewport} />
                  </div>
                )}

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
      </div>

      {/* Sleek Bottom Canvas Breadcrumb Bar */}
      {breadcrumbPath.length > 0 ? (
        <nav
          ref={breadcrumbNavRef}
          aria-label="Ruta del elemento seleccionado"
          className="flex h-8 shrink-0 items-center gap-1 overflow-x-auto border-t border-[rgba(148,184,224,0.12)] bg-[#0c111a] px-3 text-[11px]"
        >
          {breadcrumbPath.map((item, idx) => {
            const isLast = idx === breadcrumbPath.length - 1;
            const label = item.name || getWidgetMeta(item.type).label;
            return (
              <React.Fragment key={item.id}>
                {idx > 0 ? (
                  <ChevronRight className="h-3 w-3 shrink-0 text-[#475569]" />
                ) : null}
                <button
                  type="button"
                  onClick={() => editor.onSelect(item.id)}
                  className={`shrink-0 cursor-pointer rounded px-1.5 py-0.5 transition-colors ${
                    isLast
                      ? 'bg-[#22d3ee]/12 font-medium text-[#67e8f9]'
                      : 'text-[#8ea1bd] hover:bg-[#131b29] hover:text-[#eef4ff]'
                  }`}
                >
                  {label}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}
