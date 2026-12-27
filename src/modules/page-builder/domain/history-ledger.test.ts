import { describe, expect, it } from 'vitest';
import { createDefaultNode, findNodeById } from './tree-operations';
import { resolveCascadedStyle, resolveNodeProps } from './responsive';
import {
  cherryPickHistoryEntry,
  createHistoryLedger,
  describeStylePatch,
  formatScopeBadge,
  jumpToHistoryIndex,
  materializeHistory,
  pruneDisabledHistoryEntries,
  pushHistoryOperation,
  redoHistory,
  removeHistoryEntry,
  toggleHistoryEntry,
  undoHistory,
} from './history-ledger';

function buildFixture() {
  const root = createDefaultNode('container', () => 'root');
  const heading = createDefaultNode('heading', () => 'h1');
  heading.props = { text: 'Original', tag: 'h1' };
  root.children = [heading];
  return root;
}

describe('Page Builder Command-Sourced History Ledger', () => {
  it('supports linear undo, redo, and jumping to any step including base', () => {
    let ledger = createHistoryLedger(buildFixture());

    ledger = pushHistoryOperation(ledger, {
      id: 'e1',
      timestamp: 1000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Texto 1',
      category: 'content',
      op: { type: 'update_props', nodeId: 'h1', patch: { text: 'Paso 1' } },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e2',
      timestamp: 3000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Texto 2',
      category: 'content',
      op: { type: 'update_props', nodeId: 'h1', patch: { text: 'Paso 2' } },
    });

    expect(findNodeById(materializeHistory(ledger).tree, 'h1')?.props.text).toBe('Paso 2');

    ledger = undoHistory(ledger);
    expect(findNodeById(materializeHistory(ledger).tree, 'h1')?.props.text).toBe('Paso 1');

    ledger = jumpToHistoryIndex(ledger, -1);
    expect(findNodeById(materializeHistory(ledger).tree, 'h1')?.props.text).toBe('Original');

    ledger = redoHistory(ledger);
    expect(findNodeById(materializeHistory(ledger).tree, 'h1')?.props.text).toBe('Paso 1');

    ledger = jumpToHistoryIndex(ledger, 1);
    expect(findNodeById(materializeHistory(ledger).tree, 'h1')?.props.text).toBe('Paso 2');
  });

  it('skips and re-enables a single step without undoing later steps', () => {
    let ledger = createHistoryLedger(buildFixture());
    const btn = createDefaultNode('button', () => 'btn1');

    ledger = pushHistoryOperation(ledger, {
      id: 'e1',
      timestamp: 1000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Cambiar texto',
      category: 'content',
      op: { type: 'update_props', nodeId: 'h1', patch: { text: 'Nuevo Título' } },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e2',
      timestamp: 2000,
      nodeId: 'root',
      nodeName: 'Root',
      label: 'Layout: Flex Fila',
      category: 'layout',
      op: {
        type: 'update_style',
        nodeId: 'root',
        viewport: 'desktop',
        patch: { flexDirection: 'row' },
      },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e3',
      timestamp: 3000,
      nodeId: 'btn1',
      nodeName: 'Botón',
      label: 'Insertar Botón',
      category: 'structure',
      op: { type: 'insert_node', parentId: 'root', node: btn },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e4',
      timestamp: 4000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Color de texto',
      category: 'style',
      op: {
        type: 'update_style',
        nodeId: 'h1',
        viewport: 'desktop',
        patch: { color: '#22d3ee' },
      },
    });

    // Skip step e2 (layout row) while keeping e1, e3, e4
    ledger = toggleHistoryEntry(ledger, 'e2');
    const afterSkip = materializeHistory(ledger).tree;
    expect(findNodeById(afterSkip, 'h1')?.props.text).toBe('Nuevo Título');
    expect(findNodeById(afterSkip, 'root')?.styles.desktop?.flexDirection).toBe('column');
    expect(findNodeById(afterSkip, 'btn1')).not.toBeNull();
    expect(findNodeById(afterSkip, 'h1')?.styles.desktop?.color).toBe('#22d3ee');

    // Re-enable e2
    ledger = toggleHistoryEntry(ledger, 'e2');
    expect(findNodeById(materializeHistory(ledger).tree, 'root')?.styles.desktop?.flexDirection).toBe('row');
  });

  it('cherry-picks a future undone step while skipping intermediate steps', () => {
    let ledger = createHistoryLedger(buildFixture());
    const btn = createDefaultNode('button', () => 'btn1');

    ledger = pushHistoryOperation(ledger, {
      id: 'e1',
      timestamp: 1000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Texto',
      category: 'content',
      op: { type: 'update_props', nodeId: 'h1', patch: { text: 'Paso 1' } },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e2',
      timestamp: 2000,
      nodeId: 'root',
      nodeName: 'Root',
      label: 'Layout fila',
      category: 'layout',
      op: {
        type: 'update_style',
        nodeId: 'root',
        viewport: 'desktop',
        patch: { flexDirection: 'row' },
      },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e3',
      timestamp: 3000,
      nodeId: 'btn1',
      nodeName: 'Botón',
      label: 'Insertar botón',
      category: 'structure',
      op: { type: 'insert_node', parentId: 'root', node: btn },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e4',
      timestamp: 4000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Color cian',
      category: 'style',
      op: {
        type: 'update_style',
        nodeId: 'h1',
        viewport: 'desktop',
        patch: { color: '#22d3ee' },
      },
    });

    // Undo back to step 1 (index 0)
    ledger = jumpToHistoryIndex(ledger, 0);
    // Cherry-pick step 4 (e4) directly
    ledger = cherryPickHistoryEntry(ledger, 'e4');

    expect(ledger.cursor).toBe(1);
    expect(ledger.entries.map((e) => e.id)).toEqual(['e1', 'e4', 'e2', 'e3']);

    const tree = materializeHistory(ledger).tree;
    expect(findNodeById(tree, 'h1')?.props.text).toBe('Paso 1');
    expect(findNodeById(tree, 'h1')?.styles.desktop?.color).toBe('#22d3ee');
    expect(findNodeById(tree, 'root')?.styles.desktop?.flexDirection).toBe('column');
    expect(findNodeById(tree, 'btn1')).toBeNull();
  });

  it('flags dependent steps as no-op when target node creation is skipped', () => {
    let ledger = createHistoryLedger(buildFixture());
    const btn = createDefaultNode('button', () => 'btn1');

    ledger = pushHistoryOperation(ledger, {
      id: 'insert-btn',
      timestamp: 1000,
      nodeId: 'btn1',
      nodeName: 'Botón',
      label: 'Insertar botón',
      category: 'structure',
      op: { type: 'insert_node', parentId: 'root', node: btn },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'style-btn',
      timestamp: 2000,
      nodeId: 'btn1',
      nodeName: 'Botón',
      label: 'Color botón',
      category: 'style',
      op: {
        type: 'update_style',
        nodeId: 'btn1',
        viewport: 'desktop',
        patch: { color: '#f43f5e' },
      },
    });

    ledger = toggleHistoryEntry(ledger, 'insert-btn');
    const result = materializeHistory(ledger);
    expect(findNodeById(result.tree, 'btn1')).toBeNull();
    expect(result.noopIds.has('style-btn')).toBe(true);
  });

  it('coalesces rapid edits with same coalesceKey and keeps distinct keys separate', () => {
    let ledger = createHistoryLedger(buildFixture());

    ledger = pushHistoryOperation(ledger, {
      id: 'e1',
      timestamp: 1000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Tamaño',
      category: 'style',
      coalesceKey: 'style:h1:desktop:fontSize',
      op: {
        type: 'update_style',
        nodeId: 'h1',
        viewport: 'desktop',
        patch: { fontSize: '36px' },
      },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'e2',
      timestamp: 1500,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Tamaño',
      category: 'style',
      coalesceKey: 'style:h1:desktop:fontSize',
      op: {
        type: 'update_style',
        nodeId: 'h1',
        viewport: 'desktop',
        patch: { fontSize: '42px' },
      },
    });
    // Different style key -> separate entry
    ledger = pushHistoryOperation(ledger, {
      id: 'e3',
      timestamp: 1700,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Color',
      category: 'style',
      coalesceKey: 'style:h1:desktop:color',
      op: {
        type: 'update_style',
        nodeId: 'h1',
        viewport: 'desktop',
        patch: { color: '#22d3ee' },
      },
    });

    expect(ledger.entries.length).toBe(2);
    const h1 = findNodeById(materializeHistory(ledger).tree, 'h1');
    expect(h1?.styles.desktop?.fontSize).toBe('42px');
    expect(h1?.styles.desktop?.color).toBe('#22d3ee');
  });

  it('removes individual entries, prunes disabled entries, and folds overflow into baseTree', () => {
    let ledger = createHistoryLedger(buildFixture(), 10);

    for (let i = 1; i <= 12; i += 1) {
      ledger = pushHistoryOperation(ledger, {
        id: `e${i}`,
        timestamp: i * 2000,
        nodeId: 'h1',
        nodeName: 'Título',
        label: `Paso ${i}`,
        category: 'content',
        op: { type: 'update_props', nodeId: 'h1', patch: { text: `T${i}` } },
      });
    }

    expect(ledger.entries.length).toBe(10);
    expect(ledger.baseTree.children?.[0]?.props.text).toBe('T2');

    ledger = toggleHistoryEntry(ledger, 'e5');
    ledger = removeHistoryEntry(ledger, 'e6');
    expect(ledger.entries.find((e) => e.id === 'e6')).toBeUndefined();

    ledger = pruneDisabledHistoryEntries(ledger);
    expect(ledger.entries.find((e) => e.id === 'e5')).toBeUndefined();
    expect(findNodeById(materializeHistory(ledger).tree, 'h1')?.props.text).toBe('T12');
  });

  it('describes style patches cleanly in Spanish', () => {
    expect(
      describeStylePatch({ display: 'flex', flexDirection: 'row' }, 'desktop')
    ).toMatchObject({ label: 'Layout: Flex Fila', category: 'layout' });
    expect(describeStylePatch({ fontFamily: 'Syne' }, 'mobile')).toMatchObject({
      label: 'Fuente · Syne',
      detail: 'Móvil',
      category: 'style',
    });
    expect(formatScopeBadge('mobile', 'current')).toBe('Móvil · Solo');
    expect(formatScopeBadge('desktop', 'all')).toBe('Desktop · Todos');
  });

  it('replays, skips, and cherry-picks scoped responsive props, styles, and sync_viewport', () => {
    let ledger = createHistoryLedger(buildFixture());

    ledger = pushHistoryOperation(ledger, {
      id: 'r1',
      timestamp: 1000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Editar texto',
      detail: 'Móvil · Solo',
      category: 'content',
      op: {
        type: 'update_props',
        nodeId: 'h1',
        viewport: 'mobile',
        scope: 'current',
        patch: { text: 'Texto Móvil' },
      },
    });
    ledger = pushHistoryOperation(ledger, {
      id: 'r2',
      timestamp: 2000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Color de texto',
      detail: 'Desktop · Solo',
      category: 'style',
      op: {
        type: 'update_style',
        nodeId: 'h1',
        viewport: 'desktop',
        scope: 'current',
        patch: { color: '#22d3ee' },
      },
    });

    const materialized = materializeHistory(ledger).tree;
    const h1 = findNodeById(materialized, 'h1')!;
    expect(resolveNodeProps(h1, 'desktop').text).toBe('Original');
    expect(resolveNodeProps(h1, 'mobile').text).toBe('Texto Móvil');
    expect(resolveCascadedStyle(h1.styles, 'desktop').color).toBe('#22d3ee');
    expect(resolveCascadedStyle(h1.styles, 'mobile').color).toBe('#eef4ff');

    // Sync mobile -> all
    ledger = pushHistoryOperation(ledger, {
      id: 'r3',
      timestamp: 3000,
      nodeId: 'h1',
      nodeName: 'Título',
      label: 'Aplicar a todos',
      category: 'layout',
      op: {
        type: 'sync_viewport',
        nodeId: 'h1',
        sourceViewport: 'mobile',
        targetViewports: ['desktop', 'tablet', 'mobile'],
        what: 'props',
      },
    });
    expect(resolveNodeProps(findNodeById(materializeHistory(ledger).tree, 'h1')!, 'desktop').text).toBe('Texto Móvil');

    // Skip sync_viewport selectively
    ledger = toggleHistoryEntry(ledger, 'r3');
    expect(resolveNodeProps(findNodeById(materializeHistory(ledger).tree, 'h1')!, 'desktop').text).toBe('Original');
  });
});
