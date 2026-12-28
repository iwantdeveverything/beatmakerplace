'use client';

import React, { useState } from 'react';
import {
  Copy,
  CornerLeftUp,
  Sliders,
  Sparkles,
  Type,
} from 'lucide-react';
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
import { AdminBadge } from '../../../admin/components/ui/AdminPrimitives';
import {
  StudioIconButton,
  StudioSegmentedControl,
} from './StudioUiPrimitives';
import { ContentTab } from './inspector/ContentTab';
import { StyleTab } from './inspector/StyleTab';
import { MotionAdvancedTab } from './inspector/MotionAdvancedTab';
import type { ActiveBoxLayer } from './inspector/BoxModelInspector';

type InspectorTab = 'content' | 'style' | 'motion';

interface InspectorPanelProps {
  node: BuilderNode | null;
  isRoot?: boolean;
  onSelectParent?: () => void;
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
  isRoot = false,
  onSelectParent,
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
  const [activeTab, setActiveTab] = useState<InspectorTab>('style');

  if (!node) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6 text-center text-xs text-[#8ea1bd]">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#131b29] text-[#22d3ee]">
          <Sliders className="h-5 w-5" />
        </div>
        <p className="font-semibold text-[#eef4ff]">Sin elemento seleccionado</p>
        <p className="mt-1 max-w-[220px] leading-relaxed text-[#7c90ad]">
          Haz clic en cualquier bloque del lienzo o del panel de capas para editar su contenido, estilo o animaciones.
        </p>
      </div>
    );
  }

  const meta = getWidgetMeta(node.type);
  const vpLabel = getViewportLabel(viewport);
  const displayName = (node.name || meta.label).trim();
  const showTypeBadge =
    displayName.toLowerCase() !== meta.label.trim().toLowerCase();

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#0c111a]">
      {/* Compact 1-row Node Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[rgba(148,184,224,0.12)] px-3 py-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-xs font-semibold text-[#eef4ff]">
              {displayName}
            </p>
            {showTypeBadge ? (
              <AdminBadge tone="cyan" className="px-1.5 py-0 text-[9px]">
                {meta.label}
              </AdminBadge>
            ) : null}
          </div>
        </div>
        {!isRoot && onSelectParent ? (
          <StudioIconButton
            size="xs"
            onClick={onSelectParent}
            title="Seleccionar contenedor padre"
            aria-label="Seleccionar contenedor padre"
          >
            <CornerLeftUp className="h-3.5 w-3.5" />
          </StudioIconButton>
        ) : null}
      </div>

      {/* Compact 1-row Responsive Scope Strip */}
      <div className="flex shrink-0 items-center gap-1.5 border-b border-[rgba(148,184,224,0.1)] bg-[#0a0f18] px-2.5 py-1.5">
        <StudioSegmentedControl
          size="xs"
          fullWidth
          ariaLabel={`Alcance de edición responsive (${vpLabel})`}
          value={editScope}
          onChange={onEditScopeChange}
          options={[
            {
              id: 'current',
              label: `Solo ${vpLabel}`,
              title: `Los cambios afectan solo a ${vpLabel}`,
            },
            {
              id: 'cascade',
              label: 'Cascada',
              title: 'Cascada estándar: Desktop → Tablet → Móvil',
            },
            {
              id: 'all',
              label: 'Todos',
              title: 'Los cambios se aplican a los 3 dispositivos',
            },
          ]}
        />
        <StudioIconButton
          size="xs"
          tone="cyan"
          onClick={() => onSyncViewportToAll('both')}
          title={`Copiar estilo y contenido de ${vpLabel} a todos los dispositivos`}
          aria-label={`Copiar ${vpLabel} a todos los dispositivos`}
          className="h-7 w-7 border-[rgba(148,184,224,0.14)] bg-[#090d14]"
        >
          <Copy className="h-3 w-3" />
        </StudioIconButton>
      </div>

      {/* Clean Admin 3-Tab Bar */}
      <div className="shrink-0 border-b border-[rgba(148,184,224,0.12)] px-2.5 py-1.5">
        <StudioSegmentedControl
          size="sm"
          fullWidth
          ariaLabel="Secciones del inspector"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            {
              id: 'content',
              label: 'Contenido',
              icon: <Type className="h-3 w-3 shrink-0" />,
            },
            {
              id: 'style',
              label: 'Estilo',
              icon: <Sliders className="h-3 w-3 shrink-0" />,
            },
            {
              id: 'motion',
              label: 'Motion',
              icon: <Sparkles className="h-3 w-3 shrink-0" />,
            },
          ]}
        />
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
