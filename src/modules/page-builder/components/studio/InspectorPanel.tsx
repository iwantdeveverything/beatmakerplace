'use client';

import React, { useState } from 'react';
import { Copy, Eye, EyeOff, Sliders, Sparkles, Type } from 'lucide-react';
import type {
  BuilderNode,
  MotionSpec,
  ResponsiveEditScope,
  StyleProperties,
  ViewportMode,
  VisibilitySpec,
} from '../../domain/builder-node.entity';
import { getViewportLabel } from '../../domain/responsive';
import { getWidgetMeta } from '../../domain/tree-operations';
import { HwLed } from '../../../../components/hardware';
import { ContentTab } from './inspector/ContentTab';
import { StyleTab } from './inspector/StyleTab';
import { MotionAdvancedTab } from './inspector/MotionAdvancedTab';
import type { ActiveBoxLayer } from './inspector/BoxModelInspector';

type InspectorTab = 'content' | 'style' | 'motion';

interface InspectorPanelProps {
  node: BuilderNode | null;
  viewport: ViewportMode;
  editScope: ResponsiveEditScope;
  showBoxOverlay?: boolean;
  onToggleBoxOverlay?: () => void;
  onHoverBoxLayer?: (layer: ActiveBoxLayer) => void;
  onEditScopeChange: (scope: ResponsiveEditScope) => void;
  onUpdateProps: (patch: Record<string, unknown>) => void;
  onResetViewportProps: () => void;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  onResetViewport: () => void;
  onSyncViewportToAll: (what: 'styles' | 'props' | 'both') => void;
  onUpdateMotion: (motion: MotionSpec) => void;
  onUpdateVisibility: (visibility: VisibilitySpec) => void;
  onRename: (name: string) => void;
  onReplayEntrance: () => void;
  onPreviewExit: () => void;
}

export function InspectorPanel({
  node,
  viewport,
  editScope,
  showBoxOverlay,
  onToggleBoxOverlay,
  onHoverBoxLayer,
  onEditScopeChange,
  onUpdateProps,
  onResetViewportProps,
  onUpdateStyle,
  onResetViewport,
  onSyncViewportToAll,
  onUpdateMotion,
  onUpdateVisibility,
  onRename,
  onReplayEntrance,
  onPreviewExit,
}: InspectorPanelProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('content');

  if (!node) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-xs text-[var(--hw-ink-muted)]">
        <Sliders className="mb-3 h-7 w-7 text-[var(--hw-accent)] opacity-70" />
        <p className="font-bold text-[var(--hw-ink)]">Sin elemento seleccionado</p>
        <p className="mt-1">
          Haz clic en cualquier bloque del lienzo o del navegador de capas para editar su contenido, estilo, fuente o animaciones.
        </p>
      </div>
    );
  }

  const meta = getWidgetMeta(node.type);
  const vpLabel = getViewportLabel(viewport);
  const vis = node.visibility ?? {};
  const visibleDesktop = !vis.hideDesktop;
  const visibleTablet = !vis.hideTablet;
  const visibleMobile = !vis.hideMobile;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 border-b border-[var(--hw-bezel)] px-3 py-2.5">
        <span className="hw-label-silk block text-[9px] text-[var(--hw-accent)]">
          Inspector · {meta.label}
        </span>
        <p className="truncate text-xs font-extrabold text-[var(--hw-ink)]">
          {node.name}
        </p>
      </div>

      {/* Persistent Responsive Scope & Per-Device Visibility Strip */}
      <div className="shrink-0 space-y-2 border-b border-[var(--hw-bezel)] bg-[#0a0f18] px-2.5 py-2">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="hw-label-silk text-[9px] text-[var(--hw-ink-muted)]">
              Alcance · {vpLabel}
            </span>
            <button
              type="button"
              onClick={() => onSyncViewportToAll('both')}
              title={`Copiar estilo y contenido de ${vpLabel} a Desktop, Tablet y Móvil`}
              className="hw-key inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold text-[var(--hw-accent)]"
            >
              <Copy className="h-2.5 w-2.5" />
              <span>A todos</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                {
                  id: 'current',
                  label: 'Solo este',
                  led: 'rec' as const,
                  title: `Los cambios afectan solo a ${vpLabel}`,
                },
                {
                  id: 'cascade',
                  label: 'Cascada',
                  led: 'on' as const,
                  title: 'Desktop → Tablet → Móvil',
                },
                {
                  id: 'all',
                  label: 'Todos',
                  led: 'ok' as const,
                  title: 'Los cambios se aplican a los 3 dispositivos',
                },
              ] as const
            ).map((sc) => {
              const active = editScope === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onEditScopeChange(sc.id)}
                  title={sc.title}
                  aria-pressed={active}
                  className={`hw-key flex items-center justify-center gap-1 rounded-md py-1 font-mono text-[9px] font-bold ${
                    active
                      ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
                      : 'text-[var(--hw-ink-muted)]'
                  }`}
                >
                  <HwLed state={active ? sc.led : 'off'} size="sm" />
                  <span>{sc.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1 border-t border-[var(--hw-bezel)]/60 pt-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="hw-label-silk text-[9px] text-[var(--hw-ink-muted)]">
              Visible en
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateVisibility({
                    hideDesktop: false,
                    hideTablet: true,
                    hideMobile: true,
                  })
                }
                className="hw-key rounded px-1.5 py-0.5 font-mono text-[8px] font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
              >
                Solo Desk
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateVisibility({
                    hideDesktop: true,
                    hideTablet: true,
                    hideMobile: false,
                  })
                }
                className="hw-key rounded px-1.5 py-0.5 font-mono text-[8px] font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
              >
                Solo Móvil
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateVisibility({
                    hideDesktop: false,
                    hideTablet: false,
                    hideMobile: false,
                  })
                }
                className="hw-key rounded px-1.5 py-0.5 font-mono text-[8px] font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]"
              >
                Todos
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() =>
                onUpdateVisibility({ ...vis, hideDesktop: visibleDesktop })
              }
              aria-pressed={visibleDesktop}
              className={`hw-key flex items-center justify-center gap-1 rounded-md py-1 text-[9px] font-bold ${
                visibleDesktop
                  ? 'border-teal-400/45 text-[var(--hw-ink)]'
                  : 'text-[var(--hw-ink-muted)] opacity-60 line-through'
              }`}
            >
              {visibleDesktop ? (
                <Eye className="h-2.5 w-2.5 text-teal-400" />
              ) : (
                <EyeOff className="h-2.5 w-2.5 text-rose-400" />
              )}
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateVisibility({ ...vis, hideTablet: visibleTablet })
              }
              aria-pressed={visibleTablet}
              className={`hw-key flex items-center justify-center gap-1 rounded-md py-1 text-[9px] font-bold ${
                visibleTablet
                  ? 'border-teal-400/45 text-[var(--hw-ink)]'
                  : 'text-[var(--hw-ink-muted)] opacity-60 line-through'
              }`}
            >
              {visibleTablet ? (
                <Eye className="h-2.5 w-2.5 text-teal-400" />
              ) : (
                <EyeOff className="h-2.5 w-2.5 text-rose-400" />
              )}
              <span>Tablet</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateVisibility({ ...vis, hideMobile: visibleMobile })
              }
              aria-pressed={visibleMobile}
              className={`hw-key flex items-center justify-center gap-1 rounded-md py-1 text-[9px] font-bold ${
                visibleMobile
                  ? 'border-teal-400/45 text-[var(--hw-ink)]'
                  : 'text-[var(--hw-ink-muted)] opacity-60 line-through'
              }`}
            >
              {visibleMobile ? (
                <Eye className="h-2.5 w-2.5 text-teal-400" />
              ) : (
                <EyeOff className="h-2.5 w-2.5 text-rose-400" />
              )}
              <span>Móvil</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-1 border-b border-[var(--hw-bezel)] bg-[var(--hw-well)] p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('content')}
          className={`hw-key flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-bold ${
            activeTab === 'content'
              ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
              : 'text-[var(--hw-ink-muted)]'
          }`}
        >
          <Type className="h-3 w-3" /> Contenido
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('style')}
          className={`hw-key flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-bold ${
            activeTab === 'style'
              ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
              : 'text-[var(--hw-ink-muted)]'
          }`}
        >
          <Sliders className="h-3 w-3" /> Estilo
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('motion')}
          className={`hw-key flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-bold ${
            activeTab === 'motion'
              ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
              : 'text-[var(--hw-ink-muted)]'
          }`}
        >
          <Sparkles className="h-3 w-3" /> Motion
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3.5">
        {activeTab === 'content' && (
          <ContentTab
            node={node}
            viewport={viewport}
            editScope={editScope}
            onUpdateProps={onUpdateProps}
            onResetViewportProps={onResetViewportProps}
            onUpdateStyle={onUpdateStyle}
            onRename={onRename}
            onReplayEntrance={onReplayEntrance}
            onPreviewExit={onPreviewExit}
          />
        )}
        {activeTab === 'style' && (
          <StyleTab
            node={node}
            viewport={viewport}
            editScope={editScope}
            onUpdateStyle={onUpdateStyle}
            onResetViewport={onResetViewport}
            onSyncStylesToAll={() => onSyncViewportToAll('styles')}
            showBoxOverlay={showBoxOverlay}
            onToggleBoxOverlay={onToggleBoxOverlay}
            onHoverBoxLayer={onHoverBoxLayer}
          />
        )}
        {activeTab === 'motion' && (
          <MotionAdvancedTab
            node={node}
            viewport={viewport}
            onUpdateMotion={onUpdateMotion}
            onUpdateVisibility={onUpdateVisibility}
            onUpdateStyle={onUpdateStyle}
            onReplayEntrance={onReplayEntrance}
            onPreviewExit={onPreviewExit}
          />
        )}
      </div>
    </div>
  );
}
