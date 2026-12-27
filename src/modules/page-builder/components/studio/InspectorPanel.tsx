'use client';

import React, { useState } from 'react';
import { Sliders, Sparkles, Type } from 'lucide-react';
import type {
  BuilderNode,
  MotionSpec,
  StyleProperties,
  ViewportMode,
  VisibilitySpec,
} from '../../domain/builder-node.entity';
import { getWidgetMeta } from '../../domain/tree-operations';
import { ContentTab } from './inspector/ContentTab';
import { StyleTab } from './inspector/StyleTab';
import { MotionAdvancedTab } from './inspector/MotionAdvancedTab';

type InspectorTab = 'content' | 'style' | 'motion';

interface InspectorPanelProps {
  node: BuilderNode | null;
  viewport: ViewportMode;
  onUpdateProps: (patch: Record<string, unknown>) => void;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  onResetViewport: () => void;
  onUpdateMotion: (motion: MotionSpec) => void;
  onUpdateVisibility: (visibility: VisibilitySpec) => void;
  onRename: (name: string) => void;
  onReplayEntrance: () => void;
  onPreviewExit: () => void;
}

export function InspectorPanel({
  node,
  viewport,
  onUpdateProps,
  onUpdateStyle,
  onResetViewport,
  onUpdateMotion,
  onUpdateVisibility,
  onRename,
  onReplayEntrance,
  onPreviewExit,
}: InspectorPanelProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('content');

  if (!node) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-xs text-[var(--hw-ink-muted)]">
        <Sliders className="mb-3 h-7 w-7 text-[var(--hw-accent)] opacity-70" />
        <p className="font-bold text-[var(--hw-ink)]">Sin elemento seleccionado</p>
        <p className="mt-1">
          Haz clic en cualquier bloque del lienzo o del navegador de capas para editar su contenido, estilo, fuente o animaciones.
        </p>
      </div>
    );
  }

  const meta = getWidgetMeta(node.type);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--hw-bezel)] px-3 py-2.5">
        <span className="hw-label-silk block text-[9px] text-[var(--hw-accent)]">
          Inspector · {meta.label}
        </span>
        <p className="truncate text-xs font-extrabold text-[var(--hw-ink)]">
          {node.name}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-1 border-b border-[var(--hw-bezel)] bg-[var(--hw-well)] p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('content')}
          className={`hw-key flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-bold ${
            activeTab === 'content'
              ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
              : 'text-[var(--hw-ink-muted)]'
          }`}
        >
          <Type className="h-3 w-3" /> Contenido
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('style')}
          className={`hw-key flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-bold ${
            activeTab === 'style'
              ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
              : 'text-[var(--hw-ink-muted)]'
          }`}
        >
          <Sliders className="h-3 w-3" /> Estilo
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('motion')}
          className={`hw-key flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-bold ${
            activeTab === 'motion'
              ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
              : 'text-[var(--hw-ink-muted)]'
          }`}
        >
          <Sparkles className="h-3 w-3" /> Motion
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5">
        {activeTab === 'content' && (
          <ContentTab
            node={node}
            onUpdateProps={onUpdateProps}
            onUpdateStyle={onUpdateStyle}
            onRename={onRename}
          />
        )}
        {activeTab === 'style' && (
          <StyleTab
            node={node}
            viewport={viewport}
            onUpdateStyle={onUpdateStyle}
            onResetViewport={onResetViewport}
          />
        )}
        {activeTab === 'motion' && (
          <MotionAdvancedTab
            node={node}
            onUpdateMotion={onUpdateMotion}
            onUpdateVisibility={onUpdateVisibility}
            onUpdateStyle={onUpdateStyle}
            onReplayEntrance={onReplayEntrance}
            onPreviewExit={onPreviewExit}
          />
        )}
      </div>
    </div>
  );
}
