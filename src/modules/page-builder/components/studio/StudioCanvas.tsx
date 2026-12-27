'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { BuilderNode, ViewportMode } from '../../domain/builder-node.entity';
import { collectFontsFromTree } from '../../domain/fonts-catalog';
import { GoogleFontsLoader } from '../renderer/GoogleFontsLoader';
import { StorefrontCatalogFilterProvider } from '../renderer/StorefrontCatalogFilterContext';
import {
  BuilderNodeRenderer,
  EditorCanvasCallbacks,
} from '../renderer/BuilderNodeRenderer';
import { HwLed, HwScreen } from '../../../../components/hardware';
import type { CanvasZoom } from './panel-layout';

interface StudioCanvasProps {
  root: BuilderNode;
  viewport: ViewportMode;
  zoom: CanvasZoom;
  editor: EditorCanvasCallbacks;
}

export function StudioCanvas({ root, viewport, zoom, editor }: StudioCanvasProps) {
  const fonts = collectFontsFromTree(root);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [measuredWidth, setMeasuredWidth] = useState<number>(0);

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
  }, [viewport, zoom]);

  const isScaledDesktop =
    viewport === 'desktop' && (zoom === '75' || zoom === '50');
  const scaleFactor = zoom === '75' ? 0.75 : zoom === '50' ? 0.5 : 1;

  const frameStyle: React.CSSProperties =
    viewport === 'mobile'
      ? { width: '390px', maxWidth: '100%' }
      : viewport === 'tablet'
        ? { width: '768px', maxWidth: '100%' }
        : isScaledDesktop
          ? {
              width: '1440px',
              transform: `scale(${scaleFactor})`,
              transformOrigin: 'top center',
            }
          : { width: '100%' };

  const badgeLabel =
    viewport === 'mobile'
      ? 'MÓVIL · 390px'
      : viewport === 'tablet'
        ? 'TABLET · 768px'
        : isScaledDesktop
          ? `DESKTOP · 1440px (${zoom}%)`
          : `DESKTOP · ${measuredWidth > 0 ? `${measuredWidth}px` : '100%'}`;

  return (
    <div
      onClick={() => editor.onSelect(root.id)}
      className="flex-1 overflow-auto bg-[radial-gradient(circle_at_top,#131b29_0%,#06090f_70%)] p-3 sm:p-5"
    >
      <GoogleFontsLoader families={fonts} />

      <div className="mb-2.5 flex justify-center">
        <HwScreen className="inline-flex items-center gap-2 rounded-lg px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest">
          <HwLed state="ok" size="sm" />
          <span>{badgeLabel}</span>
        </HwScreen>
      </div>

      <div className="flex w-full justify-center">
        <div
          ref={frameRef}
          style={frameStyle}
          className="min-h-[calc(100vh-140px)] shrink-0 hw-canvas rounded-2xl border border-[var(--hw-bezel)] shadow-[0_24px_70px_rgba(0,0,0,0.8)] transition-[width,max-width,transform] duration-200 overflow-x-clip"
        >
          <div className="pt-7 px-2 pb-16">
            <StorefrontCatalogFilterProvider>
              <BuilderNodeRenderer
                node={root}
                viewport={viewport}
                editor={editor}
              />
            </StorefrontCatalogFilterProvider>
          </div>
        </div>
      </div>
    </div>
  );
}
