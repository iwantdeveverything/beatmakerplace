'use client';

import React from 'react';
import type { BuilderNode, ViewportMode } from '../../domain/builder-node.entity';
import { collectFontsFromTree } from '../../domain/fonts-catalog';
import { GoogleFontsLoader } from '../renderer/GoogleFontsLoader';
import { StorefrontCatalogFilterProvider } from '../renderer/StorefrontCatalogFilterContext';
import {
  BuilderNodeRenderer,
  EditorCanvasCallbacks,
} from '../renderer/BuilderNodeRenderer';

interface StudioCanvasProps {
  root: BuilderNode;
  viewport: ViewportMode;
  editor: EditorCanvasCallbacks;
}

export function StudioCanvas({ root, viewport, editor }: StudioCanvasProps) {
  const fonts = collectFontsFromTree(root);

  const frameWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div
      onClick={() => editor.onSelect(root.id)}
      className="flex-1 overflow-auto bg-[radial-gradient(circle_at_top,#131b29_0%,#06090f_70%)] p-3 sm:p-6"
    >
      <GoogleFontsLoader families={fonts} />
      <div
        className={`mx-auto min-h-[calc(100vh-140px)] w-full ${frameWidthClass} hw-canvas rounded-2xl border border-[var(--hw-bezel)] shadow-[0_24px_70px_rgba(0,0,0,0.8)] transition-[max-width] duration-300 overflow-x-clip`}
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
  );
}
