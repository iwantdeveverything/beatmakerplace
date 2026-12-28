'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  CornerLeftUp,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  BuilderNode,
  BuilderNodeType,
  ViewportMode,
  isContainerNodeType,
  sanitizeBuilderUrl,
} from '../../domain/builder-node.entity';
import { getWidgetMeta } from '../../domain/tree-operations';
import { extractYouTubeVideoId } from '../../../beats/domain/beat.entity';
import { HwLed, HwRack, HwScreen } from '../../../../components/hardware';
import { MotionNodeWrapper } from '../motion/MotionNodeWrapper';
import {
  getTypographyOverrideProps,
  getVisibilitySummaryLabel,
  isNodeHiddenOnViewport,
  resolveCascadedStyle,
  resolveNodeProps,
  resolveSafeCustomClass,
  splitNodeCss,
  splitRackCss,
} from './style-resolver';
import {
  BuilderBriefFormWidget,
  BuilderCatalogWidget,
  BuilderFaqWidget,
  BuilderFooterWidget,
  BuilderHeroWidget,
  BuilderLicensesWidget,
  BuilderNavbarWidget,
  BuilderPlayerWidget,
  BuilderSearchFiltersWidget,
  BuilderVuMonitorWidget,
} from './BeatMakerWidgets';

export interface EditorCanvasCallbacks {
  selectedNodeId: string | null;
  hoveredNodeId?: string | null;
  rootId: string;
  previewMode: boolean;
  replayNonce: number;
  previewExitNodeId: string | null;
  showBoxOverlay?: boolean;
  activeBoxLayer?: 'margin' | 'padding' | 'content' | null;
  onSelect: (nodeId: string) => void;
  onHover?: (nodeId: string | null) => void;
  onMoveSibling: (nodeId: string, dir: 'up' | 'down') => void;
  onDuplicate: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
  onSelectParent: (nodeId: string) => void;
  onInlineTextChange: (nodeId: string, nextText: string) => void;
  onDropWidget: (
    targetContainerId: string,
    payload: { kind: 'new'; type: BuilderNodeType } | { kind: 'move'; nodeId: string },
    index?: number
  ) => void;
  onDropRelative?: (
    targetNodeId: string,
    position: 'before' | 'after',
    payload: { kind: 'new'; type: BuilderNodeType } | { kind: 'move'; nodeId: string }
  ) => void;
  onQuickAddInto: (containerId: string) => void;
}

interface BuilderNodeRendererProps {
  node: BuilderNode;
  viewport: ViewportMode;
  editor?: EditorCanvasCallbacks;
}

function SelectedBoxModelOverlay({
  targetRef,
  activeLayer,
  showAll,
}: {
  targetRef: React.RefObject<HTMLDivElement | null>;
  activeLayer?: 'margin' | 'padding' | 'content' | null;
  showAll?: boolean;
}) {
  const [box, setBox] = useState<{
    mt: number;
    mr: number;
    mb: number;
    ml: number;
    pt: number;
    pr: number;
    pb: number;
    pl: number;
  } | null>(null);

  useEffect(() => {
    const outer = targetRef.current;
    if (!outer) return;

    const measure = () => {
      const outerCs = window.getComputedStyle(outer);
      const motionWrap = outer.querySelector('.pb-motion-node') as HTMLElement | null;
      const innerEl = (motionWrap?.firstElementChild ?? outer.firstElementChild) as HTMLElement | null;
      const innerCs = innerEl ? window.getComputedStyle(innerEl) : outerCs;
      const rackContent =
        innerEl?.classList.contains('hw-rack')
          ? (Array.from(innerEl.children).find(
              (c) =>
                !c.classList.contains('hw-trim') &&
                !c.classList.contains('hw-screw')
            ) as HTMLElement | undefined)
          : undefined;
      const padCs = rackContent ? window.getComputedStyle(rackContent) : innerCs;

      const nextBox = {
        mt: Math.round(parseFloat(outerCs.marginTop) || 0),
        mr: Math.round(parseFloat(outerCs.marginRight) || 0),
        mb: Math.round(parseFloat(outerCs.marginBottom) || 0),
        ml: Math.round(parseFloat(outerCs.marginLeft) || 0),
        pt: Math.round(parseFloat(padCs.paddingTop) || 0),
        pr: Math.round(parseFloat(padCs.paddingRight) || 0),
        pb: Math.round(parseFloat(padCs.paddingBottom) || 0),
        pl: Math.round(parseFloat(padCs.paddingLeft) || 0),
      };

      setBox((prev) => {
        if (
          prev &&
          prev.mt === nextBox.mt &&
          prev.mr === nextBox.mr &&
          prev.mb === nextBox.mb &&
          prev.ml === nextBox.ml &&
          prev.pt === nextBox.pt &&
          prev.pr === nextBox.pr &&
          prev.pb === nextBox.pb &&
          prev.pl === nextBox.pl
        ) {
          return prev;
        }
        return nextBox;
      });
    };

    measure();
    const raf = window.requestAnimationFrame(measure);
    if (typeof ResizeObserver === 'undefined') {
      return () => window.cancelAnimationFrame(raf);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [targetRef, activeLayer, showAll]);

  if (!box) return null;

  const showMargin = showAll || activeLayer === 'margin';
  const showPadding = showAll || activeLayer === 'padding';
  const showContent = showAll || activeLayer === 'content';

  return (
    <div className="pointer-events-none absolute inset-0 z-40" aria-hidden="true">
      {showMargin && (
        <>
          {box.mt > 0 && (
            <div
              style={{ height: box.mt, top: -box.mt }}
              className="absolute right-0 left-0 flex items-center justify-center bg-amber-500/25 border-t border-dashed border-amber-400/70"
            >
              {box.mt >= 12 && (
                <span className="rounded bg-amber-950/90 px-1 font-mono text-[8px] font-bold text-amber-300">
                  {box.mt}px
                </span>
              )}
            </div>
          )}
          {box.mb > 0 && (
            <div
              style={{ height: box.mb, bottom: -box.mb }}
              className="absolute right-0 left-0 flex items-center justify-center bg-amber-500/25 border-b border-dashed border-amber-400/70"
            >
              {box.mb >= 12 && (
                <span className="rounded bg-amber-950/90 px-1 font-mono text-[8px] font-bold text-amber-300">
                  {box.mb}px
                </span>
              )}
            </div>
          )}
          {box.ml > 0 && (
            <div
              style={{ width: box.ml, left: -box.ml }}
              className="absolute top-0 bottom-0 flex items-center justify-center bg-amber-500/25 border-l border-dashed border-amber-400/70"
            >
              {box.ml >= 20 && (
                <span className="rounded bg-amber-950/90 px-1 font-mono text-[8px] font-bold text-amber-300">
                  {box.ml}
                </span>
              )}
            </div>
          )}
          {box.mr > 0 && (
            <div
              style={{ width: box.mr, right: -box.mr }}
              className="absolute top-0 bottom-0 flex items-center justify-center bg-amber-500/25 border-r border-dashed border-amber-400/70"
            >
              {box.mr >= 20 && (
                <span className="rounded bg-amber-950/90 px-1 font-mono text-[8px] font-bold text-amber-300">
                  {box.mr}
                </span>
              )}
            </div>
          )}
        </>
      )}

      {showPadding && (
        <>
          {box.pt > 0 && (
            <div
              style={{ height: box.pt }}
              className="absolute top-0 right-0 left-0 flex items-center justify-center bg-emerald-500/22 border-b border-dashed border-emerald-400/60"
            >
              {box.pt >= 12 && (
                <span className="rounded bg-emerald-950/90 px-1 font-mono text-[8px] font-bold text-emerald-300">
                  {box.pt}px
                </span>
              )}
            </div>
          )}
          {box.pb > 0 && (
            <div
              style={{ height: box.pb }}
              className="absolute right-0 bottom-0 left-0 flex items-center justify-center bg-emerald-500/22 border-t border-dashed border-emerald-400/60"
            >
              {box.pb >= 12 && (
                <span className="rounded bg-emerald-950/90 px-1 font-mono text-[8px] font-bold text-emerald-300">
                  {box.pb}px
                </span>
              )}
            </div>
          )}
          {box.pl > 0 && (
            <div
              style={{ width: box.pl }}
              className="absolute top-0 bottom-0 left-0 flex items-center justify-center bg-emerald-500/22 border-r border-dashed border-emerald-400/60"
            >
              {box.pl >= 20 && (
                <span className="rounded bg-emerald-950/90 px-1 font-mono text-[8px] font-bold text-emerald-300">
                  {box.pl}
                </span>
              )}
            </div>
          )}
          {box.pr > 0 && (
            <div
              style={{ width: box.pr }}
              className="absolute top-0 right-0 bottom-0 flex items-center justify-center bg-emerald-500/22 border-l border-dashed border-emerald-400/60"
            >
              {box.pr >= 20 && (
                <span className="rounded bg-emerald-950/90 px-1 font-mono text-[8px] font-bold text-emerald-300">
                  {box.pr}
                </span>
              )}
            </div>
          )}
        </>
      )}

      {showContent && (
        <div
          style={{
            top: box.pt,
            right: box.pr,
            bottom: box.pb,
            left: box.pl,
          }}
          className="absolute rounded border border-cyan-400/50 bg-cyan-500/8"
        />
      )}
    </div>
  );
}

export function BuilderNodeRenderer({
  node,
  viewport,
  editor,
}: BuilderNodeRendererProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [dropPos, setDropPos] = useState<'before' | 'after' | 'inside' | null>(null);

  const isEditorActive = Boolean(editor && !editor.previewMode);
  const hiddenOnViewport = isNodeHiddenOnViewport(node, viewport);

  if (hiddenOnViewport && !isEditorActive) {
    return null;
  }

  const cascadedStyle = resolveCascadedStyle(node.styles, viewport);
  const { outerCss, innerCss } = splitNodeCss(cascadedStyle);
  const safeCustomClass = resolveSafeCustomClass(cascadedStyle);
  const isContainer = isContainerNodeType(node.type);
  const isBeatMakerWidget = node.type.startsWith('bm-');
  const typoOverride = getTypographyOverrideProps(cascadedStyle, isBeatMakerWidget);
  const mergedClass = `${safeCustomClass} ${typoOverride.className}`.trim();
  const mergedInnerCss: React.CSSProperties = {
    ...innerCss,
    ...typoOverride.cssVars,
  };

  const isSelected = isEditorActive && editor?.selectedNodeId === node.id;
  const isRoot = editor?.rootId === node.id;

  const handleDragStart = (e: React.DragEvent) => {
    if (!isEditorActive || isRoot || node.locked) return;
    e.stopPropagation();
    e.dataTransfer.setData(
      'application/x-pb-node',
      JSON.stringify({ kind: 'move', nodeId: node.id })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const resolveDropPosition = (
    e: React.DragEvent
  ): 'before' | 'after' | 'inside' => {
    if (isRoot) return 'inside';
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.5;
    if (isContainer) {
      if (ratio < 0.2) return 'before';
      if (ratio > 0.8) return 'after';
      return 'inside';
    }
    return ratio < 0.5 ? 'before' : 'after';
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (!isEditorActive) return;
    e.preventDefault();
    e.stopPropagation();
    const nextPos = resolveDropPosition(e);
    setDropPos((prev) => (prev === nextPos ? prev : nextPos));
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.stopPropagation();
    setDropPos(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!isEditorActive || !editor) return;
    e.preventDefault();
    e.stopPropagation();
    const resolvedPos = dropPos ?? resolveDropPosition(e);
    setDropPos(null);
    const raw = e.dataTransfer.getData('application/x-pb-node');
    if (!raw) return;
    try {
      const payload = JSON.parse(raw) as
        | { kind: 'new'; type: BuilderNodeType }
        | { kind: 'move'; nodeId: string };
      if (resolvedPos === 'inside' && isContainer) {
        editor.onDropWidget(node.id, payload);
      } else if (resolvedPos === 'before' || resolvedPos === 'after') {
        editor.onDropRelative?.(node.id, resolvedPos, payload);
      }
    } catch {
      // Ignore malformed drop payload
    }
  };

  const renderInner = (): React.ReactNode => {
    const p = resolveNodeProps(node, viewport);

    if (isContainer) {
      const children = node.children ?? [];
      const content = (
        <>
          {children.map((child) => (
            <BuilderNodeRenderer
              key={child.id}
              node={child}
              viewport={viewport}
              editor={editor}
            />
          ))}
          {isEditorActive && children.length === 0 && (
            <div className="flex min-h-[96px] w-full flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-[rgba(148,184,224,0.28)] bg-[#0c111a]/60 px-4 py-6 text-center text-xs text-[#8ea1bd]">
              <span>Arrastra un elemento o contenedor aquí</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  editor?.onQuickAddInto(node.id);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#22d3ee]/35 bg-[#22d3ee]/10 px-3 py-1.5 text-[11px] font-semibold text-[#67e8f9] transition-colors hover:bg-[#22d3ee]/20"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Añadir bloque</span>
              </button>
            </div>
          )}
        </>
      );

      if (node.type === 'hw-rack') {
        const { shellCss, contentCss } = splitRackCss(mergedInnerCss);
        return (
          <HwRack
            trim={Boolean(p.trim)}
            screws={Boolean(p.screws)}
            className={`w-full ${mergedClass}`.trim()}
            style={shellCss}
          >
            <div className="min-w-0 w-full" style={contentCss}>
              {content}
            </div>
          </HwRack>
        );
      }

      const layoutFallback: React.CSSProperties =
        node.type === 'row'
          ? { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: '16px', ...mergedInnerCss }
          : node.type === 'column'
            ? { display: 'flex', flexDirection: 'column', gap: '12px', ...mergedInnerCss }
            : node.type === 'grid'
              ? { display: 'grid', gap: '20px', ...mergedInnerCss }
              : mergedInnerCss;

      const hasExplicitMobileLayout = Boolean(
        node.styles?.mobile?.flexDirection || node.styles?.mobile?.gridCols
      );

      return (
        <div
          data-pb-layout={node.type}
          data-pb-mobile-layout={hasExplicitMobileLayout ? 'custom' : undefined}
          className={`min-w-0 w-full ${mergedClass}`.trim()}
          style={layoutFallback}
        >
          {content}
        </div>
      );
    }

    const wrapWidget = (element: React.ReactNode) => (
      <div
        className={`w-full ${mergedClass}`.trim()}
        style={mergedInnerCss}
      >
        {element}
      </div>
    );

    switch (node.type) {
      case 'heading': {
        const tag =
          p.tag === 'h1' || p.tag === 'h2' || p.tag === 'h3' || p.tag === 'h4' || p.tag === 'h5' || p.tag === 'h6'
            ? p.tag
            : 'h2';
        const text = typeof p.text === 'string' ? p.text : 'Encabezado';
        return React.createElement(
          tag,
          {
            className: `min-w-0 max-w-full break-words [overflow-wrap:anywhere] tracking-tight text-[var(--hw-ink)] outline-none ${mergedClass}`.trim(),
            style: mergedInnerCss,
            contentEditable: isEditorActive || undefined,
            suppressContentEditableWarning: true,
            onBlur: isEditorActive
              ? (e: React.FocusEvent<HTMLElement>) => {
                  editor?.onInlineTextChange(node.id, e.currentTarget.textContent || '');
                }
              : undefined,
          },
          text
        );
      }
      case 'text': {
        const text = typeof p.text === 'string' ? p.text : '';
        return (
          <p
            className={`min-w-0 max-w-full break-words leading-relaxed text-[var(--hw-ink-muted)] outline-none whitespace-pre-line ${mergedClass}`.trim()}
            style={mergedInnerCss}
            contentEditable={isEditorActive || undefined}
            suppressContentEditableWarning
            onBlur={
              isEditorActive
                ? (e) => {
                    editor?.onInlineTextChange(node.id, e.currentTarget.textContent || '');
                  }
                : undefined
            }
          >
            {text}
          </p>
        );
      }
      case 'badge': {
        const text = typeof p.text === 'string' ? p.text : 'Etiqueta';
        const led = p.led === 'ok' || p.led === 'rec' || p.led === 'off' ? p.led : 'on';
        return (
          <HwScreen
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${mergedClass}`.trim()}
            style={mergedInnerCss}
          >
            <HwLed state={led} size="sm" pulse={Boolean(p.pulse)} />
            <span
              contentEditable={isEditorActive || undefined}
              suppressContentEditableWarning
              className="outline-none"
              onBlur={
                isEditorActive
                  ? (e) => {
                      editor?.onInlineTextChange(node.id, e.currentTarget.textContent || '');
                    }
                  : undefined
              }
            >
              {text}
            </span>
          </HwScreen>
        );
      }
      case 'button': {
        const label = typeof p.label === 'string' ? p.label : 'Botón';
        const href = sanitizeBuilderUrl(typeof p.href === 'string' ? p.href : '/') || '/';
        const openInNewTab = Boolean(p.openInNewTab);
        const variantClass =
          p.variant === 'coral'
            ? 'hw-key-coral'
            : p.variant === 'key'
              ? 'hw-key'
              : 'hw-key-accent';
        const isExternal = /^https?:|^mailto:|^tel:/i.test(href);
        if (isExternal) {
          return (
            <a
              href={href}
              target={openInNewTab ? '_blank' : undefined}
              rel={openInNewTab ? 'noopener noreferrer' : undefined}
              onClick={isEditorActive ? (e) => e.preventDefault() : undefined}
              className={`${variantClass} inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold ${mergedClass}`.trim()}
              style={mergedInnerCss}
            >
              {label}
            </a>
          );
        }
        return (
          <Link
            href={href}
            onClick={isEditorActive ? (e) => e.preventDefault() : undefined}
            className={`${variantClass} inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold ${mergedClass}`.trim()}
            style={mergedInnerCss}
          >
            {label}
          </Link>
        );
      }
      case 'image': {
        const safeSrc = sanitizeBuilderUrl(typeof p.src === 'string' ? p.src : '');
        const alt = typeof p.alt === 'string' ? p.alt : 'Imagen';
        const caption = typeof p.caption === 'string' ? p.caption : '';
        const objectFit =
          p.objectFit === 'contain' || p.objectFit === 'fill' ? p.objectFit : 'cover';
        const aspectRatio =
          typeof p.aspectRatio === 'string' && p.aspectRatio ? p.aspectRatio : undefined;

        if (!safeSrc) {
          return (
            <div
              className="hw-well flex min-h-[160px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--hw-bezel-strong)] p-6 text-center text-xs text-[var(--hw-ink-muted)]"
              style={innerCss}
            >
              <ImagePlus className="h-6 w-6 text-[var(--hw-accent)]" />
              <span>Configura una URL HTTPS o sube una imagen en el inspector</span>
            </div>
          );
        }

        return (
          <figure className={`w-full ${safeCustomClass}`.trim()} style={innerCss}>
            <div
              className="overflow-hidden border border-[var(--hw-bezel)] bg-[var(--hw-well)]"
              style={{
                borderRadius: innerCss.borderRadius || '16px',
                aspectRatio,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={safeSrc}
                alt={alt}
                className="h-full w-full"
                style={{ objectFit }}
              />
            </div>
            {caption && (
              <figcaption className="mt-2 text-center font-mono text-[11px] text-[var(--hw-ink-muted)]">
                {caption}
              </figcaption>
            )}
          </figure>
        );
      }
      case 'video': {
        const rawUrl = typeof p.youtubeUrl === 'string' ? p.youtubeUrl : '';
        const videoId = extractYouTubeVideoId(rawUrl);
        const title = typeof p.title === 'string' ? p.title : 'Video de estudio';
        if (!videoId) {
          return (
            <div
              className="hw-well flex aspect-video w-full items-center justify-center rounded-2xl border border-dashed border-[var(--hw-bezel-strong)] p-6 text-xs text-[var(--hw-ink-muted)]"
              style={innerCss}
            >
              Pega un enlace de YouTube válido en el inspector de Contenido
            </div>
          );
        }
        return (
          <div
            className={`aspect-video w-full overflow-hidden rounded-2xl border border-[var(--hw-bezel)] bg-black ${safeCustomClass}`.trim()}
            style={innerCss}
          >
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        );
      }
      case 'divider': {
        if (p.variant === 'subtle') {
          return (
            <hr
              className={`w-full border-t border-[var(--hw-bezel)] ${safeCustomClass}`.trim()}
              style={innerCss}
            />
          );
        }
        return (
          <div
            className={`hw-trim h-1 w-full rounded-full ${safeCustomClass}`.trim()}
            style={innerCss}
            aria-hidden="true"
          />
        );
      }
      case 'spacer': {
        const heightPx =
          typeof p.heightPx === 'number' && p.heightPx >= 4
            ? Math.min(400, p.heightPx)
            : 48;
        return (
          <div
            style={{ height: `${heightPx}px`, width: '100%', ...innerCss }}
            className={
              isEditorActive
                ? 'rounded border border-dashed border-[var(--hw-bezel)]/60 bg-[rgba(34,211,238,0.03)]'
                : ''
            }
            aria-hidden="true"
          />
        );
      }
      case 'bm-navbar':
        return (
          <BuilderNavbarWidget
            props={p}
            isEditor={isEditorActive}
            style={mergedInnerCss}
            className={mergedClass}
          />
        );
      case 'bm-hero':
        return wrapWidget(<BuilderHeroWidget />);
      case 'bm-search-filters':
        return wrapWidget(<BuilderSearchFiltersWidget props={p} />);
      case 'bm-vu-monitor':
        return wrapWidget(<BuilderVuMonitorWidget props={p} />);
      case 'bm-catalog':
        return wrapWidget(<BuilderCatalogWidget props={p} isEditor={isEditorActive} />);
      case 'bm-licenses':
        return wrapWidget(<BuilderLicensesWidget props={p} isEditor={isEditorActive} />);
      case 'bm-faq':
        return wrapWidget(<BuilderFaqWidget props={p} />);
      case 'bm-brief-form':
        return wrapWidget(<BuilderBriefFormWidget />);
      case 'bm-footer':
        return wrapWidget(<BuilderFooterWidget props={p} isEditor={isEditorActive} />);
      case 'bm-player':
        return wrapWidget(
          <BuilderPlayerWidget
            props={p}
            isEditor={isEditorActive}
            replayNonce={editor?.replayNonce ?? 0}
            previewExit={editor?.previewExitNodeId === node.id}
          />
        );
    }
  };

  if (!isEditorActive || !editor) {
    return (
      <MotionNodeWrapper
        motion={node.motion}
        replayNonce={0}
        previewExit={false}
        className="min-w-0 max-w-full"
        style={outerCss}
      >
        {renderInner()}
      </MotionNodeWrapper>
    );
  }

  const inner = (
    <MotionNodeWrapper
      motion={node.motion}
      replayNonce={editor.replayNonce}
      previewExit={editor.previewExitNodeId === node.id}
      className={`h-full w-full min-w-0 ${hiddenOnViewport ? 'opacity-35' : ''}`.trim()}
    >
      {renderInner()}
    </MotionNodeWrapper>
  );

  const meta = getWidgetMeta(node.type);
  const visibilityBadge = getVisibilitySummaryLabel(node.visibility);

  return (
    <div
      ref={wrapperRef}
      data-pb-node-id={node.id}
      data-pb-selected={isSelected ? 'true' : undefined}
      style={outerCss}
      draggable={!isRoot && !node.locked}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={(e) => {
        e.stopPropagation();
        editor.onSelect(node.id);
      }}
      className={`min-w-0 max-w-full relative transition-shadow ${
        isSelected
          ? 'outline-2 outline-[#22d3ee] outline-offset-1 shadow-[0_0_24px_-6px_rgba(34,211,238,0.4)]'
          : ''
      } ${dropPos === 'inside' ? 'ring-2 ring-[#22d3ee] bg-[#22d3ee]/10' : ''}`}
    >
      {dropPos === 'before' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-0.5 right-0 left-0 z-50 h-0.5 rounded-full bg-[#22d3ee] shadow-[0_0_10px_rgba(34,211,238,0.8)]"
        />
      )}
      {dropPos === 'after' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 -bottom-0.5 left-0 z-50 h-0.5 rounded-full bg-[#22d3ee] shadow-[0_0_10px_rgba(34,211,238,0.8)]"
        />
      )}
      {isSelected && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-50 flex items-center gap-0.5 border border-[#22d3ee]/45 bg-[#0e141f]/96 px-2 py-0.5 text-[10px] font-medium text-[#eef4ff] shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md ${
            node.type === 'bm-navbar'
              ? 'top-full left-2 mt-1 rounded-lg'
              : '-top-7 left-0 rounded-t-lg'
          }`}
        >
          <span className="mr-1.5 whitespace-nowrap text-[#67e8f9]">{node.name || meta.label}</span>
          {visibilityBadge && (
            <span className="mr-1 whitespace-nowrap rounded-md border border-amber-500/30 bg-amber-500/12 px-1.5 py-0.5 text-[9px] font-medium text-[#fcd34d]">
              {visibilityBadge}
            </span>
          )}
          {isContainer && !node.locked && (
            <button
              type="button"
              title="Añadir elemento dentro"
              onClick={() => editor.onQuickAddInto(node.id)}
              className="cursor-pointer rounded p-0.5 text-[#67e8f9] transition-colors hover:bg-[#131b29]"
            >
              <Plus className="h-3 w-3" />
            </button>
          )}
          {!isRoot && (
            <>
              <button
                type="button"
                title="Seleccionar padre"
                onClick={() => editor.onSelectParent(node.id)}
                className="cursor-pointer rounded p-0.5 text-[#94a3b8] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
              >
                <CornerLeftUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Mover arriba"
                onClick={() => editor.onMoveSibling(node.id, 'up')}
                className="cursor-pointer rounded p-0.5 text-[#94a3b8] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Mover abajo"
                onClick={() => editor.onMoveSibling(node.id, 'down')}
                className="cursor-pointer rounded p-0.5 text-[#94a3b8] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="Duplicar"
                onClick={() => editor.onDuplicate(node.id)}
                className="cursor-pointer rounded p-0.5 text-[#94a3b8] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
              >
                <Copy className="h-3 w-3" />
              </button>
              {!node.locked && (
                <button
                  type="button"
                  title="Eliminar"
                  onClick={() => editor.onDelete(node.id)}
                  className="cursor-pointer rounded p-0.5 text-rose-400 transition-colors hover:bg-rose-500/15 hover:text-rose-200"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </>
          )}
        </div>
      )}
      {isSelected && (editor.showBoxOverlay || editor.activeBoxLayer) && (
        <SelectedBoxModelOverlay
          targetRef={wrapperRef}
          activeLayer={editor.activeBoxLayer}
          showAll={editor.showBoxOverlay}
        />
      )}
      {inner}
    </div>
  );
}
