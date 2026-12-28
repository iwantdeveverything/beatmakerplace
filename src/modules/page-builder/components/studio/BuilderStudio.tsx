'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  History,
  Layers,
  LayoutGrid,
  X,
} from 'lucide-react';
import {
  BuilderNodeType,
  ResponsiveEditScope,
  ViewportMode,
  isContainerNodeType,
  sanitizeSlug,
} from '../../domain/builder-node.entity';
import {
  getViewportLabel,
  getVisibilitySummaryLabel,
} from '../../domain/responsive';
import type { BuilderPageDocument } from '../../domain/builder-page.entity';
import {
  cloneNodeWithNewIds,
  createDefaultNode,
  findNodeById,
  findParentNode,
  getWidgetMeta,
} from '../../domain/tree-operations';
import {
  HistoryCategory,
  HistoryLedger,
  HistoryOperation,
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
} from '../../domain/history-ledger';
import { usePageBuilder } from '../../context/PageBuilderContext';
import { revalidatePublishedPagesCache } from '../../infrastructure/revalidate-client';
import { AdminSecurityConfirmModal } from '../../../admin/components/AdminSecurityConfirmModal';
import {
  AdminButton,
  AdminField,
  AdminInput,
} from '../../../admin/components/ui/AdminPrimitives';
import { StudioTopBar } from './StudioTopBar';
import { StudioDockPanel } from './StudioDockPanel';
import { StudioSegmentedControl } from './StudioUiPrimitives';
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
import { HistoryPanel } from './HistoryPanel';
import { StudioCanvas } from './StudioCanvas';
import { InspectorPanel } from './InspectorPanel';
import type { ActiveBoxLayer } from './inspector/BoxModelInspector';
import { getViewportFromWidth } from '../renderer/style-resolver';

type LeftTab = 'widgets' | 'layers' | 'history';
type PendingAction =
  | { type: 'save_draft' }
  | { type: 'publish' }
  | { type: 'delete_page' }
  | { type: 'reset_template' }
  | { type: 'create_page'; slug: string; title: string };

export function BuilderStudio() {
  const {
    pages,
    useCases,
    refreshPages,
    upsertLocalPage,
    removeLocalPage,
  } = usePageBuilder();

  useEffect(() => {
    void refreshPages();
  }, [refreshPages]);
  const [activeSlug, setActiveSlug] = useState<string>('home');
  const [lastNonGlobalSlug, setLastNonGlobalSlug] = useState<string>('home');
  const [workingDoc, setWorkingDoc] = useState<BuilderPageDocument | null>(null);
  const [historyState, setHistoryState] = useState<{
    slug: string;
    ledger: HistoryLedger;
  } | null>(null);
  const [dirty, setDirty] = useState(false);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<LeftTab>('widgets');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [viewportWidth, setViewportWidth] = useState<number | null>(null);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [showBoxOverlay, setShowBoxOverlay] = useState(false);
  const [activeBoxLayer, setActiveBoxLayer] = useState<ActiveBoxLayer>(null);
  const [editScope, setEditScope] = useState<ResponsiveEditScope>('cascade');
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
      if (target.kind !== 'global-part') {
        setLastNonGlobalSlug(target.slug);
      }
      setWorkingDoc(JSON.parse(JSON.stringify(target)) as BuilderPageDocument);
      setHistoryState(null);
      setSelectedNodeId(target.draftTree.id);
      setDirty(false);
      setPreviewExitNodeId(null);
    },
    [pages]
  );

  // Derive active command-sourced history ledger & materialized tree
  const effectiveDoc = activeDoc;
  const activeLedger = useMemo(() => {
    if (!effectiveDoc) return null;
    if (historyState && historyState.slug === effectiveDoc.slug) {
      return historyState.ledger;
    }
    return createHistoryLedger(effectiveDoc.draftTree);
  }, [effectiveDoc, historyState]);

  const materialized = useMemo(
    () => (activeLedger ? materializeHistory(activeLedger) : null),
    [activeLedger]
  );

  const currentTree = materialized?.tree ?? effectiveDoc?.draftTree ?? null;
  const effectiveSelectedNodeId = useMemo(() => {
    if (!currentTree) return null;
    if (selectedNodeId && findNodeById(currentTree, selectedNodeId)) {
      return selectedNodeId;
    }
    return currentTree.children?.[0]?.id ?? currentTree.id;
  }, [currentTree, selectedNodeId]);

  const selectedNode =
    currentTree && effectiveSelectedNodeId
      ? findNodeById(currentTree, effectiveSelectedNodeId)
      : null;

  const getNodeLabel = useCallback(
    (id: string) => {
      if (!currentTree) return 'Elemento';
      const found = findNodeById(currentTree, id);
      if (!found) return 'Elemento';
      return found.name || getWidgetMeta(found.type).label;
    },
    [currentTree]
  );

  const recordOperation = useCallback(
    (
      op: HistoryOperation,
      meta: {
        label: string;
        detail?: string;
        nodeId: string;
        nodeName: string;
        category: HistoryCategory;
        coalesceKey?: string;
      }
    ) => {
      if (!effectiveDoc) return;
      const slug = effectiveDoc.slug;
      const fallbackBase = effectiveDoc.draftTree;
      const timestamp = Date.now();
      setHistoryState((prev) => {
        const base =
          prev && prev.slug === slug
            ? prev.ledger
            : createHistoryLedger(fallbackBase);
        const nextLedger = pushHistoryOperation(base, {
          op,
          ...meta,
          timestamp,
        });
        return { slug, ledger: nextLedger };
      });
      setDirty(true);
    },
    [effectiveDoc]
  );

  const updateLedger = useCallback(
    (updater: (ledger: HistoryLedger) => HistoryLedger, markDirty = true) => {
      if (!effectiveDoc) return;
      const slug = effectiveDoc.slug;
      const fallbackBase = effectiveDoc.draftTree;
      setHistoryState((prev) => {
        const base =
          prev && prev.slug === slug
            ? prev.ledger
            : createHistoryLedger(fallbackBase);
        const next = updater(base);
        if (next === base) return prev;
        return { slug, ledger: next };
      });
      if (markDirty) setDirty(true);
    },
    [effectiveDoc]
  );

  const handleUndo = useCallback(() => {
    updateLedger(undoHistory);
  }, [updateLedger]);

  const handleRedo = useCallback(() => {
    updateLedger(redoHistory);
  }, [updateLedger]);

  const handleJumpToHistory = useCallback(
    (index: number) => {
      updateLedger((ledger) => jumpToHistoryIndex(ledger, index));
    },
    [updateLedger]
  );

  const handleToggleHistoryEntry = useCallback(
    (entryId: string) => {
      updateLedger((ledger) => toggleHistoryEntry(ledger, entryId));
    },
    [updateLedger]
  );

  const handleCherryPickHistoryEntry = useCallback(
    (entryId: string) => {
      updateLedger((ledger) => cherryPickHistoryEntry(ledger, entryId));
    },
    [updateLedger]
  );

  const handleRemoveHistoryEntry = useCallback(
    (entryId: string) => {
      updateLedger((ledger) => removeHistoryEntry(ledger, entryId));
    },
    [updateLedger]
  );

  const handlePruneDisabledHistory = useCallback(() => {
    updateLedger(pruneDisabledHistoryEntries, false);
  }, [updateLedger]);

  const handleViewportPresetChange = useCallback((nextVp: ViewportMode) => {
    setViewport(nextVp);
    if (nextVp === 'desktop') setViewportWidth(null);
    else if (nextVp === 'tablet') setViewportWidth(768);
    else setViewportWidth(390);
  }, []);

  const handleViewportWidthChange = useCallback((nextWidth: number | null) => {
    setViewportWidth(nextWidth);
    if (nextWidth === null) {
      setViewport('desktop');
    } else {
      setViewport(getViewportFromWidth(nextWidth));
    }
  }, []);

  const openHistoryTab = useCallback(() => {
    setPreviewMode(false);
    setLeftTab('history');
    setPanelsLayout((prev) =>
      prev.left.mode === 'hidden'
        ? { ...prev, left: { ...prev.left, mode: prev.left.previousMode } }
        : prev
    );
  }, []);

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

  const handleInsertWidget = useCallback(
    (type: BuilderNodeType, targetContainerId?: string) => {
      if (!currentTree) return;
      const newNode = createDefaultNode(type);
      let parentId = targetContainerId || currentTree.id;
      let insertIndex: number | undefined;

      if (!targetContainerId && effectiveSelectedNodeId) {
        const sel = findNodeById(currentTree, effectiveSelectedNodeId);
        if (sel && isContainerNodeType(sel.type)) {
          parentId = sel.id;
        } else {
          const parentInfo = findParentNode(currentTree, effectiveSelectedNodeId);
          if (parentInfo) {
            parentId = parentInfo.parent.id;
            insertIndex = parentInfo.index + 1;
          }
        }
      }

      const meta = getWidgetMeta(type);
      recordOperation(
        { type: 'insert_node', parentId, node: newNode, index: insertIndex },
        {
          label: `Añadir ${meta.label}`,
          detail: `en ${getNodeLabel(parentId)}`,
          nodeId: newNode.id,
          nodeName: newNode.name || meta.label,
          category: 'structure',
        }
      );
      setSelectedNodeId(newNode.id);
    },
    [currentTree, effectiveSelectedNodeId, getNodeLabel, recordOperation]
  );

  const handleMoveSibling = useCallback(
    (id: string, dir: 'up' | 'down') => {
      if (!currentTree || id === currentTree.id) return;
      recordOperation(
        { type: 'move_sibling', nodeId: id, direction: dir },
        {
          label: dir === 'up' ? 'Mover arriba' : 'Mover abajo',
          nodeId: id,
          nodeName: getNodeLabel(id),
          category: 'structure',
        }
      );
    },
    [currentTree, getNodeLabel, recordOperation]
  );

  const handleDuplicateNode = useCallback(
    (id: string) => {
      if (!currentTree || id === currentTree.id) return;
      const source = findNodeById(currentTree, id);
      if (!source) return;
      const cloned = cloneNodeWithNewIds(source);
      const sourceLabel = source.name || getWidgetMeta(source.type).label;
      cloned.name = `${sourceLabel} (Copia)`;
      recordOperation(
        { type: 'duplicate_node', sourceId: id, clonedNode: cloned },
        {
          label: `Duplicar ${sourceLabel}`,
          nodeId: cloned.id,
          nodeName: cloned.name,
          category: 'structure',
        }
      );
      setSelectedNodeId(cloned.id);
    },
    [currentTree, recordOperation]
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      if (!currentTree || id === currentTree.id) return;
      const target = findNodeById(currentTree, id);
      if (!target || target.locked) return;
      const targetLabel = target.name || getWidgetMeta(target.type).label;
      recordOperation(
        { type: 'remove_node', nodeId: id },
        {
          label: `Eliminar ${targetLabel}`,
          nodeId: id,
          nodeName: targetLabel,
          category: 'structure',
        }
      );
      if (effectiveSelectedNodeId === id) setSelectedNodeId(currentTree.id);
    },
    [currentTree, effectiveSelectedNodeId, recordOperation]
  );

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

      if (mod) {
        const key = e.key.toLowerCase();
        if (key === 'z') {
          e.preventDefault();
          if (e.shiftKey) handleRedo();
          else handleUndo();
        } else if (key === 'y') {
          e.preventDefault();
          handleRedo();
        } else if (key === 's') {
          e.preventDefault();
          setPendingAction({ type: 'save_draft' });
        } else if (key === 'd') {
          if (currentTree && effectiveSelectedNodeId && effectiveSelectedNodeId !== currentTree.id) {
            e.preventDefault();
            handleDuplicateNode(effectiveSelectedNodeId);
          }
        } else if (key === 'h') {
          e.preventDefault();
          openHistoryTab();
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
        return;
      }

      if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        if (currentTree && effectiveSelectedNodeId && effectiveSelectedNodeId !== currentTree.id) {
          e.preventDefault();
          handleMoveSibling(effectiveSelectedNodeId, e.key === 'ArrowUp' ? 'up' : 'down');
        }
        return;
      }

      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        !pendingAction &&
        !showNewPageModal &&
        !previewMode &&
        currentTree &&
        effectiveSelectedNodeId &&
        effectiveSelectedNodeId !== currentTree.id
      ) {
        e.preventDefault();
        handleDeleteNode(effectiveSelectedNodeId);
        return;
      }

      if (
        e.key === 'Escape' &&
        !pendingAction &&
        !showNewPageModal &&
        currentTree &&
        effectiveSelectedNodeId &&
        effectiveSelectedNodeId !== currentTree.id
      ) {
        const parentInfo = findParentNode(currentTree, effectiveSelectedNodeId);
        setSelectedNodeId(parentInfo ? parentInfo.parent.id : currentTree.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleUndo,
    handleRedo,
    handleDuplicateNode,
    handleDeleteNode,
    handleMoveSibling,
    toggleLeftPanel,
    toggleRightPanel,
    openHistoryTab,
    currentTree,
    effectiveSelectedNodeId,
    pendingAction,
    showNewPageModal,
    previewMode,
  ]);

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

  // Called by AdminSecurityConfirmModal ONLY AFTER Turnstile token is verified once
  const executePendingAction = async () => {
    if (!pendingAction) return;
    if (pendingAction.type !== 'create_page' && !effectiveDoc) return;

    if (pendingAction.type === 'create_page') {
      const created = await useCases.createCustomPage(
        pendingAction.slug,
        pendingAction.title
      );
      upsertLocalPage(created);
      setActiveSlug(created.slug);
      setLastNonGlobalSlug(created.slug);
      setWorkingDoc(created);
      setSelectedNodeId(created.draftTree.id);
      setHistoryState(null);
      setDirty(false);
      setNewPageTitle('');
      setNewPageSlug('');
      showToast('ok', `Página /p/${created.slug} creada en borrador.`);
    } else if (pendingAction.type === 'save_draft' && effectiveDoc) {
      const docToSave = currentTree
        ? { ...effectiveDoc, draftTree: currentTree }
        : effectiveDoc;
      const saved = await useCases.saveDraft(docToSave);
      upsertLocalPage(saved);
      setWorkingDoc(saved);
      setDirty(false);
      showToast('ok', 'Borrador guardado correctamente.');
    } else if (pendingAction.type === 'publish' && effectiveDoc) {
      const docToPublish = currentTree
        ? { ...effectiveDoc, draftTree: currentTree }
        : effectiveDoc;
      const published = await useCases.publishPage(docToPublish);
      upsertLocalPage(published);
      setWorkingDoc(published);
      setDirty(false);
      const revalidated = await revalidatePublishedPagesCache();
      showToast(
        'ok',
        revalidated
          ? `Página "${published.title}" publicada en vivo.`
          : `Página "${published.title}" publicada. El caché público se actualizará en breve.`
      );
    } else if (pendingAction.type === 'delete_page' && effectiveDoc) {
      await useCases.deleteCustomPage(effectiveDoc.slug);
      removeLocalPage(effectiveDoc.slug);
      setActiveSlug('home');
      setLastNonGlobalSlug((prev) =>
        prev === effectiveDoc.slug ? 'home' : prev
      );
      setWorkingDoc(null);
      setHistoryState(null);
      setDirty(false);
      const revalidated = await revalidatePublishedPagesCache();
      showToast(
        'ok',
        revalidated
          ? 'Landing page eliminada.'
          : 'Landing page eliminada. El caché público se actualizará en breve.'
      );
    } else if (pendingAction.type === 'reset_template' && effectiveDoc) {
      const reset = await useCases.resetToDefaultTemplate(effectiveDoc.slug);
      upsertLocalPage(reset);
      setWorkingDoc(reset);
      setHistoryState(null);
      setSelectedNodeId(reset.draftTree.id);
      setDirty(false);
      const revalidated = await revalidatePublishedPagesCache();
      showToast(
        'ok',
        revalidated
          ? 'Plantilla predeterminada restaurada.'
          : 'Plantilla restaurada. El caché público se actualizará en breve.'
      );
    }

    setPendingAction(null);
  };

  const headerDoc = useMemo(
    () => pages.find((p) => p.slug === 'header') ?? null,
    [pages]
  );
  const footerDoc = useMemo(
    () => pages.find((p) => p.slug === 'footer') ?? null,
    [pages]
  );
  const playerDoc = useMemo(
    () => pages.find((p) => p.slug === 'player') ?? null,
    [pages]
  );
  const homeDoc = useMemo(
    () => pages.find((p) => p.slug === 'home') ?? null,
    [pages]
  );

  const editorCallbacks = useMemo(
    () => ({
      selectedNodeId: effectiveSelectedNodeId,
      rootId: currentTree?.id ?? '',
      previewMode,
      replayNonce,
      previewExitNodeId,
      showBoxOverlay,
      activeBoxLayer,
      onSelect: (id: string) => setSelectedNodeId(id),
      onMoveSibling: handleMoveSibling,
      onDuplicate: handleDuplicateNode,
      onDelete: handleDeleteNode,
      onSelectParent: (id: string) => {
        if (!currentTree) return;
        const parentInfo = findParentNode(currentTree, id);
        if (parentInfo) setSelectedNodeId(parentInfo.parent.id);
      },
      onInlineTextChange: (id: string, nextText: string) =>
        recordOperation(
          {
            type: 'update_props',
            nodeId: id,
            patch: { text: nextText },
            viewport,
            scope: editScope,
          },
          {
            label: 'Editar texto',
            detail: `${formatScopeBadge(viewport, editScope)} · ${nextText.slice(0, 20) || 'vacío'}`,
            nodeId: id,
            nodeName: getNodeLabel(id),
            category: 'content',
            coalesceKey: `props:${id}:${viewport}:${editScope}:text`,
          }
        ),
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
          recordOperation(
            {
              type: 'move_node',
              nodeId: payload.nodeId,
              newParentId: targetContainerId,
              newIndex: index,
            },
            {
              label: 'Mover elemento',
              detail: `a ${getNodeLabel(targetContainerId)}`,
              nodeId: payload.nodeId,
              nodeName: getNodeLabel(payload.nodeId),
              category: 'structure',
            }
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
        if (!currentTree) return;
        const parentInfo = findParentNode(currentTree, targetNodeId);
        if (!parentInfo) return;
        const insertIndex =
          position === 'before' ? parentInfo.index : parentInfo.index + 1;
        if (payload.kind === 'new') {
          const newNode = createDefaultNode(payload.type);
          const meta = getWidgetMeta(payload.type);
          recordOperation(
            {
              type: 'insert_node',
              parentId: parentInfo.parent.id,
              node: newNode,
              index: insertIndex,
            },
            {
              label: `Añadir ${meta.label}`,
              detail: `en ${getNodeLabel(parentInfo.parent.id)}`,
              nodeId: newNode.id,
              nodeName: newNode.name || meta.label,
              category: 'structure',
            }
          );
          setSelectedNodeId(newNode.id);
        } else {
          recordOperation(
            {
              type: 'move_node',
              nodeId: payload.nodeId,
              newParentId: parentInfo.parent.id,
              newIndex: insertIndex,
            },
            {
              label: 'Reordenar elemento',
              detail: position === 'before' ? 'antes de destino' : 'después de destino',
              nodeId: payload.nodeId,
              nodeName: getNodeLabel(payload.nodeId),
              category: 'structure',
            }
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
    }),
    [
      effectiveSelectedNodeId,
      currentTree,
      previewMode,
      replayNonce,
      previewExitNodeId,
      showBoxOverlay,
      activeBoxLayer,
      handleMoveSibling,
      handleDuplicateNode,
      handleDeleteNode,
      handleInsertWidget,
      recordOperation,
      viewport,
      editScope,
      getNodeLabel,
    ]
  );

  if (!effectiveDoc || !currentTree) {
    return null;
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#090d14] text-[#eef4ff]">
      <StudioTopBar
        pages={pages}
        activePage={effectiveDoc}
        dirty={dirty}
        viewport={viewport}
        canvasZoom={canvasZoom}
        leftMode={panelsLayout.left.mode}
        rightMode={panelsLayout.right.mode}
        previewMode={previewMode}
        canUndo={Boolean(activeLedger && activeLedger.cursor >= 0)}
        canRedo={Boolean(
          activeLedger && activeLedger.cursor < activeLedger.entries.length - 1
        )}
        historyCount={activeLedger?.entries.length ?? 0}
        historyOpen={leftTab === 'history' && panelsLayout.left.mode !== 'hidden'}
        onSelectPage={loadPage}
        onToggleGlobalPart={(slug) =>
          loadPage(effectiveDoc.slug === slug ? lastNonGlobalSlug : slug)
        }
        onNewPage={() => setShowNewPageModal(true)}
        onDeletePage={() => setPendingAction({ type: 'delete_page' })}
        onViewportChange={handleViewportPresetChange}
        onCanvasZoomChange={setCanvasZoom}
        onToggleLeftPanel={toggleLeftPanel}
        onToggleRightPanel={toggleRightPanel}
        onToggleFloatBoth={toggleFloatBoth}
        onTogglePreview={() => setPreviewMode((v) => !v)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenHistory={openHistoryTab}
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
          role={toast.kind === 'err' ? 'alert' : 'status'}
          className={`fixed right-5 bottom-5 z-[60] flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-[0_14px_32px_rgba(0,0,0,0.65)] backdrop-blur-md ${
            toast.kind === 'ok'
              ? 'border-teal-500/35 bg-[#0b1f20]/95 text-teal-100'
              : 'border-rose-500/40 bg-[#251018]/95 text-rose-100'
          }`}
        >
          {toast.kind === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-400" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          )}
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Cerrar notificación"
            className="cursor-pointer rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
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
            <div className="shrink-0 border-b border-[rgba(148,184,224,0.12)] px-2.5 py-1.5">
              <StudioSegmentedControl
                size="sm"
                fullWidth
                ariaLabel="Secciones del panel izquierdo"
                value={leftTab}
                onChange={setLeftTab}
                options={[
                  {
                    id: 'widgets',
                    label: 'Widgets',
                    icon: <LayoutGrid className="h-3 w-3 shrink-0" />,
                  },
                  {
                    id: 'layers',
                    label: 'Capas',
                    icon: <Layers className="h-3 w-3 shrink-0" />,
                  },
                  {
                    id: 'history',
                    label:
                      activeLedger && activeLedger.entries.length > 0
                        ? `Hist. (${activeLedger.entries.length})`
                        : 'Historial',
                    icon: <History className="h-3 w-3 shrink-0" />,
                  },
                ]}
              />
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {leftTab === 'widgets' ? (
                <WidgetLibraryPanel
                  onInsertWidget={(type) => handleInsertWidget(type)}
                />
              ) : leftTab === 'layers' ? (
                <NavigatorTreePanel
                  root={currentTree}
                  selectedNodeId={effectiveSelectedNodeId}
                  onSelect={(id) => setSelectedNodeId(id)}
                  onMoveSibling={handleMoveSibling}
                  onDuplicate={handleDuplicateNode}
                  onDelete={handleDeleteNode}
                  onToggleHidden={(id) => {
                    const target = findNodeById(currentTree, id);
                    recordOperation(
                      { type: 'toggle_hidden', nodeId: id },
                      {
                        label: target?.hidden ? 'Mostrar capa' : 'Ocultar capa',
                        nodeId: id,
                        nodeName: getNodeLabel(id),
                        category: 'structure',
                      }
                    );
                  }}
                  onToggleLocked={(id) => {
                    const target = findNodeById(currentTree, id);
                    recordOperation(
                      { type: 'toggle_locked', nodeId: id },
                      {
                        label: target?.locked ? 'Desbloquear capa' : 'Bloquear capa',
                        nodeId: id,
                        nodeName: getNodeLabel(id),
                        category: 'structure',
                      }
                    );
                  }}
                  onRename={(id, name) =>
                    recordOperation(
                      { type: 'rename_node', nodeId: id, name },
                      {
                        label: 'Renombrar capa',
                        detail: name,
                        nodeId: id,
                        nodeName: name || getNodeLabel(id),
                        category: 'structure',
                        coalesceKey: `rename:${id}`,
                      }
                    )
                  }
                />
              ) : (
                activeLedger && (
                  <HistoryPanel
                    ledger={activeLedger}
                    noopIds={materialized?.noopIds ?? new Set()}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    onJumpTo={handleJumpToHistory}
                    onToggleEntry={handleToggleHistoryEntry}
                    onCherryPickEntry={handleCherryPickHistoryEntry}
                    onRemoveEntry={handleRemoveHistoryEntry}
                    onPruneDisabled={handlePruneDisabledHistory}
                    onSelectNode={(id) => {
                      if (findNodeById(currentTree, id)) {
                        setSelectedNodeId(id);
                      }
                    }}
                  />
                )
              )}
            </div>
          </StudioDockPanel>
        )}

        {/* Center Live Canvas */}
        <StudioCanvas
          root={currentTree}
          activePageSlug={effectiveDoc.slug}
          activePageKind={effectiveDoc.kind}
          viewport={viewport}
          viewportWidth={viewportWidth}
          viewportHeight={viewportHeight}
          zoom={canvasZoom}
          showBoxOverlay={showBoxOverlay}
          headerTree={headerDoc?.draftTree ?? null}
          footerTree={footerDoc?.draftTree ?? null}
          playerTree={playerDoc?.draftTree ?? null}
          homePreviewTree={homeDoc?.draftTree ?? null}
          onViewportWidthChange={handleViewportWidthChange}
          onViewportHeightChange={setViewportHeight}
          onToggleBoxOverlay={() => setShowBoxOverlay((v) => !v)}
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
              isRoot={selectedNode?.id === currentTree.id}
              onSelectParent={
                selectedNode && selectedNode.id !== currentTree.id
                  ? () => {
                      const parentInfo = findParentNode(currentTree, selectedNode.id);
                      if (parentInfo) setSelectedNodeId(parentInfo.parent.id);
                    }
                  : undefined
              }
              viewport={viewport}
              editScope={editScope}
              showBoxOverlay={showBoxOverlay}
              onToggleBoxOverlay={() => setShowBoxOverlay((v) => !v)}
              onHoverBoxLayer={setActiveBoxLayer}
              onEditScopeChange={setEditScope}
              onUpdateProps={(patch) => {
                if (!selectedNode) return;
                const keys = Object.keys(patch).sort().join(',');
                const label =
                  keys === 'text'
                    ? 'Editar texto'
                    : keys === 'label'
                      ? 'Editar etiqueta'
                      : keys === 'title'
                        ? 'Editar título'
                        : keys === 'subtitle'
                          ? 'Editar subtítulo'
                          : `Editar contenido (${keys})`;
                recordOperation(
                  {
                    type: 'update_props',
                    nodeId: selectedNode.id,
                    patch,
                    viewport,
                    scope: editScope,
                  },
                  {
                    label,
                    detail: formatScopeBadge(viewport, editScope),
                    nodeId: selectedNode.id,
                    nodeName: selectedNode.name || getWidgetMeta(selectedNode.type).label,
                    category: 'content',
                    coalesceKey: `props:${selectedNode.id}:${viewport}:${editScope}:${keys}`,
                  }
                );
              }}
              onResetViewportProps={() => {
                if (!selectedNode || viewport === 'desktop') return;
                recordOperation(
                  {
                    type: 'reset_viewport_props',
                    nodeId: selectedNode.id,
                    viewport,
                  },
                  {
                    label: 'Heredar contenido de Desktop',
                    detail: getViewportLabel(viewport),
                    nodeId: selectedNode.id,
                    nodeName: selectedNode.name || getWidgetMeta(selectedNode.type).label,
                    category: 'content',
                  }
                );
              }}
              onUpdateStyle={(patch) => {
                if (!selectedNode) return;
                const desc = describeStylePatch(patch, viewport, editScope);
                recordOperation(
                  {
                    type: 'update_style',
                    nodeId: selectedNode.id,
                    viewport,
                    patch,
                    scope: editScope,
                  },
                  {
                    label: desc.label,
                    detail: desc.detail,
                    nodeId: selectedNode.id,
                    nodeName: selectedNode.name || getWidgetMeta(selectedNode.type).label,
                    category: desc.category,
                    coalesceKey: `style:${selectedNode.id}:${viewport}:${editScope}:${desc.coalesceKeySuffix}`,
                  }
                );
              }}
              onResetViewport={() => {
                if (!selectedNode) return;
                recordOperation(
                  {
                    type: 'reset_viewport_style',
                    nodeId: selectedNode.id,
                    viewport,
                  },
                  {
                    label: 'Restablecer estilos',
                    detail: getViewportLabel(viewport),
                    nodeId: selectedNode.id,
                    nodeName: selectedNode.name || getWidgetMeta(selectedNode.type).label,
                    category: 'style',
                  }
                );
              }}
              onSyncViewportToAll={(what) => {
                if (!selectedNode) return;
                const vpLabel = getViewportLabel(viewport);
                const label =
                  what === 'styles'
                    ? `Aplicar estilo de ${vpLabel} a todos`
                    : what === 'props'
                      ? `Aplicar contenido de ${vpLabel} a todos`
                      : `Aplicar ${vpLabel} a todos`;
                recordOperation(
                  {
                    type: 'sync_viewport',
                    nodeId: selectedNode.id,
                    sourceViewport: viewport,
                    targetViewports: ['desktop', 'tablet', 'mobile'],
                    what,
                  },
                  {
                    label,
                    detail: 'Desktop · Tablet · Móvil',
                    nodeId: selectedNode.id,
                    nodeName: selectedNode.name || getWidgetMeta(selectedNode.type).label,
                    category: what === 'props' ? 'content' : 'layout',
                  }
                );
              }}
              onUpdateMotion={(motion) => {
                if (!selectedNode) return;
                recordOperation(
                  { type: 'update_motion', nodeId: selectedNode.id, motion },
                  {
                    label: 'Configurar animación',
                    detail:
                      motion && motion.entrance !== 'none'
                        ? motion.entrance
                        : 'Motion',
                    nodeId: selectedNode.id,
                    nodeName: selectedNode.name || getWidgetMeta(selectedNode.type).label,
                    category: 'motion',
                    coalesceKey: `motion:${selectedNode.id}`,
                  }
                );
              }}
              onUpdateVisibility={(vis) => {
                if (!selectedNode) return;
                const visLabel = getVisibilitySummaryLabel(vis) ?? 'Todos los dispositivos';
                recordOperation(
                  {
                    type: 'update_visibility',
                    nodeId: selectedNode.id,
                    visibility: vis,
                  },
                  {
                    label: `Visibilidad: ${visLabel}`,
                    nodeId: selectedNode.id,
                    nodeName: selectedNode.name || getWidgetMeta(selectedNode.type).label,
                    category: 'layout',
                    coalesceKey: `visibility:${selectedNode.id}`,
                  }
                );
              }}
              onRename={(name) => {
                if (!selectedNode) return;
                recordOperation(
                  { type: 'rename_node', nodeId: selectedNode.id, name },
                  {
                    label: 'Renombrar capa',
                    detail: name,
                    nodeId: selectedNode.id,
                    nodeName: name || selectedNode.name,
                    category: 'structure',
                    coalesceKey: `rename:${selectedNode.id}`,
                  }
                );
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

      {/* New Custom Page Modal (Admin Theme) */}
      {showNewPageModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowNewPageModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-5 rounded-2xl border border-[rgba(148,184,224,0.2)] bg-[#0e141f] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#eef4ff]">
                  Nueva Landing Page
                </h2>
                <p className="mt-0.5 text-xs text-[#8ea1bd]">
                  Crea una nueva página pública bajo la ruta /p/.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewPageModal(false)}
                aria-label="Cerrar modal"
                className="cursor-pointer rounded-lg p-1.5 text-[#8ea1bd] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomPage} className="space-y-4">
              <AdminField label="Título" htmlFor="new-page-title" required>
                <AdminInput
                  id="new-page-title"
                  type="text"
                  required
                  value={newPageTitle}
                  onChange={(e) => {
                    setNewPageTitle(e.target.value);
                    if (!newPageSlug) setNewPageSlug(sanitizeSlug(e.target.value));
                  }}
                  placeholder="Ej: Promo Pack Verano"
                />
              </AdminField>
              <AdminField
                label="Slug URL"
                htmlFor="new-page-slug"
                required
                hint={`Ruta pública: /p/${newPageSlug || 'tu-slug'}`}
              >
                <AdminInput
                  id="new-page-slug"
                  type="text"
                  required
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(sanitizeSlug(e.target.value))}
                  placeholder="promo-pack-verano"
                  className="font-mono text-xs text-[#67e8f9]"
                />
              </AdminField>
              <div className="flex justify-end gap-2 border-t border-[rgba(148,184,224,0.1)] pt-4">
                <AdminButton
                  type="button"
                  variant="secondary"
                  onClick={() => setShowNewPageModal(false)}
                >
                  Cancelar
                </AdminButton>
                <AdminButton type="submit" variant="primary">
                  Crear Página
                </AdminButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Turnstile Security Gate Modal (Reused from /admin) */}
      <AdminSecurityConfirmModal
        open={Boolean(pendingAction)}
        action="admin_page_builder_save"
        variant={pendingAction?.type === 'delete_page' ? 'danger' : 'primary'}
        title={
          pendingAction?.type === 'publish'
            ? 'Confirmar Publicación en Vivo'
            : pendingAction?.type === 'save_draft'
              ? 'Confirmar Guardado de Borrador'
              : pendingAction?.type === 'create_page'
                ? 'Confirmar Nueva Landing Page'
                : pendingAction?.type === 'delete_page'
                  ? 'Eliminar Landing Page'
                  : 'Restablecer Plantilla Original'
        }
        description={
          pendingAction?.type === 'delete_page'
            ? `Se eliminará permanentemente /p/${effectiveDoc.slug}.`
            : pendingAction?.type === 'create_page'
              ? `Completa la verificación de seguridad para crear /p/${pendingAction.slug}.`
              : pendingAction?.type === 'reset_template'
                ? 'Se reemplazará el borrador y la versión publicada por la plantilla original de Analog Synth Lab.'
                : `Completa la verificación de seguridad para aplicar los cambios en "${effectiveDoc.title}".`
        }
        confirmLabel={
          pendingAction?.type === 'delete_page'
            ? 'Eliminar página'
            : pendingAction?.type === 'publish'
              ? 'Publicar ahora'
              : 'Confirmar'
        }
        onCancel={() => setPendingAction(null)}
        onVerified={executePendingAction}
      />
    </div>
  );
}
