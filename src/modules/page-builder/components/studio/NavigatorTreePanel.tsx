'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Trash2,
  Unlock,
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

function LayerRow({
  node,
  depth,
  isRoot,
  selectedNodeId,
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
}) {
  const [expanded, setExpanded] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(node.name);
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const isSelected = selectedNodeId === node.id;
  const meta = getWidgetMeta(node.type);

  return (
    <div>
      <div
        onClick={() => onSelect(node.id)}
        style={{ paddingLeft: `${8 + depth * 14}px` }}
        className={`group flex cursor-pointer items-center justify-between gap-1 rounded-lg py-1.5 pr-2 text-xs transition ${
          isSelected
            ? 'border border-[rgba(34,211,238,0.55)] bg-cyan-500/15 text-[var(--hw-accent)]'
            : 'border border-transparent text-[var(--hw-ink-muted)] hover:bg-white/5 hover:text-[var(--hw-ink)]'
        } ${node.hidden ? 'opacity-45' : ''}`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded((v) => !v);
              }}
              className="rounded p-0.5 hover:bg-white/10"
              aria-label={expanded ? 'Contraer' : 'Expandir'}
            >
              {expanded ? (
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
              className="hw-well w-full rounded px-1.5 py-0.5 text-[11px] text-[var(--hw-ink)] outline-none"
            />
          ) : (
            <span
              onDoubleClick={(e) => {
                e.stopPropagation();
                setDraftName(node.name);
                setEditing(true);
              }}
              className="truncate font-semibold"
              title={`${node.name} (${meta.label})`}
            >
              {node.name || meta.label}
            </span>
          )}
        </div>

        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-0.5 opacity-60 transition group-hover:opacity-100"
        >
          {!isRoot && (
            <>
              <button
                type="button"
                title="Subir"
                onClick={() => onMoveSibling(node.id, 'up')}
                className="rounded p-0.5 hover:bg-white/10"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Bajar"
                onClick={() => onMoveSibling(node.id, 'down')}
                className="rounded p-0.5 hover:bg-white/10"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Duplicar"
                onClick={() => onDuplicate(node.id)}
                className="rounded p-0.5 hover:bg-white/10"
              >
                <Copy className="h-3 w-3" />
              </button>
            </>
          )}
          <button
            type="button"
            title={node.hidden ? 'Mostrar' : 'Ocultar'}
            onClick={() => onToggleHidden(node.id)}
            className="rounded p-0.5 hover:bg-white/10"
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
            className="rounded p-0.5 hover:bg-white/10"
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
              className="rounded p-0.5 text-rose-400 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {hasChildren && expanded && (
        <div>
          {node.children!.map((child) => (
            <LayerRow
              key={child.id}
              node={child}
              depth={depth + 1}
              isRoot={false}
              selectedNodeId={selectedNodeId}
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
  return (
    <div className="h-full min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-2.5">
      <p className="hw-label-silk px-2 pb-2 text-[10px] text-[var(--hw-ink-muted)]">
        Doble clic en un nombre para renombrar
      </p>
      <LayerRow
        node={props.root}
        depth={0}
        isRoot
        selectedNodeId={props.selectedNodeId}
        onSelect={props.onSelect}
        onMoveSibling={props.onMoveSibling}
        onDuplicate={props.onDuplicate}
        onDelete={props.onDelete}
        onToggleHidden={props.onToggleHidden}
        onToggleLocked={props.onToggleLocked}
        onRename={props.onRename}
      />
    </div>
  );
}
