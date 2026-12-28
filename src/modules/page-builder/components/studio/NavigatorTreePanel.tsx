'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Search,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import type { BuilderNode } from '../../domain/builder-node.entity';
import { getWidgetMeta } from '../../domain/tree-operations';

interface NavigatorTreePanelProps {
  root: BuilderNode;
  selectedNodeId: string | null;
  onSelect: (id: string) => void;
  onMoveSibling: (id: string, dir: 'up' | 'down') => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleHidden: (id: string) => void;
  onToggleLocked: (id: string) => void;
  onRename: (id: string, nextName: string) => void;
}

function collectContainerIds(node: BuilderNode, out: Set<string>) {
  if (Array.isArray(node.children) && node.children.length > 0) {
    out.add(node.id);
    for (const child of node.children) {
      collectContainerIds(child, out);
    }
  }
}

function nodeMatchesQuery(node: BuilderNode, query: string): boolean {
  if (!query) return true;
  const meta = getWidgetMeta(node.type);
  if (
    node.name.toLowerCase().includes(query) ||
    meta.label.toLowerCase().includes(query) ||
    node.type.toLowerCase().includes(query)
  ) {
    return true;
  }
  return Boolean(node.children?.some((c) => nodeMatchesQuery(c, query)));
}

function LayerRow({
  node,
  depth,
  isRoot,
  selectedNodeId,
  collapsedIds,
  onToggleExpand,
  query,
  onSelect,
  onMoveSibling,
  onDuplicate,
  onDelete,
  onToggleHidden,
  onToggleLocked,
  onRename,
}: Omit<NavigatorTreePanelProps, 'root'> & {
  node: BuilderNode;
  depth: number;
  isRoot: boolean;
  collapsedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  query: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(node.name);
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const isSelected = selectedNodeId === node.id;
  const meta = getWidgetMeta(node.type);
  const isExpanded = query.length > 0 || !collapsedIds.has(node.id);

  if (query && !nodeMatchesQuery(node, query)) {
    return null;
  }

  return (
    <div>
      <div
        onClick={() => onSelect(node.id)}
        style={{ paddingLeft: `${8 + depth * 12}px` }}
        className={`group relative flex cursor-pointer items-center justify-between gap-1 rounded-lg border py-1.5 pr-1.5 text-xs transition-colors ${
          isSelected
            ? 'border-[#22d3ee]/35 bg-[#22d3ee]/10 text-[#eef4ff]'
            : 'border-transparent text-[#94a3b8] hover:bg-[#131b29] hover:text-[#eef4ff]'
        } ${node.hidden ? 'opacity-45' : ''}`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand(node.id);
              }}
              className="cursor-pointer rounded p-0.5 text-[#7c90ad] hover:bg-[#192334] hover:text-[#eef4ff]"
              aria-label={isExpanded ? 'Contraer' : 'Expandir'}
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </button>
          ) : (
            <span className="inline-block w-4 shrink-0" />
          )}

          {editing ? (
            <input
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onBlur={() => {
                onRename(node.id, draftName);
                setEditing(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onRename(node.id, draftName);
                  setEditing(false);
                } else if (e.key === 'Escape') {
                  setDraftName(node.name);
                  setEditing(false);
                }
              }}
              className="w-full rounded border border-[#22d3ee] bg-[#090d14] px-1.5 py-0.5 text-[11px] text-[#eef4ff] outline-none"
            />
          ) : (
            <div className="min-w-0 flex-1">
              <span
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setDraftName(node.name);
                  setEditing(true);
                }}
                className={`block truncate text-[11px] font-medium ${
                  isSelected ? 'text-[#67e8f9]' : ''
                }`}
                title={`${node.name} (${meta.label})`}
              >
                {node.name || meta.label}
              </span>
            </div>
          )}
        </div>

        {(node.hidden || node.locked) && (
          <div className="flex shrink-0 items-center gap-1 pr-0.5 group-hover:opacity-0 group-focus-within:opacity-0">
            {node.hidden && (
              <EyeOff
                className="h-3 w-3 text-amber-400"
                aria-label="Capa oculta"
              />
            )}
            {node.locked && (
              <Lock
                className="h-3 w-3 text-rose-400"
                aria-label="Capa bloqueada"
              />
            )}
          </div>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          className={`pointer-events-none absolute top-1/2 right-1 flex -translate-y-1/2 items-center gap-0.5 rounded-md py-0.5 pr-0.5 pl-5 opacity-0 transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 ${
            isSelected
              ? 'bg-gradient-to-l from-[#102430] via-[#102430]/95 to-transparent'
              : 'bg-gradient-to-l from-[#131b29] via-[#131b29]/95 to-transparent'
          }`}
        >
          {!isRoot && (
            <>
              <button
                type="button"
                title="Subir"
                onClick={() => onMoveSibling(node.id, 'up')}
                className="cursor-pointer rounded p-0.5 text-[#8ea1bd] hover:bg-[#192334] hover:text-[#eef4ff]"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Bajar"
                onClick={() => onMoveSibling(node.id, 'down')}
                className="cursor-pointer rounded p-0.5 text-[#8ea1bd] hover:bg-[#192334] hover:text-[#eef4ff]"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Duplicar"
                onClick={() => onDuplicate(node.id)}
                className="cursor-pointer rounded p-0.5 text-[#8ea1bd] hover:bg-[#192334] hover:text-[#eef4ff]"
              >
                <Copy className="h-3 w-3" />
              </button>
            </>
          )}
          <button
            type="button"
            title={node.hidden ? 'Mostrar' : 'Ocultar'}
            onClick={() => onToggleHidden(node.id)}
            className="cursor-pointer rounded p-0.5 text-[#8ea1bd] hover:bg-[#192334] hover:text-[#eef4ff]"
          >
            {node.hidden ? (
              <EyeOff className="h-3 w-3 text-amber-400" />
            ) : (
              <Eye className="h-3 w-3" />
            )}
          </button>
          <button
            type="button"
            title={node.locked ? 'Desbloquear' : 'Bloquear'}
            onClick={() => onToggleLocked(node.id)}
            className="cursor-pointer rounded p-0.5 text-[#8ea1bd] hover:bg-[#192334] hover:text-[#eef4ff]"
          >
            {node.locked ? (
              <Lock className="h-3 w-3 text-rose-400" />
            ) : (
              <Unlock className="h-3 w-3" />
            )}
          </button>
          {!isRoot && !node.locked && (
            <button
              type="button"
              title="Eliminar"
              onClick={() => onDelete(node.id)}
              className="cursor-pointer rounded p-0.5 text-rose-400 hover:bg-rose-500/15"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="relative">
          {depth >= 0 && (
            <span
              aria-hidden="true"
              style={{ left: `${14 + depth * 12}px` }}
              className="pointer-events-none absolute top-0 bottom-1 w-px bg-[rgba(148,184,224,0.1)]"
            />
          )}
          {node.children!.map((child) => (
            <LayerRow
              key={child.id}
              node={child}
              depth={depth + 1}
              isRoot={false}
              selectedNodeId={selectedNodeId}
              collapsedIds={collapsedIds}
              onToggleExpand={onToggleExpand}
              query={query}
              onSelect={onSelect}
              onMoveSibling={onMoveSibling}
              onDuplicate={onDuplicate}
              onDelete={onDelete}
              onToggleHidden={onToggleHidden}
              onToggleLocked={onToggleLocked}
              onRename={onRename}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function NavigatorTreePanel(props: NavigatorTreePanelProps) {
  const [query, setQuery] = useState('');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  const allContainerIds = useMemo(() => {
    const ids = new Set<string>();
    collectContainerIds(props.root, ids);
    ids.delete(props.root.id);
    return ids;
  }, [props.root]);

  const normalizedQuery = query.trim().toLowerCase();
  const hasCollapsed = collapsedIds.size > 0;

  const toggleExpand = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (hasCollapsed) {
      setCollapsedIds(new Set());
    } else {
      setCollapsedIds(new Set(allContainerIds));
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#0c111a]">
      <div className="shrink-0 flex items-center gap-1.5 border-b border-[rgba(148,184,224,0.1)] p-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-2.5 py-1.5 focus-within:border-[#22d3ee]">
          <Search className="h-3.5 w-3.5 shrink-0 text-[#7c90ad]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar capas..."
            aria-label="Filtrar capas"
            className="w-full bg-transparent text-xs text-[#eef4ff] placeholder-[#5e7491] outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar filtro de capas"
              className="cursor-pointer text-[#7c90ad] hover:text-[#eef4ff]"
            >
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={toggleExpandAll}
          title={hasCollapsed ? 'Expandir todas las capas' : 'Contraer subcapas'}
          aria-label={hasCollapsed ? 'Expandir todas las capas' : 'Contraer subcapas'}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#8ea1bd] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
        >
          {hasCollapsed ? (
            <ChevronsUpDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronsDownUp className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain p-2">
        <p className="px-2 pb-1.5 text-[10px] text-[#64748b]">
          Doble clic para renombrar
        </p>
        <LayerRow
          node={props.root}
          depth={0}
          isRoot
          selectedNodeId={props.selectedNodeId}
          collapsedIds={collapsedIds}
          onToggleExpand={toggleExpand}
          query={normalizedQuery}
          onSelect={props.onSelect}
          onMoveSibling={props.onMoveSibling}
          onDuplicate={props.onDuplicate}
          onDelete={props.onDelete}
          onToggleHidden={props.onToggleHidden}
          onToggleLocked={props.onToggleLocked}
          onRename={props.onRename}
        />
      </div>
    </div>
  );
}
