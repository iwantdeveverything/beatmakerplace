'use client';

import React from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Copy,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  isContainerNodeType,
  type BuilderNode,
  type ResponsiveEditScope,
  type StyleProperties,
  type ViewportMode,
} from '../../../domain/builder-node.entity';
import { parseCssMeasure } from '../../../domain/css-units';
import { getFontEntry } from '../../../domain/fonts-catalog';
import {
  countViewportStyleOverrides,
  getViewportLabel,
  resolveCascadedStyle,
} from '../../renderer/style-resolver';
import { AdminBadge } from '../../../../admin/components/ui/AdminPrimitives';
import {
  STUDIO_INPUT_CLS,
  STUDIO_LABEL_CLS,
  STUDIO_OPTION_BG,
  STUDIO_SELECT_CLS,
  StudioRangeSlider,
  StudioSection,
  StudioSegmentedControl,
} from '../StudioUiPrimitives';
import {
  BoxModelInspector,
  type ActiveBoxLayer,
} from './BoxModelInspector';
import { CssMeasureControl } from './CssMeasureControl';
import { FontFamilyPicker } from './FontFamilyPicker';

interface StyleTabProps {
  node: BuilderNode;
  viewport: ViewportMode;
  editScope: ResponsiveEditScope;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  onResetViewport: () => void;
  onSyncStylesToAll: () => void;
  showBoxOverlay?: boolean;
  onToggleBoxOverlay?: () => void;
  onHoverBoxLayer?: (layer: ActiveBoxLayer) => void;
}

const FONT_SIZE_PRESETS = [14, 16, 20, 24, 32, 48, 64] as const;

const FONT_WEIGHT_OPTIONS = [
  { value: '400', label: '400 Regular' },
  { value: '500', label: '500 Medium' },
  { value: '600', label: '600 SemiBold' },
  { value: '700', label: '700 Bold' },
  { value: '800', label: '800 ExtraBold' },
  { value: '900', label: '900 Black' },
] as const;

const COLOR_SWATCHES = [
  { hex: '#eef4ff', name: 'Texto claro' },
  { hex: '#94a3b8', name: 'Slate muted' },
  { hex: '#22d3ee', name: 'Cyan acento' },
  { hex: '#2dd4bf', name: 'Teal' },
  { hex: '#f43f5e', name: 'Coral' },
  { hex: '#fb923c', name: 'Ámbar' },
  { hex: '#0e141f', name: 'Surface' },
  { hex: '#090d14', name: 'Base oscura' },
] as const;

const GRADIENT_PRESETS = [
  { label: 'Ninguno', value: '' },
  {
    label: 'Cyber Cian',
    value:
      'linear-gradient(135deg, rgba(34,211,238,0.22) 0%, rgba(11,15,23,0.92) 100%)',
  },
  {
    label: 'Coral Synth',
    value:
      'linear-gradient(135deg, rgba(244,63,94,0.24) 0%, rgba(17,22,33,0.95) 100%)',
  },
  {
    label: 'Deep Slate',
    value: 'linear-gradient(180deg, #1a2230 0%, #0b0f17 100%)',
  },
  {
    label: 'OLED Teal',
    value: 'linear-gradient(135deg, #071924 0%, #0c2c38 100%)',
  },
  {
    label: 'Trim Spectrum',
    value:
      'linear-gradient(90deg, rgba(34,211,238,0.2) 0%, rgba(244,63,94,0.2) 100%)',
  },
];

const SHADOW_PRESETS = [
  { label: 'Ninguna', value: '' },
  { label: 'Suave', value: '0 10px 28px -12px rgba(0,0,0,0.65)' },
  { label: 'Rack Deep', value: '0 18px 42px rgba(0,0,0,0.72)' },
  { label: 'Glow Cian', value: '0 0 28px -6px rgba(34,211,238,0.48)' },
  { label: 'Glow Coral', value: '0 0 28px -6px rgba(244,63,94,0.48)' },
];

export function StyleTab({
  node,
  viewport,
  editScope,
  onUpdateStyle,
  onResetViewport,
  onSyncStylesToAll,
  showBoxOverlay = false,
  onToggleBoxOverlay,
  onHoverBoxLayer,
}: StyleTabProps) {
  const s = resolveCascadedStyle(node.styles, viewport);
  const vpLabel = getViewportLabel(viewport);
  const overrideCount = countViewportStyleOverrides(node.styles, viewport);
  const activeFont = getFontEntry(s.fontFamily);
  const supportedWeights = activeFont
    ? new Set(activeFont.weights.map(String))
    : null;

  const parsedSize = parseCssMeasure(s.fontSize, 'px');
  const sliderSizePx =
    parsedSize.value !== null && parsedSize.unit === 'px'
      ? Math.max(10, Math.min(96, Math.round(parsedSize.value)))
      : parsedSize.value !== null &&
          (parsedSize.unit === 'rem' || parsedSize.unit === 'em')
        ? Math.max(10, Math.min(96, Math.round(parsedSize.value * 16)))
        : 16;

  const scopeLabel =
    editScope === 'current'
      ? `Solo ${vpLabel}`
      : editScope === 'all'
        ? 'Todos'
        : `Cascada · ${vpLabel}`;

  const typographyCount = [
    s.fontFamily,
    s.fontSize,
    s.fontWeight,
    s.lineHeight,
    s.letterSpacing,
    s.textAlign,
    s.textTransform,
  ].filter(Boolean).length;

  const colorCount = [
    s.color,
    s.backgroundColor,
    s.backgroundGradient,
    s.backgroundImage,
  ].filter(Boolean).length;

  return (
    <div className="space-y-3.5">
      {/* Compact Scope Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(148,184,224,0.12)] bg-[#090d14] px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#67e8f9]">
            {scopeLabel}
          </span>
          {overrideCount > 0 ? (
            <AdminBadge tone="cyan" className="px-1.5 py-0 text-[9px]">
              {overrideCount}
            </AdminBadge>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSyncStylesToAll}
            title={`Copiar estilo de ${vpLabel} a Desktop, Tablet y Móvil`}
            className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-[#67e8f9] hover:text-[#eef4ff]"
          >
            <Copy className="h-3 w-3" /> A todos
          </button>
          <button
            type="button"
            onClick={onResetViewport}
            title={`Restablecer estilos de ${vpLabel}`}
            className="inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-[#8ea1bd] hover:text-[#eef4ff]"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      {/* Typography */}
      <StudioSection
        title="Tipografía"
        defaultOpen
        badge={
          typographyCount > 0 ? (
            <AdminBadge tone="cyan" className="px-1.5 py-0 text-[9px]">
              {typographyCount}
            </AdminBadge>
          ) : null
        }
      >
        <FontFamilyPicker
          value={s.fontFamily}
          onChange={(family) => onUpdateStyle({ fontFamily: family })}
        />

        {/* Font Size: live input + synchronized slider + 1-click presets */}
        <div className="space-y-2 rounded-lg border border-[rgba(148,184,224,0.1)] bg-[#090d14]/60 p-2.5">
          <CssMeasureControl
            label="Tamaño"
            value={s.fontSize}
            defaultUnit="px"
            placeholder="16px"
            onChange={(val) => onUpdateStyle({ fontSize: val })}
          />
          <input
            type="range"
            min={10}
            max={96}
            step={1}
            value={sliderSizePx}
            aria-label="Deslizador de tamaño de fuente"
            onChange={(e) => onUpdateStyle({ fontSize: `${e.target.value}px` })}
            className="studio-range"
          />
          <div className="flex flex-wrap gap-1">
            {FONT_SIZE_PRESETS.map((px) => {
              const target = `${px}px`;
              const active = s.fontSize === target;
              return (
                <button
                  key={px}
                  type="button"
                  onClick={() => onUpdateStyle({ fontSize: target })}
                  className={`flex-1 cursor-pointer rounded-md border py-0.5 font-mono text-[10px] font-medium tabular-nums transition-colors ${
                    active
                      ? 'border-[#22d3ee]/40 bg-[#22d3ee]/14 text-[#67e8f9]'
                      : 'border-[rgba(148,184,224,0.12)] bg-[#0e141f] text-[#8ea1bd] hover:border-[rgba(148,184,224,0.26)] hover:text-[#eef4ff]'
                  }`}
                >
                  {px}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weight */}
        <div>
          <label className={STUDIO_LABEL_CLS}>
            Peso
            {activeFont ? (
              <span className="ml-1.5 font-normal text-[#7c90ad]">
                ({activeFont.weights.join(', ')})
              </span>
            ) : null}
          </label>
          <select
            value={s.fontWeight || ''}
            onChange={(e) =>
              onUpdateStyle({ fontWeight: e.target.value || undefined })
            }
            className={STUDIO_SELECT_CLS}
          >
            <option value="" className={STUDIO_OPTION_BG}>
              Automático
            </option>
            {FONT_WEIGHT_OPTIONS.map((w) => {
              const unsupported =
                supportedWeights !== null && !supportedWeights.has(w.value);
              return (
                <option
                  key={w.value}
                  value={w.value}
                  className={STUDIO_OPTION_BG}
                >
                  {w.label}
                  {unsupported ? ' (simulado)' : ''}
                </option>
              );
            })}
          </select>
        </div>

        {/* Alignment & Transform 1-click segmented controls */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className={STUDIO_LABEL_CLS}>Alineación</span>
            <StudioSegmentedControl
              size="xs"
              fullWidth
              allowDeselect
              ariaLabel="Alineación de texto"
              value={s.textAlign}
              onChange={(val) => onUpdateStyle({ textAlign: val })}
              onClear={() => onUpdateStyle({ textAlign: undefined })}
              options={[
                {
                  id: 'left',
                  icon: <AlignLeft className="h-3.5 w-3.5" />,
                  title: 'Izquierda',
                },
                {
                  id: 'center',
                  icon: <AlignCenter className="h-3.5 w-3.5" />,
                  title: 'Centro',
                },
                {
                  id: 'right',
                  icon: <AlignRight className="h-3.5 w-3.5" />,
                  title: 'Derecha',
                },
                {
                  id: 'justify',
                  icon: <AlignJustify className="h-3.5 w-3.5" />,
                  title: 'Justificado',
                },
              ]}
            />
          </div>
          <div>
            <span className={STUDIO_LABEL_CLS}>Transformación</span>
            <StudioSegmentedControl
              size="xs"
              fullWidth
              allowDeselect
              ariaLabel="Transformación de texto"
              value={s.textTransform}
              onChange={(val) => onUpdateStyle({ textTransform: val })}
              onClear={() => onUpdateStyle({ textTransform: undefined })}
              options={[
                { id: 'none', label: 'Ab', title: 'Normal' },
                { id: 'uppercase', label: 'AA', title: 'MAYÚSCULAS' },
                { id: 'capitalize', label: 'Aa', title: 'Capitalizar' },
                { id: 'lowercase', label: 'aa', title: 'minúsculas' },
              ]}
            />
          </div>
        </div>

        {/* Line height & Letter spacing */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={STUDIO_LABEL_CLS}>Interlineado</label>
            <input
              type="text"
              value={s.lineHeight || ''}
              onChange={(e) =>
                onUpdateStyle({ lineHeight: e.target.value || undefined })
              }
              placeholder="1.4"
              className={`${STUDIO_INPUT_CLS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label className={STUDIO_LABEL_CLS}>Tracking</label>
            <input
              type="text"
              value={s.letterSpacing || ''}
              onChange={(e) =>
                onUpdateStyle({ letterSpacing: e.target.value || undefined })
              }
              placeholder="0em"
              className={`${STUDIO_INPUT_CLS} font-mono tabular-nums`}
            />
          </div>
        </div>
      </StudioSection>

      {/* Colors & Background */}
      <StudioSection
        title="Colores y Fondo"
        defaultOpen
        badge={
          colorCount > 0 ? (
            <AdminBadge tone="cyan" className="px-1.5 py-0 text-[9px]">
              {colorCount}
            </AdminBadge>
          ) : null
        }
      >
        <div className="space-y-2">
          <div>
            <span className={STUDIO_LABEL_CLS}>Color de texto</span>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                aria-label="Selector de color de texto"
                value={/^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : '#eef4ff'}
                onChange={(e) => onUpdateStyle({ color: e.target.value })}
                className="h-7 w-8 shrink-0 cursor-pointer rounded-md border border-[rgba(148,184,224,0.18)] bg-transparent p-0.5"
              />
              <input
                type="text"
                value={s.color || ''}
                onChange={(e) =>
                  onUpdateStyle({ color: e.target.value || undefined })
                }
                placeholder="#eef4ff"
                className={`${STUDIO_INPUT_CLS} font-mono`}
              />
              {s.color ? (
                <button
                  type="button"
                  onClick={() => onUpdateStyle({ color: undefined })}
                  title="Quitar color de texto"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[rgba(148,184,224,0.14)] text-[#7c90ad] hover:text-[#eef4ff]"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={`fg-${sw.hex}`}
                  type="button"
                  title={`${sw.name} (${sw.hex})`}
                  aria-label={`Color de texto ${sw.name}`}
                  onClick={() => onUpdateStyle({ color: sw.hex })}
                  style={{ backgroundColor: sw.hex }}
                  className={`h-4 w-4 cursor-pointer rounded-full border transition-transform hover:scale-110 ${
                    s.color?.toLowerCase() === sw.hex
                      ? 'border-[#22d3ee] ring-2 ring-[#22d3ee]/40'
                      : 'border-white/25'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="pt-1">
            <span className={STUDIO_LABEL_CLS}>Fondo sólido</span>
            <div className="flex items-center gap-1.5">
              <input
                type="color"
                aria-label="Selector de color de fondo"
                value={
                  /^#[0-9a-f]{6}$/i.test(s.backgroundColor || '')
                    ? s.backgroundColor
                    : '#0e141f'
                }
                onChange={(e) =>
                  onUpdateStyle({ backgroundColor: e.target.value })
                }
                className="h-7 w-8 shrink-0 cursor-pointer rounded-md border border-[rgba(148,184,224,0.18)] bg-transparent p-0.5"
              />
              <input
                type="text"
                value={s.backgroundColor || ''}
                onChange={(e) =>
                  onUpdateStyle({ backgroundColor: e.target.value || undefined })
                }
                placeholder="transparent"
                className={`${STUDIO_INPUT_CLS} font-mono`}
              />
              {s.backgroundColor ? (
                <button
                  type="button"
                  onClick={() => onUpdateStyle({ backgroundColor: undefined })}
                  title="Quitar fondo sólido"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[rgba(148,184,224,0.14)] text-[#7c90ad] hover:text-[#eef4ff]"
                >
                  <X className="h-3 w-3" />
                </button>
              ) : null}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              {COLOR_SWATCHES.map((sw) => (
                <button
                  key={`bg-${sw.hex}`}
                  type="button"
                  title={`${sw.name} (${sw.hex})`}
                  aria-label={`Color de fondo ${sw.name}`}
                  onClick={() => onUpdateStyle({ backgroundColor: sw.hex })}
                  style={{ backgroundColor: sw.hex }}
                  className={`h-4 w-4 cursor-pointer rounded-full border transition-transform hover:scale-110 ${
                    s.backgroundColor?.toLowerCase() === sw.hex
                      ? 'border-[#22d3ee] ring-2 ring-[#22d3ee]/40'
                      : 'border-white/25'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className={STUDIO_LABEL_CLS}>Degradado (preset)</label>
          <select
            value={s.backgroundGradient || ''}
            onChange={(e) =>
              onUpdateStyle({ backgroundGradient: e.target.value || undefined })
            }
            className={STUDIO_SELECT_CLS}
          >
            {GRADIENT_PRESETS.map((g) => (
              <option key={g.label} value={g.value} className={STUDIO_OPTION_BG}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={STUDIO_LABEL_CLS}>Imagen de fondo (URL HTTPS)</label>
          <input
            type="url"
            value={s.backgroundImage || ''}
            onChange={(e) =>
              onUpdateStyle({ backgroundImage: e.target.value || undefined })
            }
            placeholder="https://..."
            className={STUDIO_INPUT_CLS}
          />
        </div>
      </StudioSection>

      {/* Flex & Grid Layout */}
      <StudioSection
        title="Layout Flex / Grid"
        defaultOpen={isContainerNodeType(node.type)}
      >
        <div>
          <span className={STUDIO_LABEL_CLS}>Display</span>
          <StudioSegmentedControl
            size="xs"
            fullWidth
            allowDeselect
            ariaLabel="Modo de display"
            value={s.display}
            onChange={(val) => onUpdateStyle({ display: val })}
            onClear={() => onUpdateStyle({ display: undefined })}
            options={[
              { id: 'block', label: 'Block' },
              { id: 'flex', label: 'Flex' },
              { id: 'grid', label: 'Grid' },
              { id: 'none', label: 'Oculto' },
            ]}
          />
        </div>

        <div>
          <span className={STUDIO_LABEL_CLS}>Dirección Flex</span>
          <StudioSegmentedControl
            size="xs"
            fullWidth
            allowDeselect
            ariaLabel="Dirección flex"
            value={s.flexDirection}
            onChange={(val) => onUpdateStyle({ flexDirection: val })}
            onClear={() => onUpdateStyle({ flexDirection: undefined })}
            options={[
              { id: 'row', label: 'Fila →' },
              { id: 'column', label: 'Col ↓' },
              { id: 'row-reverse', label: '← Rev' },
              { id: 'column-reverse', label: '↑ Rev' },
            ]}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={STUDIO_LABEL_CLS}>Justify</label>
            <select
              value={s.justifyContent || ''}
              onChange={(e) =>
                onUpdateStyle({
                  justifyContent: (e.target.value ||
                    undefined) as StyleProperties['justifyContent'],
                })
              }
              className={STUDIO_SELECT_CLS}
            >
              <option value="" className={STUDIO_OPTION_BG}>
                Auto
              </option>
              <option value="flex-start" className={STUDIO_OPTION_BG}>
                Inicio
              </option>
              <option value="center" className={STUDIO_OPTION_BG}>
                Centro
              </option>
              <option value="flex-end" className={STUDIO_OPTION_BG}>
                Final
              </option>
              <option value="space-between" className={STUDIO_OPTION_BG}>
                Space Between
              </option>
              <option value="space-around" className={STUDIO_OPTION_BG}>
                Space Around
              </option>
            </select>
          </div>
          <div>
            <label className={STUDIO_LABEL_CLS}>Align Items</label>
            <select
              value={s.alignItems || ''}
              onChange={(e) =>
                onUpdateStyle({
                  alignItems: (e.target.value ||
                    undefined) as StyleProperties['alignItems'],
                })
              }
              className={STUDIO_SELECT_CLS}
            >
              <option value="" className={STUDIO_OPTION_BG}>
                Auto
              </option>
              <option value="stretch" className={STUDIO_OPTION_BG}>
                Stretch
              </option>
              <option value="flex-start" className={STUDIO_OPTION_BG}>
                Inicio
              </option>
              <option value="center" className={STUDIO_OPTION_BG}>
                Centro
              </option>
              <option value="flex-end" className={STUDIO_OPTION_BG}>
                Final
              </option>
            </select>
          </div>
          <CssMeasureControl
            label="Gap"
            value={s.gap}
            defaultUnit="px"
            allowAuto={false}
            placeholder="16px"
            onChange={(val) => onUpdateStyle({ gap: val })}
          />
          <div>
            <label className={STUDIO_LABEL_CLS}>Columnas Grid (1–6)</label>
            <input
              type="number"
              min={1}
              max={6}
              value={s.gridCols || ''}
              onChange={(e) =>
                onUpdateStyle({
                  gridCols: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className={`${STUDIO_INPUT_CLS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label className={STUDIO_LABEL_CLS}>Flex Wrap</label>
            <select
              value={s.flexWrap || ''}
              onChange={(e) =>
                onUpdateStyle({
                  flexWrap: (e.target.value ||
                    undefined) as StyleProperties['flexWrap'],
                })
              }
              className={STUDIO_SELECT_CLS}
            >
              <option value="" className={STUDIO_OPTION_BG}>
                Auto
              </option>
              <option value="nowrap" className={STUDIO_OPTION_BG}>
                No Wrap
              </option>
              <option value="wrap" className={STUDIO_OPTION_BG}>
                Wrap
              </option>
            </select>
          </div>
          <div>
            <label className={STUDIO_LABEL_CLS}>Proporción Flex</label>
            <select
              value={s.flex || ''}
              onChange={(e) =>
                onUpdateStyle({ flex: e.target.value || undefined })
              }
              className={STUDIO_SELECT_CLS}
            >
              <option value="" className={STUDIO_OPTION_BG}>
                Auto
              </option>
              <option value="1 1 0%" className={STUDIO_OPTION_BG}>
                Igual (1 1 0%)
              </option>
              <option value="1.35 1 0%" className={STUDIO_OPTION_BG}>
                Principal (1.35)
              </option>
              <option value="2 1 0%" className={STUDIO_OPTION_BG}>
                Doble (2 1 0%)
              </option>
              <option value="none" className={STUDIO_OPTION_BG}>
                Fijo (none)
              </option>
            </select>
          </div>
          <div className="col-span-2">
            <label className={STUDIO_LABEL_CLS}>Align Self (ítem)</label>
            <select
              value={s.alignSelf || ''}
              onChange={(e) =>
                onUpdateStyle({
                  alignSelf: (e.target.value ||
                    undefined) as StyleProperties['alignSelf'],
                })
              }
              className={STUDIO_SELECT_CLS}
            >
              <option value="" className={STUDIO_OPTION_BG}>
                Auto
              </option>
              <option value="stretch" className={STUDIO_OPTION_BG}>
                Stretch
              </option>
              <option value="flex-start" className={STUDIO_OPTION_BG}>
                Inicio
              </option>
              <option value="center" className={STUDIO_OPTION_BG}>
                Centro
              </option>
              <option value="flex-end" className={STUDIO_OPTION_BG}>
                Final
              </option>
            </select>
          </div>
        </div>
      </StudioSection>

      {/* Box Model */}
      <StudioSection title="Espaciado y Dimensiones" defaultOpen>
        <BoxModelInspector
          nodeId={node.id}
          styles={s}
          onUpdateStyle={onUpdateStyle}
          showBoxOverlay={showBoxOverlay}
          onToggleBoxOverlay={onToggleBoxOverlay}
          onHoverBoxLayer={onHoverBoxLayer}
        />

        <div className="grid grid-cols-2 gap-2 pt-1">
          <CssMeasureControl
            label="Ancho"
            value={s.width}
            defaultUnit="%"
            placeholder="100%"
            onChange={(val) => onUpdateStyle({ width: val })}
          />
          <CssMeasureControl
            label="Máx. Ancho"
            value={s.maxWidth}
            defaultUnit="px"
            placeholder="1280px"
            onChange={(val) => onUpdateStyle({ maxWidth: val })}
          />
          <CssMeasureControl
            label="Alt. Mín."
            value={s.minHeight}
            defaultUnit="px"
            placeholder="auto"
            onChange={(val) => onUpdateStyle({ minHeight: val })}
            className="col-span-2"
          />
        </div>
      </StudioSection>

      {/* Borders, Shadow, Effects */}
      <StudioSection title="Bordes, Sombras y Efectos" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-2">
          <CssMeasureControl
            label="Grosor borde"
            value={s.borderWidth}
            defaultUnit="px"
            allowAuto={false}
            placeholder="1px"
            onChange={(val) => onUpdateStyle({ borderWidth: val })}
          />
          <div>
            <label className={STUDIO_LABEL_CLS}>Estilo borde</label>
            <select
              value={s.borderStyle || ''}
              onChange={(e) =>
                onUpdateStyle({
                  borderStyle: (e.target.value ||
                    undefined) as StyleProperties['borderStyle'],
                })
              }
              className={STUDIO_SELECT_CLS}
            >
              <option value="" className={STUDIO_OPTION_BG}>
                Auto
              </option>
              <option value="none" className={STUDIO_OPTION_BG}>
                None
              </option>
              <option value="solid" className={STUDIO_OPTION_BG}>
                Solid
              </option>
              <option value="dashed" className={STUDIO_OPTION_BG}>
                Dashed
              </option>
              <option value="dotted" className={STUDIO_OPTION_BG}>
                Dotted
              </option>
            </select>
          </div>
          <div>
            <label className={STUDIO_LABEL_CLS}>Color borde</label>
            <input
              type="text"
              value={s.borderColor || ''}
              onChange={(e) =>
                onUpdateStyle({ borderColor: e.target.value || undefined })
              }
              placeholder="rgba(148,184,224,0.2)"
              className={`${STUDIO_INPUT_CLS} font-mono`}
            />
          </div>
          <CssMeasureControl
            label="Border Radius"
            value={s.borderRadius}
            defaultUnit="px"
            allowAuto={false}
            placeholder="16px"
            onChange={(val) => onUpdateStyle({ borderRadius: val })}
          />
        </div>
        <div>
          <label className={STUDIO_LABEL_CLS}>Sombra (preset)</label>
          <select
            value={s.boxShadow || ''}
            onChange={(e) =>
              onUpdateStyle({ boxShadow: e.target.value || undefined })
            }
            className={STUDIO_SELECT_CLS}
          >
            {SHADOW_PRESETS.map((sh) => (
              <option key={sh.label} value={sh.value} className={STUDIO_OPTION_BG}>
                {sh.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2.5">
          <CssMeasureControl
            label="Blur (glass)"
            value={s.backdropBlur}
            defaultUnit="px"
            allowAuto={false}
            placeholder="12px"
            onChange={(val) => onUpdateStyle({ backdropBlur: val })}
          />
          <StudioRangeSlider
            label="Opacidad"
            value={Math.round((s.opacity ?? 1) * 100)}
            displayValue={`${Math.round((s.opacity ?? 1) * 100)}%`}
            min={0}
            max={100}
            step={5}
            onChange={(val) => onUpdateStyle({ opacity: val / 100 })}
            onReset={
              s.opacity !== undefined && s.opacity !== 1
                ? () => onUpdateStyle({ opacity: undefined })
                : undefined
            }
          />
        </div>
      </StudioSection>
    </div>
  );
}
