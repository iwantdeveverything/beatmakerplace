import {
  BuilderNode,
  MotionSpec,
  ResponsiveEditScope,
  StyleProperties,
  ViewportMode,
  VisibilitySpec,
} from './builder-node.entity';
import {
  findParentNode,
  insertNode,
  moveNode,
  moveSibling,
  removeNode,
  renameNode,
  resetNodeViewportProps,
  resetNodeViewportStyle,
  syncNodeViewport,
  toggleNodeHidden,
  toggleNodeLocked,
  updateNodeMotion,
  updateNodeProps,
  updateNodeStyle,
  updateNodeVisibility,
} from './tree-operations';

export type HistoryCategory =
  | 'content'
  | 'style'
  | 'layout'
  | 'motion'
  | 'structure';

export type HistoryOperation =
  | { type: 'insert_node'; parentId: string; node: BuilderNode; index?: number }
  | { type: 'remove_node'; nodeId: string }
  | {
      type: 'move_node';
      nodeId: string;
      newParentId: string;
      newIndex?: number;
    }
  | { type: 'move_sibling'; nodeId: string; direction: 'up' | 'down' }
  | { type: 'duplicate_node'; sourceId: string; clonedNode: BuilderNode }
  | {
      type: 'update_props';
      nodeId: string;
      patch: Record<string, unknown>;
      viewport?: ViewportMode;
      scope?: ResponsiveEditScope;
    }
  | {
      type: 'update_style';
      nodeId: string;
      viewport: ViewportMode;
      patch: Partial<StyleProperties>;
      scope?: ResponsiveEditScope;
    }
  | { type: 'reset_viewport_style'; nodeId: string; viewport: ViewportMode }
  | { type: 'reset_viewport_props'; nodeId: string; viewport: ViewportMode }
  | {
      type: 'sync_viewport';
      nodeId: string;
      sourceViewport: ViewportMode;
      targetViewports: ViewportMode[];
      what: 'styles' | 'props' | 'both';
    }
  | { type: 'update_motion'; nodeId: string; motion: MotionSpec | undefined }
  | { type: 'update_visibility'; nodeId: string; visibility: VisibilitySpec }
  | { type: 'toggle_hidden'; nodeId: string }
  | { type: 'toggle_locked'; nodeId: string }
  | { type: 'rename_node'; nodeId: string; name: string };

export interface HistoryEntry {
  id: string;
  timestamp: number;
  label: string;
  detail?: string;
  nodeId: string;
  nodeName: string;
  category: HistoryCategory;
  enabled: boolean;
  coalesceKey?: string;
  op: HistoryOperation;
}

export interface HistoryLedger {
  baseTree: BuilderNode;
  entries: HistoryEntry[];
  cursor: number;
  maxEntries: number;
}

export interface PushHistoryInput {
  op: HistoryOperation;
  label: string;
  detail?: string;
  nodeId: string;
  nodeName: string;
  category: HistoryCategory;
  coalesceKey?: string;
  timestamp?: number;
  id?: string;
}

const DEFAULT_MAX_ENTRIES = 80;
const COALESCE_WINDOW_MS = 1200;

export function createHistoryLedger(
  baseTree: BuilderNode,
  maxEntries = DEFAULT_MAX_ENTRIES
): HistoryLedger {
  return {
    baseTree,
    entries: [],
    cursor: -1,
    maxEntries: Math.max(10, maxEntries),
  };
}

export function applyHistoryOperation(
  tree: BuilderNode,
  op: HistoryOperation
): BuilderNode {
  switch (op.type) {
    case 'insert_node':
      return insertNode(tree, op.parentId, op.node, op.index);
    case 'remove_node':
      return removeNode(tree, op.nodeId);
    case 'move_node':
      return moveNode(tree, op.nodeId, op.newParentId, op.newIndex);
    case 'move_sibling':
      return moveSibling(tree, op.nodeId, op.direction);
    case 'duplicate_node': {
      const parentInfo = findParentNode(tree, op.sourceId);
      if (!parentInfo) return tree;
      return insertNode(
        tree,
        parentInfo.parent.id,
        op.clonedNode,
        parentInfo.index + 1
      );
    }
    case 'update_props':
      return updateNodeProps(
        tree,
        op.nodeId,
        op.patch,
        op.viewport ?? 'desktop',
        op.scope ?? 'cascade'
      );
    case 'update_style':
      return updateNodeStyle(
        tree,
        op.nodeId,
        op.viewport,
        op.patch,
        op.scope ?? 'cascade'
      );
    case 'reset_viewport_style':
      return resetNodeViewportStyle(tree, op.nodeId, op.viewport);
    case 'reset_viewport_props':
      return resetNodeViewportProps(tree, op.nodeId, op.viewport);
    case 'sync_viewport':
      return syncNodeViewport(
        tree,
        op.nodeId,
        op.sourceViewport,
        op.targetViewports,
        op.what
      );
    case 'update_motion':
      return updateNodeMotion(tree, op.nodeId, op.motion);
    case 'update_visibility':
      return updateNodeVisibility(tree, op.nodeId, op.visibility);
    case 'toggle_hidden':
      return toggleNodeHidden(tree, op.nodeId);
    case 'toggle_locked':
      return toggleNodeLocked(tree, op.nodeId);
    case 'rename_node':
      return renameNode(tree, op.nodeId, op.name);
  }
}

export function materializeHistory(ledger: HistoryLedger): {
  tree: BuilderNode;
  appliedIds: Set<string>;
  noopIds: Set<string>;
} {
  let tree = ledger.baseTree;
  const appliedIds = new Set<string>();
  const noopIds = new Set<string>();
  const upper = Math.min(ledger.cursor, ledger.entries.length - 1);

  for (let i = 0; i <= upper; i += 1) {
    const entry = ledger.entries[i];
    if (!entry.enabled) continue;
    const nextTree = applyHistoryOperation(tree, entry.op);
    if (nextTree === tree) {
      noopIds.add(entry.id);
    } else {
      appliedIds.add(entry.id);
      tree = nextTree;
    }
  }

  return { tree, appliedIds, noopIds };
}

function mergeCoalescedOp(
  prevOp: HistoryOperation,
  nextOp: HistoryOperation
): HistoryOperation | null {
  if (prevOp.type === 'update_props' && nextOp.type === 'update_props') {
    if (
      prevOp.nodeId !== nextOp.nodeId ||
      (prevOp.viewport ?? 'desktop') !== (nextOp.viewport ?? 'desktop') ||
      (prevOp.scope ?? 'cascade') !== (nextOp.scope ?? 'cascade')
    ) {
      return null;
    }
    return {
      ...prevOp,
      patch: { ...prevOp.patch, ...nextOp.patch },
    };
  }
  if (prevOp.type === 'update_style' && nextOp.type === 'update_style') {
    if (
      prevOp.nodeId !== nextOp.nodeId ||
      prevOp.viewport !== nextOp.viewport ||
      (prevOp.scope ?? 'cascade') !== (nextOp.scope ?? 'cascade')
    ) {
      return null;
    }
    return {
      ...prevOp,
      patch: { ...prevOp.patch, ...nextOp.patch },
    };
  }
  if (
    (prevOp.type === 'rename_node' && nextOp.type === 'rename_node') ||
    (prevOp.type === 'update_motion' && nextOp.type === 'update_motion') ||
    (prevOp.type === 'update_visibility' && nextOp.type === 'update_visibility')
  ) {
    if (prevOp.nodeId !== nextOp.nodeId) return null;
    return nextOp;
  }
  return null;
}

export function pushHistoryOperation(
  ledger: HistoryLedger,
  input: PushHistoryInput
): HistoryLedger {
  const timestamp = input.timestamp ?? Date.now();
  const baseEntries = ledger.entries.slice(0, Math.max(0, ledger.cursor + 1));
  const latest = baseEntries[baseEntries.length - 1];

  if (
    input.coalesceKey &&
    latest &&
    latest.enabled &&
    latest.coalesceKey === input.coalesceKey &&
    timestamp - latest.timestamp <= COALESCE_WINDOW_MS
  ) {
    const mergedOp = mergeCoalescedOp(latest.op, input.op);
    if (mergedOp) {
      const updatedEntries = [...baseEntries];
      updatedEntries[updatedEntries.length - 1] = {
        ...latest,
        timestamp,
        label: input.label,
        detail: input.detail,
        nodeName: input.nodeName,
        op: mergedOp,
      };
      return {
        ...ledger,
        entries: updatedEntries,
        cursor: updatedEntries.length - 1,
      };
    }
  }

  const entry: HistoryEntry = {
    id:
      input.id ??
      `h-${timestamp.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp,
    label: input.label,
    detail: input.detail,
    nodeId: input.nodeId,
    nodeName: input.nodeName,
    category: input.category,
    enabled: true,
    coalesceKey: input.coalesceKey,
    op: input.op,
  };

  let nextBaseTree = ledger.baseTree;
  const nextEntries = [...baseEntries, entry];

  while (nextEntries.length > ledger.maxEntries) {
    const oldest = nextEntries.shift();
    if (oldest && oldest.enabled) {
      nextBaseTree = applyHistoryOperation(nextBaseTree, oldest.op);
    }
  }

  return {
    ...ledger,
    baseTree: nextBaseTree,
    entries: nextEntries,
    cursor: nextEntries.length - 1,
  };
}

export function undoHistory(ledger: HistoryLedger): HistoryLedger {
  if (ledger.cursor < 0) return ledger;
  return { ...ledger, cursor: ledger.cursor - 1 };
}

export function redoHistory(ledger: HistoryLedger): HistoryLedger {
  if (ledger.cursor >= ledger.entries.length - 1) return ledger;
  return { ...ledger, cursor: ledger.cursor + 1 };
}

export function jumpToHistoryIndex(
  ledger: HistoryLedger,
  targetIndex: number
): HistoryLedger {
  const clamped = Math.max(
    -1,
    Math.min(ledger.entries.length - 1, Math.round(targetIndex))
  );
  if (clamped === ledger.cursor) return ledger;
  return { ...ledger, cursor: clamped };
}

export function toggleHistoryEntry(
  ledger: HistoryLedger,
  entryId: string
): HistoryLedger {
  const idx = ledger.entries.findIndex((e) => e.id === entryId);
  if (idx < 0) return ledger;
  const nextEntries = ledger.entries.map((entry, i) =>
    i === idx ? { ...entry, enabled: !entry.enabled } : entry
  );
  return { ...ledger, entries: nextEntries };
}

/**
 * Pulls a single undone/future entry forward right after the current cursor
 * (skipping intermediate undone steps), or re-enables a disabled active entry.
 */
export function cherryPickHistoryEntry(
  ledger: HistoryLedger,
  entryId: string
): HistoryLedger {
  const idx = ledger.entries.findIndex((e) => e.id === entryId);
  if (idx < 0) return ledger;

  if (idx <= ledger.cursor) {
    if (ledger.entries[idx].enabled) return ledger;
    const nextEntries = ledger.entries.map((entry, i) =>
      i === idx ? { ...entry, enabled: true } : entry
    );
    return { ...ledger, entries: nextEntries };
  }

  const nextEntries = [...ledger.entries];
  const [picked] = nextEntries.splice(idx, 1);
  const insertAt = Math.min(nextEntries.length, Math.max(0, ledger.cursor + 1));
  nextEntries.splice(insertAt, 0, { ...picked, enabled: true });

  return {
    ...ledger,
    entries: nextEntries,
    cursor: insertAt,
  };
}

export function removeHistoryEntry(
  ledger: HistoryLedger,
  entryId: string
): HistoryLedger {
  const idx = ledger.entries.findIndex((e) => e.id === entryId);
  if (idx < 0) return ledger;

  const nextEntries = ledger.entries.filter((_, i) => i !== idx);
  const nextCursor =
    idx <= ledger.cursor
      ? Math.max(-1, ledger.cursor - 1)
      : Math.min(ledger.cursor, nextEntries.length - 1);

  return {
    ...ledger,
    entries: nextEntries,
    cursor: nextCursor,
  };
}

export function pruneDisabledHistoryEntries(
  ledger: HistoryLedger
): HistoryLedger {
  let removedBeforeCursor = 0;
  const nextEntries = ledger.entries.filter((entry, idx) => {
    if (!entry.enabled) {
      if (idx <= ledger.cursor) removedBeforeCursor += 1;
      return false;
    }
    return true;
  });

  if (nextEntries.length === ledger.entries.length) return ledger;

  const nextCursor = Math.max(
    -1,
    Math.min(nextEntries.length - 1, ledger.cursor - removedBeforeCursor)
  );

  return {
    ...ledger,
    entries: nextEntries,
    cursor: nextCursor,
  };
}

function viewportBadge(vp: ViewportMode): string {
  if (vp === 'mobile') return 'Móvil';
  if (vp === 'tablet') return 'Tablet';
  return 'Desktop';
}

export function formatScopeBadge(
  vp: ViewportMode,
  scope: ResponsiveEditScope = 'cascade'
): string {
  const vpLabel = viewportBadge(vp);
  if (scope === 'current') return `${vpLabel} · Solo`;
  if (scope === 'all') return `${vpLabel} · Todos`;
  return `${vpLabel} · Cascada`;
}

export function describeStylePatch(
  patch: Partial<StyleProperties>,
  viewport: ViewportMode,
  scope?: ResponsiveEditScope
): {
  label: string;
  detail: string;
  category: HistoryCategory;
  coalesceKeySuffix: string;
} {
  const keys = Object.keys(patch) as Array<keyof StyleProperties>;
  const vpLabel = scope ? formatScopeBadge(viewport, scope) : viewportBadge(viewport);

  if (
    keys.includes('display') ||
    keys.includes('flexDirection') ||
    keys.includes('gridCols') ||
    keys.includes('flexWrap') ||
    keys.includes('justifyContent') ||
    keys.includes('alignItems') ||
    keys.includes('flex') ||
    keys.includes('alignSelf') ||
    keys.includes('gap')
  ) {
    let label = 'Ajustar layout';
    if (patch.display === 'grid' && patch.gridCols) {
      label = `Layout: Grid ${patch.gridCols} cols`;
    } else if (patch.flexDirection === 'row') {
      label = 'Layout: Flex Fila';
    } else if (patch.flexDirection === 'column') {
      label = 'Layout: Flex Columna';
    } else if (keys.length === 1 && keys[0] === 'gap') {
      label = `Gap (${patch.gap || 'auto'})`;
    } else if (keys.length === 1 && keys[0] === 'flex') {
      label = 'Proporción Flex';
    } else if (keys.length === 1 && keys[0] === 'flexWrap') {
      label = `Flex Wrap (${patch.flexWrap || 'auto'})`;
    } else if (keys.length === 1 && keys[0] === 'alignSelf') {
      label = 'Align Self';
    }
    return {
      label,
      detail: vpLabel,
      category: 'layout',
      coalesceKeySuffix: keys.sort().join(','),
    };
  }

  if (keys.length === 1) {
    const key = keys[0];
    const val = patch[key];
    const valStr =
      typeof val === 'string' && val.length <= 24 ? val : undefined;

    switch (key) {
      case 'fontFamily':
        return {
          label: `Fuente · ${valStr || 'Sistema'}`,
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'fontFamily',
        };
      case 'fontSize':
        return {
          label: `Tamaño de fuente${valStr ? ` (${valStr})` : ''}`,
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'fontSize',
        };
      case 'fontWeight':
        return {
          label: `Peso fuente (${valStr || 'auto'})`,
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'fontWeight',
        };
      case 'color':
        return {
          label: 'Color de texto',
          detail: valStr ? `${valStr} · ${vpLabel}` : vpLabel,
          category: 'style',
          coalesceKeySuffix: 'color',
        };
      case 'backgroundColor':
        return {
          label: 'Color de fondo',
          detail: valStr ? `${valStr} · ${vpLabel}` : vpLabel,
          category: 'style',
          coalesceKeySuffix: 'backgroundColor',
        };
      case 'backgroundGradient':
        return {
          label: 'Degradado de fondo',
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'backgroundGradient',
        };
      case 'backgroundImage':
        return {
          label: 'Imagen de fondo',
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'backgroundImage',
        };
      case 'opacity':
        return {
          label: `Opacidad (${Math.round(Number(val ?? 1) * 100)}%)`,
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'opacity',
        };
      case 'borderRadius':
        return {
          label: `Radio de borde (${valStr || 'auto'})`,
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'borderRadius',
        };
      case 'boxShadow':
        return {
          label: 'Sombra',
          detail: vpLabel,
          category: 'style',
          coalesceKeySuffix: 'boxShadow',
        };
      default:
        break;
    }

    if (key.startsWith('padding')) {
      return {
        label: 'Ajustar padding',
        detail: `${valStr || 'auto'} · ${vpLabel}`,
        category: 'layout',
        coalesceKeySuffix: key,
      };
    }
    if (key.startsWith('margin')) {
      return {
        label: 'Ajustar margen',
        detail: `${valStr || 'auto'} · ${vpLabel}`,
        category: 'layout',
        coalesceKeySuffix: key,
      };
    }
    if (key.startsWith('border')) {
      return {
        label: 'Ajustar borde',
        detail: vpLabel,
        category: 'style',
        coalesceKeySuffix: key,
      };
    }
  }

  return {
    label: 'Editar estilo',
    detail: vpLabel,
    category: 'style',
    coalesceKeySuffix: keys.sort().join(','),
  };
}
