'use client';

import React from 'react';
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
import type {
  ResponsiveEditScope,
  ViewportMode,
} from '../../domain/builder-node.entity';
import type { CanvasZoom, PanelMode } from './panel-layout';
import { HwLed } from '../../../../components/hardware';

interface StudioTopBarProps {
  pages: BuilderPageDocument[];
  activePage: BuilderPageDocument;
  dirty: boolean;
  viewport: ViewportMode;
  editScope: ResponsiveEditScope;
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
  onEditScopeChange: (scope: ResponsiveEditScope) => void;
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
  editScope,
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
  onEditScopeChange,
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
  const systemPages = pages.filter((p) => p.kind === 'system');
  const globalParts = pages.filter((p) => p.kind === 'global-part');
  const customPages = pages.filter((p) => p.kind === 'custom');
  const liveHref = getPageLiveHref(activePage);
  const bothFloating = leftMode === 'floating' && rightMode === 'floating';

  return (
    <header className="relative z-40 shrink-0 border-b border-[var(--hw-bezel)] bg-[linear-gradient(180deg,#1a2230_0%,#0f1520_100%)] shadow-[0_8px_24px_rgba(0,0,0,0.55)]">
      <div className="hw-trim h-0.5 w-full" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        {/* Left: Back + Page Selector */}
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/admin"
            title="Volver al Panel Admin"
            className="hw-key flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>

          <div className="hw-well flex items-center gap-2 rounded-lg border border-[var(--hw-bezel)] px-2 py-1">
            <HwLed
              state={
                dirty ? 'on' : activePage.status === 'published' ? 'ok' : 'rec'
              }
              size="sm"
              pulse={dirty}
            />
            <select
              aria-label="Seleccionar página a editar"
              value={activePage.slug}
              onChange={(e) => onSelectPage(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-[var(--hw-ink)] outline-none max-w-[180px]"
            >
              <optgroup label="Páginas de la Tienda" className="bg-[#0b0f17]">
                {systemPages.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title} ({p.slug === 'home' ? '/' : `/${p.slug}`})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Partes Globales" className="bg-[#0b0f17]">
                {globalParts.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </optgroup>
              {customPages.length > 0 && (
                <optgroup label="Landing Pages (/p/...)" className="bg-[#0b0f17]">
                  {customPages.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.title} (/p/{p.slug})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <button
            type="button"
            onClick={onNewPage}
            title="Crear nueva landing page"
            className="hw-key flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-[var(--hw-accent)]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Nueva</span>
          </button>

          <div className="hw-well hidden items-center gap-0.5 rounded-lg p-0.5 sm:flex" role="group" aria-label="Partes globales">
            <button
              type="button"
              onClick={() => onToggleGlobalPart('header')}
              aria-pressed={activePage.slug === 'header'}
              title={
                activePage.slug === 'header'
                  ? 'Volver a la página anterior'
                  : 'Editar Header / Navbar Global'
              }
              className={`hw-key flex h-7 items-center gap-1 rounded-md px-2 text-[10px] font-bold ${
                activePage.slug === 'header'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]'
              }`}
            >
              <PanelTop className="h-3 w-3" />
              <span className="hidden lg:inline">Header</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleGlobalPart('footer')}
              aria-pressed={activePage.slug === 'footer'}
              title={
                activePage.slug === 'footer'
                  ? 'Volver a la página anterior'
                  : 'Editar Footer Global'
              }
              className={`hw-key flex h-7 items-center gap-1 rounded-md px-2 text-[10px] font-bold ${
                activePage.slug === 'footer'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]'
              }`}
            >
              <PanelBottom className="h-3 w-3" />
              <span className="hidden lg:inline">Footer</span>
            </button>
            <button
              type="button"
              onClick={() => onToggleGlobalPart('player')}
              aria-pressed={activePage.slug === 'player'}
              title={
                activePage.slug === 'player'
                  ? 'Volver a la página anterior'
                  : 'Editar Reproductor Global'
              }
              className={`hw-key flex h-7 items-center gap-1 rounded-md px-2 text-[10px] font-bold ${
                activePage.slug === 'player'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]'
              }`}
            >
              <Disc3 className="h-3 w-3" />
              <span className="hidden lg:inline">Player</span>
            </button>
          </div>

          {activePage.kind === 'custom' && (
            <button
              type="button"
              onClick={onDeletePage}
              title="Eliminar esta landing page"
              className="hw-key flex h-8 w-8 items-center justify-center rounded-lg text-rose-400 hover:bg-rose-500/15"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Center: Panels, Viewport, Zoom & Undo/Redo */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Panel layout controls */}
          <div className="hw-well flex items-center gap-0.5 rounded-lg p-0.5">
            <button
              type="button"
              onClick={onToggleLeftPanel}
              title="Mostrar/Ocultar Widgets y Capas (Ctrl+[)"
              aria-label="Mostrar u ocultar panel izquierdo"
              aria-pressed={leftMode !== 'hidden'}
              className={`hw-key flex h-7 items-center gap-1 rounded-md px-1.5 ${
                leftMode === 'docked'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : leftMode === 'floating'
                    ? 'is-down border-teal-400/60 text-teal-300'
                    : 'text-[var(--hw-ink-muted)]'
              }`}
            >
              <HwLed
                state={
                  leftMode === 'docked'
                    ? 'on'
                    : leftMode === 'floating'
                      ? 'ok'
                      : 'off'
                }
                size="sm"
              />
              <PanelLeft className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleFloatBoth}
              title={
                bothFloating
                  ? 'Acoplar ambos paneles'
                  : 'Flotar ambos paneles sobre el lienzo'
              }
              aria-label="Alternar paneles flotantes"
              aria-pressed={bothFloating}
              className={`hw-key flex h-7 w-7 items-center justify-center rounded-md ${
                bothFloating
                  ? 'is-down border-teal-400/60 text-teal-300'
                  : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]'
              }`}
            >
              <PictureInPicture2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onToggleRightPanel}
              title="Mostrar/Ocultar Inspector (Ctrl+])"
              aria-label="Mostrar u ocultar panel derecho"
              aria-pressed={rightMode !== 'hidden'}
              className={`hw-key flex h-7 items-center gap-1 rounded-md px-1.5 ${
                rightMode === 'docked'
                  ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                  : rightMode === 'floating'
                    ? 'is-down border-teal-400/60 text-teal-300'
                    : 'text-[var(--hw-ink-muted)]'
              }`}
            >
              <PanelRight className="h-3.5 w-3.5" />
              <HwLed
                state={
                  rightMode === 'docked'
                    ? 'on'
                    : rightMode === 'floating'
                      ? 'ok'
                      : 'off'
                }
                size="sm"
              />
            </button>
          </div>

          <div className="hw-well flex items-center gap-0.5 rounded-lg p-0.5">
            {(
              [
                { id: 'desktop', icon: Monitor, title: 'Desktop' },
                { id: 'tablet', icon: Tablet, title: 'Tablet (768px)' },
                { id: 'mobile', icon: Smartphone, title: 'Móvil (390px)' },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              const active = viewport === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  title={vp.title}
                  aria-pressed={active}
                  onClick={() => onViewportChange(vp.id)}
                  className={`hw-key flex h-7 w-7 items-center justify-center rounded-md ${
                    active
                      ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                      : 'text-[var(--hw-ink-muted)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          <div className="hw-well flex items-center gap-0.5 rounded-lg p-0.5" role="group" aria-label="Alcance de edición responsive">
            {(
              [
                {
                  id: 'current',
                  label: 'Solo',
                  led: 'rec' as const,
                  title: 'Solo este dispositivo: los cambios no afectan a los otros tamaños',
                },
                {
                  id: 'cascade',
                  label: 'Cascada',
                  led: 'on' as const,
                  title: 'Cascada estándar: Desktop → Tablet → Móvil',
                },
                {
                  id: 'all',
                  label: 'Todos',
                  led: 'ok' as const,
                  title: 'Todos los dispositivos: los cambios se aplican a Desktop, Tablet y Móvil',
                },
              ] as const
            ).map((sc) => {
              const active = editScope === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  title={sc.title}
                  aria-pressed={active}
                  onClick={() => onEditScopeChange(sc.id)}
                  className={`hw-key flex h-7 items-center gap-1 rounded-md px-1.5 font-mono text-[10px] font-bold ${
                    active
                      ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                      : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]'
                  }`}
                >
                  <HwLed state={active ? sc.led : 'off'} size="sm" />
                  <span className="hidden lg:inline">{sc.label}</span>
                </button>
              );
            })}
          </div>

          <select
            aria-label="Zoom del lienzo"
            title="Zoom del lienzo"
            value={canvasZoom}
            onChange={(e) => onCanvasZoomChange(e.target.value as CanvasZoom)}
            className="hw-well h-8 rounded-lg border border-[var(--hw-bezel)] px-2 font-mono text-[11px] font-bold text-[var(--hw-accent)] outline-none"
          >
            <option value="auto" className="bg-[#0b0f17]">Auto</option>
            <option value="100" className="bg-[#0b0f17]">100%</option>
            <option value="75" className="bg-[#0b0f17]">75%</option>
            <option value="50" className="bg-[#0b0f17]">50%</option>
          </select>

          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Deshacer (Ctrl+Z)"
            className="hw-key flex h-8 w-8 items-center justify-center rounded-lg text-[var(--hw-ink-muted)] disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Rehacer (Ctrl+Shift+Z)"
            className="hw-key flex h-8 w-8 items-center justify-center rounded-lg text-[var(--hw-ink-muted)] disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            aria-pressed={historyOpen}
            title="Abrir Historial de modificaciones (Ctrl+H)"
            aria-label="Abrir Historial de modificaciones"
            className={`hw-key flex h-8 items-center gap-1 rounded-lg px-2 text-[var(--hw-ink-muted)] ${
              historyOpen
                ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                : 'hover:text-[var(--hw-accent)]'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            {historyCount > 0 && (
              <span className="rounded bg-cyan-500/20 px-1 py-0.5 font-mono text-[9px] font-bold leading-none text-[var(--hw-accent)]">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onReplayAnimations}
            title="Reproducir todas las animaciones"
            className="hw-key flex h-8 w-8 items-center justify-center rounded-lg text-[var(--hw-accent)]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
          </button>

          <button
            type="button"
            onClick={onTogglePreview}
            title={previewMode ? 'Salir de vista previa' : 'Vista previa limpia'}
            className={`hw-key flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold ${
              previewMode
                ? 'is-down border-[rgba(34,211,238,0.68)] text-[var(--hw-accent)]'
                : 'text-[var(--hw-ink-muted)]'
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

          {activePage.kind !== 'custom' && (
            <button
              type="button"
              onClick={onResetTemplate}
              title="Restablecer plantilla original"
              className="hw-key hidden h-8 w-8 items-center justify-center rounded-lg text-[var(--hw-ink-muted)] hover:text-amber-300 md:flex"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Right: Live Link, Save Draft, Publish */}
        <div className="flex items-center gap-1.5">
          {activePage.status === 'published' && (
            <a
              href={liveHref}
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir página publicada"
              className="hw-key hidden h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-[var(--hw-ok)] sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Ver</span>
            </a>
          )}

          <button
            type="button"
            onClick={onSaveDraft}
            className="hw-key flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-[var(--hw-ink)]"
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Borrador</span>
          </button>

          <button
            type="button"
            onClick={onPublish}
            className="hw-key-accent flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-extrabold"
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>Publicar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
