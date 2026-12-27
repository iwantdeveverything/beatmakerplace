'use client';

import React from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import {
  isContainerNodeType,
  type BuilderNode,
  type ResponsiveEditScope,
  type StyleProperties,
  type ViewportMode,
} from '../../../domain/builder-node.entity';
import { FONTS_CATALOG } from '../../../domain/fonts-catalog';
import {
  countViewportStyleOverrides,
  getViewportLabel,
  resolveCascadedStyle,
} from '../../renderer/style-resolver';

interface StyleTabProps {
  node: BuilderNode;
  viewport: ViewportMode;
  editScope: ResponsiveEditScope;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  onResetViewport: () => void;
  onSyncStylesToAll: () => void;
}

const INPUT_CLS =
  'hw-well w-full rounded-lg border border-[var(--hw-bezel)] px-2 py-1 text-xs text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none focus:border-[var(--hw-accent)]';
const LABEL_CLS = 'hw-label-silk mb-1 block text-[9px] font-bold text-[var(--hw-ink-muted)]';

const GRADIENT_PRESETS = [
  { label: 'Ninguno', value: '' },
  {
    label: 'Cyber Cian',
    value: 'linear-gradient(135deg, rgba(34,211,238,0.22) 0%, rgba(11,15,23,0.92) 100%)',
  },
  {
    label: 'Coral Synth',
    value: 'linear-gradient(135deg, rgba(244,63,94,0.24) 0%, rgba(17,22,33,0.95) 100%)',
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
    value: 'linear-gradient(90deg, rgba(34,211,238,0.2) 0%, rgba(244,63,94,0.2) 100%)',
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
}: StyleTabProps) {
  const s = resolveCascadedStyle(node.styles, viewport);
  const vpLabel = getViewportLabel(viewport);
  const overrideCount = countViewportStyleOverrides(node.styles, viewport);
  const scopeLabel =
    editScope === 'current'
      ? `Solo ${vpLabel}`
      : editScope === 'all'
        ? 'Todos'
        : `Cascada · ${vpLabel}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-[var(--hw-bezel)] bg-[var(--hw-well)] px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] font-bold uppercase text-[var(--hw-accent)]">
            {scopeLabel}
          </span>
          {overrideCount > 0 && (
            <span className="rounded bg-cyan-500/20 px-1 py-0.5 font-mono text-[9px] font-bold text-[var(--hw-accent)]">
              {overrideCount} propio{overrideCount === 1 ? '' : 's'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSyncStylesToAll}
            title={`Copiar estilo de ${vpLabel} a Desktop, Tablet y Móvil`}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--hw-accent)] hover:underline"
          >
            <Copy className="h-3 w-3" /> A todos
          </button>
          <button
            type="button"
            onClick={onResetViewport}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--hw-ink-muted)] hover:text-[var(--hw-ink)]"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      {/* Typography */}
      <details open className="space-y-2.5 border-b border-[var(--hw-bezel)] pb-3">
        <summary className="hw-label-silk cursor-pointer text-[10px] font-bold text-[var(--hw-accent)]">
          Tipografía & Google Fonts
        </summary>
        <div>
          <label className={LABEL_CLS}>Fuente</label>
          <select
            value={s.fontFamily || ''}
            onChange={(e) => onUpdateStyle({ fontFamily: e.target.value || undefined })}
            className={INPUT_CLS}
          >
            <option value="" className="bg-[var(--hw-chassis-deep)]">Heredar (Sistema)</option>
            {FONTS_CATALOG.map((f) => (
              <option key={f.family} value={f.family} className="bg-[var(--hw-chassis-deep)]">
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Tamaño (px/rem)</label>
            <input
              type="text"
              value={s.fontSize || ''}
              onChange={(e) => onUpdateStyle({ fontSize: e.target.value || undefined })}
              placeholder="16px"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Peso</label>
            <select
              value={s.fontWeight || ''}
              onChange={(e) => onUpdateStyle({ fontWeight: e.target.value || undefined })}
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              {['400', '500', '600', '700', '800', '900'].map((w) => (
                <option key={w} value={w} className="bg-[var(--hw-chassis-deep)]">
                  {w}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Interlineado</label>
            <input
              type="text"
              value={s.lineHeight || ''}
              onChange={(e) => onUpdateStyle({ lineHeight: e.target.value || undefined })}
              placeholder="1.5"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Tracking</label>
            <input
              type="text"
              value={s.letterSpacing || ''}
              onChange={(e) => onUpdateStyle({ letterSpacing: e.target.value || undefined })}
              placeholder="0em"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Alineación</label>
            <select
              value={s.textAlign || ''}
              onChange={(e) =>
                onUpdateStyle({
                  textAlign: (e.target.value || undefined) as StyleProperties['textAlign'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="left" className="bg-[var(--hw-chassis-deep)]">Izquierda</option>
              <option value="center" className="bg-[var(--hw-chassis-deep)]">Centro</option>
              <option value="right" className="bg-[var(--hw-chassis-deep)]">Derecha</option>
              <option value="justify" className="bg-[var(--hw-chassis-deep)]">Justificado</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Transformación</label>
            <select
              value={s.textTransform || ''}
              onChange={(e) =>
                onUpdateStyle({
                  textTransform: (e.target.value || undefined) as StyleProperties['textTransform'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Normal</option>
              <option value="uppercase" className="bg-[var(--hw-chassis-deep)]">MAYÚSCULAS</option>
              <option value="capitalize" className="bg-[var(--hw-chassis-deep)]">Capitalizar</option>
              <option value="lowercase" className="bg-[var(--hw-chassis-deep)]">minúsculas</option>
            </select>
          </div>
        </div>
      </details>

      {/* Colors & Background */}
      <details open className="space-y-2.5 border-b border-[var(--hw-bezel)] pb-3">
        <summary className="hw-label-silk cursor-pointer text-[10px] font-bold text-[var(--hw-accent)]">
          Colores & Fondo
        </summary>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Color de texto</label>
            <div className="flex gap-1">
              <input
                type="color"
                value={/^#[0-9a-f]{6}$/i.test(s.color || '') ? s.color : '#eef4ff'}
                onChange={(e) => onUpdateStyle({ color: e.target.value })}
                className="h-7 w-8 shrink-0 cursor-pointer rounded border border-[var(--hw-bezel)] bg-transparent"
              />
              <input
                type="text"
                value={s.color || ''}
                onChange={(e) => onUpdateStyle({ color: e.target.value || undefined })}
                placeholder="#eef4ff"
                className={INPUT_CLS}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Fondo sólido</label>
            <div className="flex gap-1">
              <input
                type="color"
                value={
                  /^#[0-9a-f]{6}$/i.test(s.backgroundColor || '')
                    ? s.backgroundColor
                    : '#111621'
                }
                onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
                className="h-7 w-8 shrink-0 cursor-pointer rounded border border-[var(--hw-bezel)] bg-transparent"
              />
              <input
                type="text"
                value={s.backgroundColor || ''}
                onChange={(e) =>
                  onUpdateStyle({ backgroundColor: e.target.value || undefined })
                }
                placeholder="transparent"
                className={INPUT_CLS}
              />
            </div>
          </div>
        </div>
        <div>
          <label className={LABEL_CLS}>Degradado (preset)</label>
          <select
            value={s.backgroundGradient || ''}
            onChange={(e) =>
              onUpdateStyle({ backgroundGradient: e.target.value || undefined })
            }
            className={INPUT_CLS}
          >
            {GRADIENT_PRESETS.map((g) => (
              <option key={g.label} value={g.value} className="bg-[var(--hw-chassis-deep)]">
                {g.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL_CLS}>Imagen de fondo (URL HTTPS)</label>
          <input
            type="url"
            value={s.backgroundImage || ''}
            onChange={(e) =>
              onUpdateStyle({ backgroundImage: e.target.value || undefined })
            }
            placeholder="https://..."
            className={INPUT_CLS}
          />
        </div>
      </details>

      {/* Flex & Grid Layout */}
      <details open={isContainerNodeType(node.type)} className="space-y-2.5 border-b border-[var(--hw-bezel)] pb-3">
        <summary className="hw-label-silk cursor-pointer text-[10px] font-bold text-[var(--hw-accent)]">
          Layout Flex / Grid
        </summary>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Display</label>
            <select
              value={s.display || ''}
              onChange={(e) =>
                onUpdateStyle({
                  display: (e.target.value || undefined) as StyleProperties['display'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              {['block', 'flex', 'inline-flex', 'grid', 'none'].map((d) => (
                <option key={d} value={d} className="bg-[var(--hw-chassis-deep)]">
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Dirección Flex</label>
            <select
              value={s.flexDirection || ''}
              onChange={(e) =>
                onUpdateStyle({
                  flexDirection: (e.target.value || undefined) as StyleProperties['flexDirection'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="row" className="bg-[var(--hw-chassis-deep)]">Row</option>
              <option value="column" className="bg-[var(--hw-chassis-deep)]">Column</option>
              <option value="row-reverse" className="bg-[var(--hw-chassis-deep)]">Row Reverse</option>
              <option value="column-reverse" className="bg-[var(--hw-chassis-deep)]">Col Reverse</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Justify</label>
            <select
              value={s.justifyContent || ''}
              onChange={(e) =>
                onUpdateStyle({
                  justifyContent: (e.target.value || undefined) as StyleProperties['justifyContent'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="flex-start" className="bg-[var(--hw-chassis-deep)]">Inicio</option>
              <option value="center" className="bg-[var(--hw-chassis-deep)]">Centro</option>
              <option value="flex-end" className="bg-[var(--hw-chassis-deep)]">Final</option>
              <option value="space-between" className="bg-[var(--hw-chassis-deep)]">Space Between</option>
              <option value="space-around" className="bg-[var(--hw-chassis-deep)]">Space Around</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Align Items</label>
            <select
              value={s.alignItems || ''}
              onChange={(e) =>
                onUpdateStyle({
                  alignItems: (e.target.value || undefined) as StyleProperties['alignItems'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="stretch" className="bg-[var(--hw-chassis-deep)]">Stretch</option>
              <option value="flex-start" className="bg-[var(--hw-chassis-deep)]">Inicio</option>
              <option value="center" className="bg-[var(--hw-chassis-deep)]">Centro</option>
              <option value="flex-end" className="bg-[var(--hw-chassis-deep)]">Final</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Gap (px)</label>
            <input
              type="text"
              value={s.gap || ''}
              onChange={(e) => onUpdateStyle({ gap: e.target.value || undefined })}
              placeholder="16px"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Columnas Grid (1–6)</label>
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
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Flex Wrap</label>
            <select
              value={s.flexWrap || ''}
              onChange={(e) =>
                onUpdateStyle({
                  flexWrap: (e.target.value || undefined) as StyleProperties['flexWrap'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="nowrap" className="bg-[var(--hw-chassis-deep)]">No Wrap</option>
              <option value="wrap" className="bg-[var(--hw-chassis-deep)]">Wrap</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Proporción Flex</label>
            <select
              value={s.flex || ''}
              onChange={(e) =>
                onUpdateStyle({ flex: e.target.value || undefined })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="1 1 0%" className="bg-[var(--hw-chassis-deep)]">Igual (1 1 0%)</option>
              <option value="1.35 1 0%" className="bg-[var(--hw-chassis-deep)]">Principal (1.35)</option>
              <option value="2 1 0%" className="bg-[var(--hw-chassis-deep)]">Doble (2 1 0%)</option>
              <option value="none" className="bg-[var(--hw-chassis-deep)]">Fijo (none)</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className={LABEL_CLS}>Align Self (ítem)</label>
            <select
              value={s.alignSelf || ''}
              onChange={(e) =>
                onUpdateStyle({
                  alignSelf: (e.target.value || undefined) as StyleProperties['alignSelf'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="stretch" className="bg-[var(--hw-chassis-deep)]">Stretch</option>
              <option value="flex-start" className="bg-[var(--hw-chassis-deep)]">Inicio</option>
              <option value="center" className="bg-[var(--hw-chassis-deep)]">Centro</option>
              <option value="flex-end" className="bg-[var(--hw-chassis-deep)]">Final</option>
            </select>
          </div>
        </div>
      </details>

      {/* Box Model */}
      <details className="space-y-2.5 border-b border-[var(--hw-bezel)] pb-3">
        <summary className="hw-label-silk cursor-pointer text-[10px] font-bold text-[var(--hw-accent)]">
          Espaciado & Dimensiones
        </summary>
        <div className="grid grid-cols-3 gap-1.5">
          <div>
            <label className={LABEL_CLS}>Ancho</label>
            <input
              type="text"
              value={s.width || ''}
              onChange={(e) => onUpdateStyle({ width: e.target.value || undefined })}
              placeholder="100%"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Máx. Ancho</label>
            <input
              type="text"
              value={s.maxWidth || ''}
              onChange={(e) => onUpdateStyle({ maxWidth: e.target.value || undefined })}
              placeholder="1280px"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Alt. Mín.</label>
            <input
              type="text"
              value={s.minHeight || ''}
              onChange={(e) => onUpdateStyle({ minHeight: e.target.value || undefined })}
              placeholder="auto"
              className={INPUT_CLS}
            />
          </div>
        </div>
        <div>
          <span className={LABEL_CLS}>Padding (Arriba / Der / Abajo / Izq)</span>
          <div className="grid grid-cols-4 gap-1">
            {(['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] as const).map((k) => (
              <input
                key={k}
                type="text"
                value={s[k] || ''}
                onChange={(e) => onUpdateStyle({ [k]: e.target.value || undefined })}
                placeholder="0px"
                className={`${INPUT_CLS} text-center font-mono text-[10px]`}
              />
            ))}
          </div>
        </div>
        <div>
          <span className={LABEL_CLS}>Margin (Arriba / Der / Abajo / Izq)</span>
          <div className="grid grid-cols-4 gap-1">
            {(['marginTop', 'marginRight', 'marginBottom', 'marginLeft'] as const).map((k) => (
              <input
                key={k}
                type="text"
                value={s[k] || ''}
                onChange={(e) => onUpdateStyle({ [k]: e.target.value || undefined })}
                placeholder="0px"
                className={`${INPUT_CLS} text-center font-mono text-[10px]`}
              />
            ))}
          </div>
        </div>
      </details>

      {/* Borders, Shadow, Effects */}
      <details className="space-y-2.5">
        <summary className="hw-label-silk cursor-pointer text-[10px] font-bold text-[var(--hw-accent)]">
          Bordes, Sombras & Efectos
        </summary>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Grosor borde</label>
            <input
              type="text"
              value={s.borderWidth || ''}
              onChange={(e) => onUpdateStyle({ borderWidth: e.target.value || undefined })}
              placeholder="1px"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Estilo borde</label>
            <select
              value={s.borderStyle || ''}
              onChange={(e) =>
                onUpdateStyle({
                  borderStyle: (e.target.value || undefined) as StyleProperties['borderStyle'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="none" className="bg-[var(--hw-chassis-deep)]">None</option>
              <option value="solid" className="bg-[var(--hw-chassis-deep)]">Solid</option>
              <option value="dashed" className="bg-[var(--hw-chassis-deep)]">Dashed</option>
              <option value="dotted" className="bg-[var(--hw-chassis-deep)]">Dotted</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLS}>Color borde</label>
            <input
              type="text"
              value={s.borderColor || ''}
              onChange={(e) => onUpdateStyle({ borderColor: e.target.value || undefined })}
              placeholder="rgba(148,184,224,0.2)"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Border Radius</label>
            <input
              type="text"
              value={s.borderRadius || ''}
              onChange={(e) => onUpdateStyle({ borderRadius: e.target.value || undefined })}
              placeholder="16px"
              className={INPUT_CLS}
            />
          </div>
        </div>
        <div>
          <label className={LABEL_CLS}>Sombra (preset)</label>
          <select
            value={s.boxShadow || ''}
            onChange={(e) => onUpdateStyle({ boxShadow: e.target.value || undefined })}
            className={INPUT_CLS}
          >
            {SHADOW_PRESETS.map((sh) => (
              <option key={sh.label} value={sh.value} className="bg-[var(--hw-chassis-deep)]">
                {sh.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Blur (glass)</label>
            <input
              type="text"
              value={s.backdropBlur || ''}
              onChange={(e) => onUpdateStyle({ backdropBlur: e.target.value || undefined })}
              placeholder="12px"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>
              Opacidad ({Math.round((s.opacity ?? 1) * 100)}%)
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={s.opacity ?? 1}
              onChange={(e) => onUpdateStyle({ opacity: Number(e.target.value) })}
              className="hw-slider mt-2 w-full"
            />
          </div>
        </div>
      </details>
    </div>
  );
}
