'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Disc3,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  History,
  Monitor,
  MoreHorizontal,
  PanelBottom,
  PanelLeft,
  PanelRight,
  PanelTop,
  PictureInPicture2,
  Play,
  Redo2,
  Rocket,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  BuilderPageDocument,
  getPageLiveHref,
} from '../../domain/builder-page.entity';
import type { ViewportMode } from '../../domain/builder-node.entity';
import { AdminButton } from '../../../admin/components/ui/AdminPrimitives';
import {
  STUDIO_OPTION_BG,
  StudioIconButton,
  StudioSegmentedControl,
} from './StudioUiPrimitives';
import type { CanvasZoom, PanelMode } from './panel-layout';

interface StudioTopBarProps {
  pages: BuilderPageDocument[];
  activePage: BuilderPageDocument;
  dirty: boolean;
  viewport: ViewportMode;
  canvasZoom: CanvasZoom;
  leftMode: PanelMode;
  rightMode: PanelMode;
  previewMode: boolean;
  canUndo: boolean;
  canRedo: boolean;
  historyCount: number;
  historyOpen: boolean;
  onSelectPage: (slug: string) => void;
  onToggleGlobalPart: (slug: 'header' | 'footer' | 'player') => void;
  onNewPage: () => void;
  onDeletePage: () => void;
  onViewportChange: (v: ViewportMode) => void;
  onCanvasZoomChange: (zoom: CanvasZoom) => void;
  onToggleLeftPanel: () => void;
  onToggleRightPanel: () => void;
  onToggleFloatBoth: () => void;
  onTogglePreview: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onOpenHistory: () => void;
  onReplayAnimations: () => void;
  onResetTemplate: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export function StudioTopBar({
  pages,
  activePage,
  dirty,
  viewport,
  canvasZoom,
  leftMode,
  rightMode,
  previewMode,
  canUndo,
  canRedo,
  historyCount,
  historyOpen,
  onSelectPage,
  onToggleGlobalPart,
  onNewPage,
  onDeletePage,
  onViewportChange,
  onCanvasZoomChange,
  onToggleLeftPanel,
  onToggleRightPanel,
  onToggleFloatBoth,
  onTogglePreview,
  onUndo,
  onRedo,
  onOpenHistory,
  onReplayAnimations,
  onResetTemplate,
  onSaveDraft,
  onPublish,
}: StudioTopBarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const systemPages = pages.filter((p) => p.kind === 'system');
  const globalParts = pages.filter((p) => p.kind === 'global-part');
  const customPages = pages.filter((p) => p.kind === 'custom');
  const liveHref = getPageLiveHref(activePage);
  const bothFloating = leftMode === 'floating' && rightMode === 'floating';

  useEffect(() => {
    if (!moreOpen) return;
    const onOutside = (event: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [moreOpen]);

  const statusDotClass = dirty
    ? 'bg-amber-400'
    : activePage.status === 'published'
      ? 'bg-teal-400'
      : 'bg-[#64748b]';
  const statusDotTitle = dirty
    ? 'Cambios sin guardar'
    : activePage.status === 'published'
      ? 'Publicada'
      : 'Borrador';

  return (
    <header className="relative z-40 flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-[rgba(148,184,224,0.12)] bg-[#0c111a] px-3">
      {/* Left: Back to Admin + Page Selector + Global Parts + New Page */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
        <Link
          href="/admin"
          title="Volver al Panel Admin"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#131b29] px-2.5 text-xs font-medium text-[#cbd5e1] transition-colors hover:border-[rgba(148,184,224,0.3)] hover:text-[#eef4ff]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Admin</span>
        </Link>

        <div className="flex h-8 min-w-0 items-center gap-2 rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-2.5 transition-colors focus-within:border-[#22d3ee]">
          <span
            title={statusDotTitle}
            className={`h-2 w-2 shrink-0 rounded-full ${statusDotClass}`}
          />
          <select
            aria-label="Seleccionar página a editar"
            value={activePage.slug}
            onChange={(e) => onSelectPage(e.target.value)}
            className="w-full min-w-0 max-w-[125px] cursor-pointer truncate bg-transparent text-xs font-semibold text-[#eef4ff] outline-none md:max-w-[160px] xl:max-w-[200px]"
          >
            <optgroup label="Páginas de la Tienda" className={STUDIO_OPTION_BG}>
              {systemPages.map((p) => (
                <option key={p.slug} value={p.slug} className={STUDIO_OPTION_BG}>
                  {p.title} ({p.slug === 'home' ? '/' : `/${p.slug}`})
                </option>
              ))}
            </optgroup>
            <optgroup label="Partes Globales" className={STUDIO_OPTION_BG}>
              {globalParts.map((p) => (
                <option key={p.slug} value={p.slug} className={STUDIO_OPTION_BG}>
                  {p.title}
                </option>
              ))}
            </optgroup>
            {customPages.length > 0 && (
              <optgroup label="Landing Pages (/p/...)" className={STUDIO_OPTION_BG}>
                {customPages.map((p) => (
                  <option key={p.slug} value={p.slug} className={STUDIO_OPTION_BG}>
                    {p.title} (/p/{p.slug})
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        <StudioIconButton
          size="md"
          tone="cyan"
          onClick={onNewPage}
          title="Crear nueva landing page"
          aria-label="Crear nueva landing page"
          className="shrink-0 border-[rgba(148,184,224,0.14)] bg-[#090d14]"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
        </StudioIconButton>

        <div className="hidden shrink-0 items-center gap-0.5 rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] p-0.5 xl:flex">
          {(
            [
              { slug: 'header' as const, label: 'Header', icon: PanelTop },
              { slug: 'footer' as const, label: 'Footer', icon: PanelBottom },
              { slug: 'player' as const, label: 'Player', icon: Disc3 },
            ]
          ).map((part) => {
            const Icon = part.icon;
            const active = activePage.slug === part.slug;
            return (
              <button
                key={part.slug}
                type="button"
                onClick={() => onToggleGlobalPart(part.slug)}
                aria-pressed={active}
                title={
                  active
                    ? 'Volver a la página anterior'
                    : `Editar ${part.label} global`
                }
                className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-[#22d3ee]/30 bg-[#131b29] text-[#67e8f9]'
                    : 'border-transparent text-[#8ea1bd] hover:bg-[#131b29]/60 hover:text-[#eef4ff]'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden xl:inline">{part.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Center: Viewport Switcher + Zoom + Undo/Redo + History */}
      <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
        <StudioSegmentedControl
          size="xs"
          ariaLabel="Tamaño de pantalla"
          value={viewport}
          onChange={onViewportChange}
          options={[
            {
              id: 'desktop',
              icon: <Monitor className="h-3.5 w-3.5" />,
              title: 'Desktop',
              ariaLabel: 'Vista Desktop',
            },
            {
              id: 'tablet',
              icon: <Tablet className="h-3.5 w-3.5" />,
              title: 'Tablet (768px)',
              ariaLabel: 'Vista Tablet',
            },
            {
              id: 'mobile',
              icon: <Smartphone className="h-3.5 w-3.5" />,
              title: 'Móvil (390px)',
              ariaLabel: 'Vista Móvil',
            },
          ]}
        />

        <select
          aria-label="Zoom del lienzo"
          title="Zoom del lienzo"
          value={canvasZoom}
          onChange={(e) => onCanvasZoomChange(e.target.value as CanvasZoom)}
          className="h-7 cursor-pointer rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-2 font-mono text-[11px] font-medium text-[#cbd5e1] outline-none focus:border-[#22d3ee]"
        >
          <option value="auto" className={STUDIO_OPTION_BG}>
            Auto
          </option>
          <option value="100" className={STUDIO_OPTION_BG}>
            100%
          </option>
          <option value="75" className={STUDIO_OPTION_BG}>
            75%
          </option>
          <option value="50" className={STUDIO_OPTION_BG}>
            50%
          </option>
        </select>

        <div className="mx-0.5 h-5 w-px bg-[rgba(148,184,224,0.12)]" aria-hidden="true" />

        <StudioIconButton
          size="sm"
          disabled={!canUndo}
          onClick={onUndo}
          title="Deshacer (Ctrl+Z)"
          aria-label="Deshacer"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </StudioIconButton>
        <StudioIconButton
          size="sm"
          disabled={!canRedo}
          onClick={onRedo}
          title="Rehacer (Ctrl+Shift+Z)"
          aria-label="Rehacer"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </StudioIconButton>
        <button
          type="button"
          onClick={onOpenHistory}
          aria-pressed={historyOpen}
          title="Historial de cambios (Ctrl+H)"
          aria-label="Abrir historial de cambios"
          className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
            historyOpen
              ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
              : 'border-transparent text-[#8ea1bd] hover:bg-[#131b29] hover:text-[#eef4ff]'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          {historyCount > 0 ? (
            <span className="rounded bg-[#22d3ee]/15 px-1 py-0.5 font-mono text-[9px] font-semibold leading-none text-[#67e8f9] tabular-nums">
              {historyCount}
            </span>
          ) : null}
        </button>
      </div>

      {/* Right: Panel toggles + Preview + More menu + Draft + Publish */}
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="hidden items-center gap-0.5 lg:flex">
          <StudioIconButton
            size="sm"
            active={leftMode !== 'hidden'}
            onClick={onToggleLeftPanel}
            title="Mostrar/ocultar panel izquierdo (Ctrl+[)"
            aria-label="Mostrar u ocultar panel izquierdo"
            aria-pressed={leftMode !== 'hidden'}
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </StudioIconButton>
          <StudioIconButton
            size="sm"
            active={rightMode !== 'hidden'}
            onClick={onToggleRightPanel}
            title="Mostrar/ocultar inspector (Ctrl+])"
            aria-label="Mostrar u ocultar inspector"
            aria-pressed={rightMode !== 'hidden'}
          >
            <PanelRight className="h-3.5 w-3.5" />
          </StudioIconButton>
        </div>

        <button
          type="button"
          onClick={onTogglePreview}
          aria-pressed={previewMode}
          title={previewMode ? 'Volver a edición' : 'Vista previa limpia'}
          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
            previewMode
              ? 'border-[#22d3ee]/40 bg-[#22d3ee]/14 text-[#67e8f9]'
              : 'border-[rgba(148,184,224,0.14)] bg-[#090d14] text-[#cbd5e1] hover:bg-[#131b29] hover:text-[#eef4ff]'
          }`}
        >
          {previewMode ? (
            <EyeOff className="h-3.5 w-3.5" />
          ) : (
            <Eye className="h-3.5 w-3.5" />
          )}
          <span className="hidden xl:inline">
            {previewMode ? 'Editar' : 'Preview'}
          </span>
        </button>

        {/* More actions dropdown */}
        <div ref={moreRef} className="relative">
          <StudioIconButton
            size="md"
            active={moreOpen}
            onClick={() => setMoreOpen((v) => !v)}
            title="Más opciones"
            aria-label="Más opciones"
            aria-expanded={moreOpen}
            aria-haspopup="menu"
            className="border-[rgba(148,184,224,0.14)] bg-[#090d14]"
          >
            <MoreHorizontal className="h-4 w-4" />
          </StudioIconButton>

          {moreOpen ? (
            <div
              role="menu"
              className="absolute right-0 z-50 mt-1.5 w-56 overflow-hidden rounded-xl border border-[rgba(148,184,224,0.2)] bg-[#0e141f] p-1 shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onReplayAnimations();
                  setMoreOpen(false);
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[#cbd5e1] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
              >
                <Play className="h-3.5 w-3.5 text-[#22d3ee]" />
                <span>Reproducir animaciones</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onToggleFloatBoth();
                  setMoreOpen(false);
                }}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[#cbd5e1] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
              >
                <PictureInPicture2 className="h-3.5 w-3.5 text-[#8ea1bd]" />
                <span>
                  {bothFloating ? 'Acoplar paneles' : 'Flotar ambos paneles'}
                </span>
              </button>
              {activePage.status === 'published' ? (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setMoreOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[#5eead4] transition-colors hover:bg-[#131b29]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Ver página publicada</span>
                </a>
              ) : null}

              <div className="my-1 border-t border-[rgba(148,184,224,0.1)]" />

              {activePage.kind !== 'custom' ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onResetTemplate();
                    setMoreOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[#fcd34d] transition-colors hover:bg-amber-500/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Restablecer plantilla</span>
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onDeletePage();
                    setMoreOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-rose-300 transition-colors hover:bg-rose-500/12"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Eliminar landing page</span>
                </button>
              )}
            </div>
          ) : null}
        </div>

        <AdminButton
          variant="secondary"
          size="sm"
          onClick={onSaveDraft}
          className="px-2.5 sm:px-3"
        >
          <Save className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Borrador</span>
        </AdminButton>

        <AdminButton
          variant="primary"
          size="sm"
          onClick={onPublish}
          className="px-3 sm:px-3.5"
        >
          <Rocket className="h-3.5 w-3.5" />
          <span>Publicar</span>
        </AdminButton>
      </div>
    </header>
  );
}
