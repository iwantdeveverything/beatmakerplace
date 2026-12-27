'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Layers,
  LayoutGrid,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BuilderNode,
  BuilderNodeType,
  ViewportMode,
  isContainerNodeType,
  sanitizeSlug,
} from '../../domain/builder-node.entity';
import type { BuilderPageDocument } from '../../domain/builder-page.entity';
import {
  createDefaultNode,
  duplicateNode,
  findNodeById,
  findParentNode,
  insertNode,
  moveNode,
  moveSibling,
  removeNode,
  renameNode,
  resetNodeViewportStyle,
  toggleNodeHidden,
  toggleNodeLocked,
  updateNodeMotion,
  updateNodeProps,
  updateNodeStyle,
  updateNodeVisibility,
} from '../../domain/tree-operations';
import { usePageBuilder } from '../../context/PageBuilderContext';
import {
  TurnstileField,
  verifyTurnstileOrThrow,
} from '../../../security/components/TurnstileField';
import { HwButton, HwRack } from '../../../../components/hardware';
import { StudioTopBar } from './StudioTopBar';
import { StudioDockPanel } from './StudioDockPanel';
import {
  BubblePos,
  CanvasZoom,
  FloatingRect,
  PANEL_BOUNDS,
  PanelMode,
  STUDIO_PANELS_STORAGE_KEY,
  StudioPanelsLayout,
  clampBubblePos,
  clampFloatingRect,
  createDefaultPanelsLayout,
  parseStoredPanelsLayout,
} from './panel-layout';
import { WidgetLibraryPanel } from './WidgetLibraryPanel';
import { NavigatorTreePanel } from './NavigatorTreePanel';
import { StudioCanvas } from './StudioCanvas';
import { InspectorPanel } from './InspectorPanel';

type LeftTab = 'widgets' | 'layers';
type PendingAction =
  | { type: 'save_draft' }
  | { type: 'publish' }
  | { type: 'delete_page' }
  | { type: 'reset_template' }
  | { type: 'create_page'; slug: string; title: string };

const MAX_HISTORY = 50;

export function BuilderStudio() {
  const { pages, useCases, upsertLocalPage, removeLocalPage } = usePageBuilder();
  const [activeSlug, setActiveSlug] = useState<string>('home');
  const [workingDoc, setWorkingDoc] = useState<BuilderPageDocument | null>(null);
  const [historyPast, setHistoryPast] = useState<BuilderNode[]>([]);
  const [historyFuture, setHistoryFuture] = useState<BuilderNode[]>([]);
  const [dirty, setDirty] = useState(false);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<LeftTab>('widgets');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [canvasZoom, setCanvasZoom] = useState<CanvasZoom>('auto');
  const [panelsLayout, setPanelsLayout] = useState<StudioPanelsLayout>(() =>
    createDefaultPanelsLayout()
  );
  const [topFloatingPanel, setTopFloatingPanel] = useState<'left' | 'right'>('right');
  const [panelsHydrated, setPanelsHydrated] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [previewExitNodeId, setPreviewExitNodeId] = useState<string | null>(null);

  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');

  // Turnstile-gated commit modal for Save Draft / Publish / Delete / Reset
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [committing, setCommitting] = useState(false);

  const activeDoc = useMemo(() => {
    if (workingDoc && workingDoc.slug === activeSlug) return workingDoc;
    return pages.find((p) => p.slug === activeSlug) ?? pages[0] ?? null;
  }, [workingDoc, activeSlug, pages]);

  const showToast = useCallback((kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadPage = useCallback(
    (slug: string) => {
      const target = pages.find((p) => p.slug === slug);
      if (!target) return;
      setActiveSlug(target.slug);
      setWorkingDoc(JSON.parse(JSON.stringify(target)) as BuilderPageDocument);
      setHistoryPast([]);
      setHistoryFuture([]);
      setSelectedNodeId(target.draftTree.id);
      setDirty(false);
      setPreviewExitNodeId(null);
    },
    [pages]
  );

  // Sync initial selection when activeDoc becomes available
  const effectiveDoc = activeDoc;
  const currentTree = effectiveDoc?.draftTree ?? null;
  const selectedNode =
    currentTree && selectedNodeId
      ? findNodeById(currentTree, selectedNodeId)
      : null;

  const commitTree = useCallback(
    (updater: (prev: BuilderNode) => BuilderNode, recordHistory = true) => {
      setWorkingDoc((prev) => {
        const base =
          prev && prev.slug === activeSlug
            ? prev
            : pages.find((p) => p.slug === activeSlug) ?? pages[0];
        if (!base) return prev;
        const nextTree = updater(base.draftTree);
        if (nextTree === base.draftTree) return base;
        if (recordHistory) {
          setHistoryPast((past) => [
            ...past.slice(-(MAX_HISTORY - 1)),
            base.draftTree,
          ]);
          setHistoryFuture([]);
        }
        setDirty(true);
        return { ...base, draftTree: nextTree };
      });
    },
    [activeSlug, pages]
  );

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0 || !effectiveDoc) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((past) => past.slice(0, -1));
    setHistoryFuture((future) => [effectiveDoc.draftTree, ...future.slice(0, MAX_HISTORY - 1)]);
    setWorkingDoc({ ...effectiveDoc, draftTree: previous });
    setDirty(true);
  }, [historyPast, effectiveDoc]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0 || !effectiveDoc) return;
    const [next, ...rest] = historyFuture;
    setHistoryFuture(rest);
    setHistoryPast((past) => [...past.slice(-(MAX_HISTORY - 1)), effectiveDoc.draftTree]);
    setWorkingDoc({ ...effectiveDoc, draftTree: next });
    setDirty(true);
  }, [historyFuture, effectiveDoc]);

  // Hydrate saved panel layout after mount (zero SSR hydration mismatch)
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(STUDIO_PANELS_STORAGE_KEY);
        setPanelsLayout(
          parseStoredPanelsLayout(raw, window.innerWidth, window.innerHeight)
        );
      } catch {
        setPanelsLayout(
          createDefaultPanelsLayout(window.innerWidth, window.innerHeight)
        );
      } finally {
        setPanelsHydrated(true);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Persist panel layout changes
  useEffect(() => {
    if (!panelsHydrated) return;
    try {
      window.localStorage.setItem(
        STUDIO_PANELS_STORAGE_KEY,
        JSON.stringify(panelsLayout)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [panelsLayout, panelsHydrated]);

  // Keep floating panels and minimized bubbles inside viewport on window resize
  useEffect(() => {
    const handleResize = () => {
      setPanelsLayout((prev) => ({
        left: {
          ...prev.left,
          floatRect: clampFloatingRect(
            prev.left.floatRect,
            window.innerWidth,
            window.innerHeight
          ),
          bubblePos: clampBubblePos(
            prev.left.bubblePos,
            window.innerWidth,
            window.innerHeight
          ),
        },
        right: {
          ...prev.right,
          floatRect: clampFloatingRect(
            prev.right.floatRect,
            window.innerWidth,
            window.innerHeight
          ),
          bubblePos: clampBubblePos(
            prev.right.bubblePos,
            window.innerWidth,
            window.innerHeight
          ),
        },
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const setPanelMode = useCallback((side: 'left' | 'right', mode: PanelMode) => {
    setPanelsLayout((prev) => ({
      ...prev,
      [side]: {
        ...prev[side],
        mode,
        previousMode: mode === 'floating' || mode === 'docked' ? mode : prev[side].previousMode,
      },
    }));
    if (mode === 'floating') setTopFloatingPanel(side);
  }, []);

  const minimizePanel = useCallback((side: 'left' | 'right') => {
    setPanelsLayout((prev) => {
      const current = prev[side];
      if (current.mode === 'hidden') return prev;
      const previousMode: 'docked' | 'floating' =
        current.mode === 'floating' ? 'floating' : 'docked';
      const bubblePos =
        current.mode === 'floating'
          ? clampBubblePos(
              { x: current.floatRect.x, y: current.floatRect.y },
              window.innerWidth,
              window.innerHeight
            )
          : current.bubblePos;
      return {
        ...prev,
        [side]: { ...current, mode: 'hidden', previousMode, bubblePos },
      };
    });
  }, []);

  const restorePanel = useCallback(
    (side: 'left' | 'right') => {
      if (panelsLayout[side].previousMode === 'floating') {
        setTopFloatingPanel(side);
      }
      setPanelsLayout((prev) => ({
        ...prev,
        [side]: { ...prev[side], mode: prev[side].previousMode },
      }));
    },
    [panelsLayout]
  );

  const setPanelBubblePos = useCallback((side: 'left' | 'right', bubblePos: BubblePos) => {
    setPanelsLayout((prev) => ({
      ...prev,
      [side]: { ...prev[side], bubblePos },
    }));
  }, []);

  const setPanelDockedWidth = useCallback((side: 'left' | 'right', dockedWidth: number) => {
    setPanelsLayout((prev) => ({
      ...prev,
      [side]: { ...prev[side], dockedWidth },
    }));
  }, []);

  const setPanelFloatRect = useCallback((side: 'left' | 'right', floatRect: FloatingRect) => {
    setPanelsLayout((prev) => ({
      ...prev,
      [side]: { ...prev[side], floatRect },
    }));
  }, []);

  const toggleLeftPanel = useCallback(() => {
    if (panelsLayout.left.mode === 'hidden') {
      restorePanel('left');
    } else {
      minimizePanel('left');
    }
  }, [panelsLayout.left.mode, restorePanel, minimizePanel]);

  const toggleRightPanel = useCallback(() => {
    if (panelsLayout.right.mode === 'hidden') {
      restorePanel('right');
    } else {
      minimizePanel('right');
    }
  }, [panelsLayout.right.mode, restorePanel, minimizePanel]);

  const toggleFloatBoth = useCallback(() => {
    setPanelsLayout((prev) => {
      const nextMode: 'docked' | 'floating' =
        prev.left.mode === 'floating' && prev.right.mode === 'floating'
          ? 'docked'
          : 'floating';
      return {
        left: { ...prev.left, mode: nextMode, previousMode: nextMode },
        right: { ...prev.right, mode: nextMode, previousMode: nextMode },
      };
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (inInput) return;

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (e.key === '[') {
        e.preventDefault();
        toggleLeftPanel();
      } else if (e.key === ']') {
        e.preventDefault();
        toggleRightPanel();
      } else if (e.key === '\\') {
        e.preventDefault();
        setPanelsLayout((prev) => {
          const anyVisible =
            prev.left.mode !== 'hidden' || prev.right.mode !== 'hidden';
          if (anyVisible) {
            return {
              left:
                prev.left.mode === 'hidden'
                  ? prev.left
                  : {
                      ...prev.left,
                      mode: 'hidden',
                      previousMode: prev.left.mode === 'floating' ? 'floating' : 'docked',
                      bubblePos:
                        prev.left.mode === 'floating'
                          ? clampBubblePos(
                              { x: prev.left.floatRect.x, y: prev.left.floatRect.y },
                              window.innerWidth,
                              window.innerHeight
                            )
                          : prev.left.bubblePos,
                    },
              right:
                prev.right.mode === 'hidden'
                  ? prev.right
                  : {
                      ...prev.right,
                      mode: 'hidden',
                      previousMode: prev.right.mode === 'floating' ? 'floating' : 'docked',
                      bubblePos:
                        prev.right.mode === 'floating'
                          ? clampBubblePos(
                              { x: prev.right.floatRect.x, y: prev.right.floatRect.y },
                              window.innerWidth,
                              window.innerHeight
                            )
                          : prev.right.bubblePos,
                    },
            };
          }
          return {
            left: { ...prev.left, mode: prev.left.previousMode },
            right: { ...prev.right, mode: prev.right.previousMode },
          };
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, toggleLeftPanel, toggleRightPanel]);

  const handleInsertWidget = useCallback(
    (type: BuilderNodeType, targetContainerId?: string) => {
      if (!currentTree) return;
      const newNode = createDefaultNode(type);
      let parentId = targetContainerId || currentTree.id;
      let insertIndex: number | undefined;

      if (!targetContainerId && selectedNodeId) {
        const sel = findNodeById(currentTree, selectedNodeId);
        if (sel && isContainerNodeType(sel.type)) {
          parentId = sel.id;
        } else {
          const parentInfo = findParentNode(currentTree, selectedNodeId);
          if (parentInfo) {
            parentId = parentInfo.parent.id;
            insertIndex = parentInfo.index + 1;
          }
        }
      }

      commitTree((tree) => insertNode(tree, parentId, newNode, insertIndex));
      setSelectedNodeId(newNode.id);
    },
    [currentTree, selectedNodeId, commitTree]
  );

  const handleCreateCustomPage = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newPageTitle.trim();
    const cleanSlug = sanitizeSlug(newPageSlug || cleanTitle);
    if (!cleanTitle || !cleanSlug) {
      showToast('err', 'Ingresa un título y slug válidos para la página.');
      return;
    }
    setShowNewPageModal(false);
    setPendingAction({ type: 'create_page', slug: cleanSlug, title: cleanTitle });
  };

  const executePendingAction = async () => {
    if (!pendingAction || committing) return;
    if (pendingAction.type !== 'create_page' && !effectiveDoc) return;
    setCommitting(true);
    try {
      await verifyTurnstileOrThrow(turnstileToken, 'admin_page_builder_save');

      if (pendingAction.type === 'create_page') {
        const created = await useCases.createCustomPage(
          pendingAction.slug,
          pendingAction.title
        );
        upsertLocalPage(created);
        setActiveSlug(created.slug);
        setWorkingDoc(created);
        setSelectedNodeId(created.draftTree.id);
        setHistoryPast([]);
        setHistoryFuture([]);
        setDirty(false);
        setNewPageTitle('');
        setNewPageSlug('');
        showToast('ok', `Página /p/${created.slug} creada en borrador.`);
      } else if (pendingAction.type === 'save_draft' && effectiveDoc) {
        const saved = await useCases.saveDraft(effectiveDoc);
        upsertLocalPage(saved);
        setWorkingDoc(saved);
        setDirty(false);
        showToast('ok', 'Borrador guardado correctamente.');
      } else if (pendingAction.type === 'publish' && effectiveDoc) {
        const published = await useCases.publishPage(effectiveDoc);
        upsertLocalPage(published);
        setWorkingDoc(published);
        setDirty(false);
        showToast('ok', `Página "${published.title}" publicada en vivo.`);
      } else if (pendingAction.type === 'delete_page' && effectiveDoc) {
        await useCases.deleteCustomPage(effectiveDoc.slug);
        removeLocalPage(effectiveDoc.slug);
        setActiveSlug('home');
        setWorkingDoc(null);
        setDirty(false);
        showToast('ok', 'Landing page eliminada.');
      } else if (pendingAction.type === 'reset_template' && effectiveDoc) {
        const reset = await useCases.resetToDefaultTemplate(effectiveDoc.slug);
        upsertLocalPage(reset);
        setWorkingDoc(reset);
        setHistoryPast([]);
        setHistoryFuture([]);
        setSelectedNodeId(reset.draftTree.id);
        setDirty(false);
        showToast('ok', 'Plantilla predeterminada restaurada.');
      }

      setPendingAction(null);
    } catch (err) {
      showToast(
        'err',
        err instanceof Error ? err.message : 'Error al ejecutar la acción.'
      );
    } finally {
      setCommitting(false);
      setTurnstileResetKey((k) => k + 1);
    }
  };

  if (!effectiveDoc || !currentTree) {
    return null;
  }

  const editorCallbacks = {
    selectedNodeId,
    hoveredNodeId,
    rootId: currentTree.id,
    previewMode,
    replayNonce,
    previewExitNodeId,
    onSelect: (id: string) => setSelectedNodeId(id),
    onHover: (id: string | null) => setHoveredNodeId(id),
    onMoveSibling: (id: string, dir: 'up' | 'down') =>
      commitTree((tree) => moveSibling(tree, id, dir)),
    onDuplicate: (id: string) => {
      commitTree((tree) => {
        const res = duplicateNode(tree, id);
        if (res.newNodeId) setSelectedNodeId(res.newNodeId);
        return res.tree;
      });
    },
    onDelete: (id: string) => {
      commitTree((tree) => removeNode(tree, id));
      if (selectedNodeId === id) setSelectedNodeId(currentTree.id);
    },
    onSelectParent: (id: string) => {
      const parentInfo = findParentNode(currentTree, id);
      if (parentInfo) setSelectedNodeId(parentInfo.parent.id);
    },
    onInlineTextChange: (id: string, nextText: string) =>
      commitTree((tree) => updateNodeProps(tree, id, { text: nextText })),
    onDropWidget: (
      targetContainerId: string,
      payload:
        | { kind: 'new'; type: BuilderNodeType }
        | { kind: 'move'; nodeId: string },
      index?: number
    ) => {
      if (payload.kind === 'new') {
        handleInsertWidget(payload.type, targetContainerId);
      } else {
        commitTree((tree) =>
          moveNode(tree, payload.nodeId, targetContainerId, index)
        );
      }
    },
    onDropRelative: (
      targetNodeId: string,
      position: 'before' | 'after',
      payload:
        | { kind: 'new'; type: BuilderNodeType }
        | { kind: 'move'; nodeId: string }
    ) => {
      const parentInfo = findParentNode(currentTree, targetNodeId);
      if (!parentInfo) return;
      const insertIndex =
        position === 'before' ? parentInfo.index : parentInfo.index + 1;
      if (payload.kind === 'new') {
        const newNode = createDefaultNode(payload.type);
        commitTree((tree) =>
          insertNode(tree, parentInfo.parent.id, newNode, insertIndex)
        );
        setSelectedNodeId(newNode.id);
      } else {
        commitTree((tree) =>
          moveNode(tree, payload.nodeId, parentInfo.parent.id, insertIndex)
        );
      }
    },
    onQuickAddInto: (containerId: string) => {
      setSelectedNodeId(containerId);
      setLeftTab('widgets');
      setPanelsLayout((prev) =>
        prev.left.mode === 'hidden'
          ? { ...prev, left: { ...prev.left, mode: prev.left.previousMode } }
          : prev
      );
    },
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#06090f] text-[var(--hw-ink)]">
      <StudioTopBar
        pages={pages}
        activePage={effectiveDoc}
        dirty={dirty}
        viewport={viewport}
        canvasZoom={canvasZoom}
        leftMode={panelsLayout.left.mode}
        rightMode={panelsLayout.right.mode}
        previewMode={previewMode}
        canUndo={historyPast.length > 0}
        canRedo={historyFuture.length > 0}
        onSelectPage={loadPage}
        onNewPage={() => setShowNewPageModal(true)}
        onDeletePage={() => setPendingAction({ type: 'delete_page' })}
        onViewportChange={setViewport}
        onCanvasZoomChange={setCanvasZoom}
        onToggleLeftPanel={toggleLeftPanel}
        onToggleRightPanel={toggleRightPanel}
        onToggleFloatBoth={toggleFloatBoth}
        onTogglePreview={() => setPreviewMode((v) => !v)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onReplayAnimations={() => {
          setPreviewExitNodeId(null);
          setReplayNonce((n) => n + 1);
        }}
        onResetTemplate={() => setPendingAction({ type: 'reset_template' })}
        onSaveDraft={() => setPendingAction({ type: 'save_draft' })}
        onPublish={() => setPendingAction({ type: 'publish' })}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold shadow-2xl ${
            toast.kind === 'ok'
              ? 'border-teal-400/50 bg-[#071924] text-teal-300'
              : 'border-rose-500/50 bg-rose-950/90 text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Dockable / Resizable / Floating Panel: Widgets + Layers */}
        {!previewMode && (
          <StudioDockPanel
            side="left"
            title="Widgets & Capas"
            state={panelsLayout.left}
            zIndex={topFloatingPanel === 'left' ? 45 : 42}
            onFocus={() => setTopFloatingPanel('left')}
            onModeChange={(mode) => setPanelMode('left', mode)}
            onMinimize={() => minimizePanel('left')}
            onRestore={() => restorePanel('left')}
            onDockedWidthChange={(w) => setPanelDockedWidth('left', w)}
            onFloatRectChange={(rect) => setPanelFloatRect('left', rect)}
            onBubblePosChange={(pos) => setPanelBubblePos('left', pos)}
            onResetWidth={() =>
              setPanelDockedWidth('left', PANEL_BOUNDS.left.default)
            }
          >
            <div className="grid shrink-0 grid-cols-2 gap-1 border-b border-[var(--hw-bezel)] bg-[var(--hw-well)] p-1.5">
              <button
                type="button"
                onClick={() => setLeftTab('widgets')}
                className={`hw-key flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold ${
                  leftTab === 'widgets'
                    ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
                    : 'text-[var(--hw-ink-muted)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Widgets
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('layers')}
                className={`hw-key flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-bold ${
                  leftTab === 'layers'
                    ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
                    : 'text-[var(--hw-ink-muted)]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" /> Capas
              </button>
            </div>

            <div className="min-h-0 flex-1">
              {leftTab === 'widgets' ? (
                <WidgetLibraryPanel
                  onInsertWidget={(type) => handleInsertWidget(type)}
                />
              ) : (
                <NavigatorTreePanel
                  root={currentTree}
                  selectedNodeId={selectedNodeId}
                  onSelect={(id) => setSelectedNodeId(id)}
                  onMoveSibling={(id, dir) =>
                    commitTree((tree) => moveSibling(tree, id, dir))
                  }
                  onDuplicate={(id) => {
                    commitTree((tree) => {
                      const res = duplicateNode(tree, id);
                      if (res.newNodeId) setSelectedNodeId(res.newNodeId);
                      return res.tree;
                    });
                  }}
                  onDelete={(id) => {
                    commitTree((tree) => removeNode(tree, id));
                    if (selectedNodeId === id) setSelectedNodeId(currentTree.id);
                  }}
                  onToggleHidden={(id) =>
                    commitTree((tree) => toggleNodeHidden(tree, id))
                  }
                  onToggleLocked={(id) =>
                    commitTree((tree) => toggleNodeLocked(tree, id))
                  }
                  onRename={(id, name) =>
                    commitTree((tree) => renameNode(tree, id, name))
                  }
                />
              )}
            </div>
          </StudioDockPanel>
        )}

        {/* Center Live Canvas */}
        <StudioCanvas
          root={currentTree}
          viewport={viewport}
          zoom={canvasZoom}
          editor={editorCallbacks}
        />

        {/* Right Dockable / Resizable / Floating Panel: Inspector */}
        {!previewMode && (
          <StudioDockPanel
            side="right"
            title="Inspector"
            state={panelsLayout.right}
            zIndex={topFloatingPanel === 'right' ? 45 : 42}
            onFocus={() => setTopFloatingPanel('right')}
            onModeChange={(mode) => setPanelMode('right', mode)}
            onMinimize={() => minimizePanel('right')}
            onRestore={() => restorePanel('right')}
            onDockedWidthChange={(w) => setPanelDockedWidth('right', w)}
            onFloatRectChange={(rect) => setPanelFloatRect('right', rect)}
            onBubblePosChange={(pos) => setPanelBubblePos('right', pos)}
            onResetWidth={() =>
              setPanelDockedWidth('right', PANEL_BOUNDS.right.default)
            }
          >
            <InspectorPanel
              node={selectedNode}
              viewport={viewport}
              onUpdateProps={(patch) => {
                if (!selectedNode) return;
                commitTree((tree) => updateNodeProps(tree, selectedNode.id, patch));
              }}
              onUpdateStyle={(patch) => {
                if (!selectedNode) return;
                commitTree((tree) =>
                  updateNodeStyle(tree, selectedNode.id, viewport, patch)
                );
              }}
              onResetViewport={() => {
                if (!selectedNode) return;
                commitTree((tree) =>
                  resetNodeViewportStyle(tree, selectedNode.id, viewport)
                );
              }}
              onUpdateMotion={(motion) => {
                if (!selectedNode) return;
                commitTree((tree) =>
                  updateNodeMotion(tree, selectedNode.id, motion)
                );
              }}
              onUpdateVisibility={(vis) => {
                if (!selectedNode) return;
                commitTree((tree) =>
                  updateNodeVisibility(tree, selectedNode.id, vis)
                );
              }}
              onRename={(name) => {
                if (!selectedNode) return;
                commitTree((tree) => renameNode(tree, selectedNode.id, name));
              }}
              onReplayEntrance={() => {
                setPreviewExitNodeId(null);
                setReplayNonce((n) => n + 1);
              }}
              onPreviewExit={() => {
                if (!selectedNode) return;
                setPreviewExitNodeId(selectedNode.id);
                window.setTimeout(() => setPreviewExitNodeId(null), 1200);
              }}
            />
          </StudioDockPanel>
        )}
      </div>

      {/* New Custom Page Modal */}
      {showNewPageModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <HwRack trim screws className="w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[var(--hw-ink)]">
                Nueva Landing Page (/p/...)
              </h2>
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                className="hw-key rounded-lg p-1 text-[var(--hw-ink-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomPage} className="space-y-3">
              <div>
                <label className="hw-label-silk mb-1 block text-[10px]">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={newPageTitle}
                  onChange={(e) => {
                    setNewPageTitle(e.target.value);
                    if (!newPageSlug) setNewPageSlug(sanitizeSlug(e.target.value));
                  }}
                  placeholder="Ej: Promo Pack Verano"
                  className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] px-3 py-2 text-sm text-[var(--hw-ink)] outline-none focus:border-[var(--hw-accent)]"
                />
              </div>
              <div>
                <label className="hw-label-silk mb-1 block text-[10px]">
                  Slug URL *
                </label>
                <input
                  type="text"
                  required
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(sanitizeSlug(e.target.value))}
                  placeholder="promo-pack-verano"
                  className="hw-well w-full rounded-xl border border-[var(--hw-bezel)] px-3 py-2 font-mono text-xs text-[var(--hw-accent)] outline-none focus:border-[var(--hw-accent)]"
                />
                <p className="mt-1 font-mono text-[10px] text-[var(--hw-ink-muted)]">
                  Ruta pública: /p/{newPageSlug || 'tu-slug'}
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <HwButton
                  type="button"
                  variant="key"
                  onClick={() => setShowNewPageModal(false)}
                  className="px-4 py-2 text-xs"
                >
                  Cancelar
                </HwButton>
                <HwButton
                  type="submit"
                  variant="accent"
                  className="px-4 py-2 text-xs"
                >
                  Crear Página
                </HwButton>
              </div>
            </form>
          </HwRack>
        </div>
      )}

      {/* Turnstile Security Gate Modal for Save / Publish / Delete / Reset */}
      {pendingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <HwRack trim screws className="w-full max-w-md space-y-4 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[var(--hw-accent)]" />
                <h2 className="text-base font-black text-[var(--hw-ink)]">
                  {pendingAction.type === 'publish'
                    ? 'Confirmar Publicación en Vivo'
                    : pendingAction.type === 'save_draft'
                      ? 'Confirmar Guardado de Borrador'
                      : pendingAction.type === 'create_page'
                        ? 'Confirmar Nueva Landing Page'
                        : pendingAction.type === 'delete_page'
                          ? 'Eliminar Landing Page'
                          : 'Restablecer Plantilla Original'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="hw-key rounded-lg p-1 text-[var(--hw-ink-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-[var(--hw-ink-muted)]">
              {pendingAction.type === 'delete_page'
                ? `Se eliminará permanentemente /p/${effectiveDoc.slug}.`
                : pendingAction.type === 'create_page'
                  ? `Completa la verificación de seguridad para crear /p/${pendingAction.slug}.`
                  : pendingAction.type === 'reset_template'
                    ? 'Se reemplazará el borrador y la versión publicada por la plantilla original de Analog Synth Lab.'
                    : `Completa la verificación de seguridad para aplicar los cambios en "${effectiveDoc.title}".`}
            </p>

            <TurnstileField
              action="admin_page_builder_save"
              onTokenChange={setTurnstileToken}
              resetKey={turnstileResetKey}
            />

            <div className="flex justify-end gap-2 pt-2">
              <HwButton
                type="button"
                variant="key"
                onClick={() => setPendingAction(null)}
                className="px-4 py-2 text-xs"
              >
                Cancelar
              </HwButton>
              <HwButton
                type="button"
                variant={pendingAction.type === 'delete_page' ? 'coral' : 'accent'}
                disabled={committing}
                onClick={executePendingAction}
                className="px-4 py-2 text-xs font-extrabold"
              >
                {committing ? 'Verificando...' : 'Confirmar'}
              </HwButton>
            </div>
          </HwRack>
        </div>
      )}
    </div>
  );
}
