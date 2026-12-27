'use client';

import React, { useMemo, useState } from 'react';
import {
  Activity,
  Box,
  Columns3,
  Cpu,
  CreditCard,
  Disc3,
  Grid,
  Heading,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  MessageSquare,
  Minus,
  MousePointerClick,
  PanelBottom,
  PanelTop,
  Plus,
  Rows3,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Type,
  Video,
} from 'lucide-react';
import type { BuilderNodeType } from '../../domain/builder-node.entity';
import { WIDGET_CATALOG } from '../../domain/tree-operations';

function WidgetIcon({ type }: { type: BuilderNodeType }) {
  const cls = 'h-4 w-4 shrink-0';
  switch (type) {
    case 'section': return <Square className={cls} />;
    case 'container': return <Box className={cls} />;
    case 'row': return <Rows3 className={cls} />;
    case 'column': return <Columns3 className={cls} />;
    case 'grid': return <Grid className={cls} />;
    case 'hw-rack': return <Cpu className={cls} />;
    case 'heading': return <Heading className={cls} />;
    case 'text': return <Type className={cls} />;
    case 'badge': return <Sparkles className={cls} />;
    case 'button': return <MousePointerClick className={cls} />;
    case 'image': return <ImageIcon className={cls} />;
    case 'video': return <Video className={cls} />;
    case 'divider': return <Minus className={cls} />;
    case 'spacer': return <Layers className={cls} />;
    case 'bm-hero': return <LayoutGrid className={cls} />;
    case 'bm-search-filters': return <SlidersHorizontal className={cls} />;
    case 'bm-vu-monitor': return <Activity className={cls} />;
    case 'bm-catalog': return <Disc3 className={cls} />;
    case 'bm-licenses': return <CreditCard className={cls} />;
    case 'bm-faq': return <HelpCircle className={cls} />;
    case 'bm-brief-form': return <MessageSquare className={cls} />;
    case 'bm-navbar': return <PanelTop className={cls} />;
    case 'bm-footer': return <PanelBottom className={cls} />;
  }
}

const CATEGORIES: Array<{ id: 'layout' | 'atomic' | 'beatmaker' | 'theme'; label: string }> = [
  { id: 'layout', label: 'Contenedores & Layout' },
  { id: 'atomic', label: 'Elementos Atómicos' },
  { id: 'beatmaker', label: 'Módulos BeatMaker' },
  { id: 'theme', label: 'Header & Footer' },
];

export function WidgetLibraryPanel({
  onInsertWidget,
}: {
  onInsertWidget: (type: BuilderNodeType) => void;
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WIDGET_CATALOG;
    return WIDGET_CATALOG.filter(
      (w) =>
        w.label.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.type.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 border-b border-[var(--hw-bezel)] p-3">
        <div className="hw-well flex items-center gap-2 rounded-xl border border-[var(--hw-bezel)] px-2.5 py-1.5">
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--hw-accent)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar widget..."
            aria-label="Buscar widget"
            className="w-full bg-transparent text-xs text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-3">
        {CATEGORIES.map((cat) => {
          const items = filtered.filter((w) => w.category === cat.id);
          if (items.length === 0) return null;
          return (
            <div key={cat.id} className="space-y-2">
              <h3 className="hw-label-silk px-1 text-[10px] text-[var(--hw-accent)]">
                {cat.label}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {items.map((widget) => (
                  <button
                    key={widget.type}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(
                        'application/x-pb-node',
                        JSON.stringify({ kind: 'new', type: widget.type })
                      );
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onClick={() => onInsertWidget(widget.type)}
                    title={widget.description}
                    className="hw-key group flex flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-center text-[11px] font-bold text-[var(--hw-ink)] hover:border-[rgba(34,211,238,0.55)]"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--hw-well)] text-[var(--hw-accent)] transition group-hover:scale-105">
                      <WidgetIcon type={widget.type} />
                    </span>
                    <span className="line-clamp-1 leading-tight">{widget.label}</span>
                    <span className="hidden text-[9px] font-normal text-[var(--hw-ink-muted)] group-hover:inline-flex items-center gap-0.5">
                      <Plus className="h-2.5 w-2.5" /> Añadir
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
