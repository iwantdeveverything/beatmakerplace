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
  PlayCircle,
  Plus,
  Rows3,
  Search,
  SlidersHorizontal,
  Sparkles,
  Square,
  Type,
  Video,
  X,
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
    case 'bm-player': return <PlayCircle className={cls} />;
  }
}

type CategoryId = 'layout' | 'atomic' | 'beatmaker' | 'theme';

const CATEGORIES: Array<{ id: CategoryId; label: string; shortLabel: string }> = [
  { id: 'layout', label: 'Contenedores y Layout', shortLabel: 'Layout' },
  { id: 'atomic', label: 'Elementos Básicos', shortLabel: 'Básicos' },
  { id: 'beatmaker', label: 'Módulos BeatMaker', shortLabel: 'BeatMaker' },
  { id: 'theme', label: 'Globales (Header / Footer / Player)', shortLabel: 'Globales' },
];

export function WidgetLibraryPanel({
  onInsertWidget,
}: {
  onInsertWidget: (type: BuilderNodeType) => void;
}) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | CategoryId>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WIDGET_CATALOG.filter((w) => {
      if (activeCategory !== 'all' && w.category !== activeCategory) return false;
      if (!q) return true;
      return (
        w.label.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q) ||
        w.type.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#0c111a]">
      <div className="shrink-0 space-y-2 border-b border-[rgba(148,184,224,0.1)] p-3">
        <div className="flex items-center gap-2 rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-2.5 py-1.5 transition-colors focus-within:border-[#22d3ee] focus-within:ring-2 focus-within:ring-[rgba(34,211,238,0.14)]">
          <Search className="h-3.5 w-3.5 shrink-0 text-[#7c90ad]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar widget..."
            aria-label="Buscar widget"
            className="w-full bg-transparent text-xs text-[#eef4ff] placeholder-[#5e7491] outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="cursor-pointer text-[#7c90ad] hover:text-[#eef4ff]"
            >
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
              activeCategory === 'all'
                ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                : 'border-transparent bg-[#131b29]/70 text-[#8ea1bd] hover:text-[#eef4ff]'
            }`}
          >
            Todos
          </button>
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                  active
                    ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
                    : 'border-transparent bg-[#131b29]/70 text-[#8ea1bd] hover:text-[#eef4ff]'
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[rgba(148,184,224,0.18)] bg-[#090d14]/60 px-4 py-8 text-center">
            <p className="text-xs font-medium text-[#cbd5e1]">
              Sin widgets coincidentes
            </p>
            <p className="mt-1 text-[11px] text-[#7c90ad]">
              Prueba otra palabra clave o cambia de categoría.
            </p>
          </div>
        ) : (
          CATEGORIES.map((cat) => {
            const items = filtered.filter((w) => w.category === cat.id);
            if (items.length === 0) return null;
            return (
              <div key={cat.id} className="space-y-2">
                <h3 className="px-0.5 text-[10px] font-semibold tracking-wider text-[#64748b] uppercase">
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
                      className="group relative flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-[rgba(148,184,224,0.14)] bg-[#0e141f] px-2 py-3 text-center transition-colors hover:border-[#22d3ee]/40 hover:bg-[#131b29]"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#22d3ee] transition-colors group-hover:border-[#22d3ee]/30 group-hover:bg-[#22d3ee]/10">
                        <WidgetIcon type={widget.type} />
                      </span>
                      <span className="line-clamp-1 text-[11px] font-medium leading-tight text-[#eef4ff]">
                        {widget.label}
                      </span>
                      <span className="absolute top-1.5 right-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                        <Plus className="h-3 w-3 text-[#67e8f9]" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
