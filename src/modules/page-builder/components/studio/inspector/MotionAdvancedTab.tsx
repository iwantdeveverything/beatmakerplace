'use client';

import React from 'react';
import { Eye, EyeOff, Play, RotateCcw } from 'lucide-react';
import {
  BuilderNode,
  DEFAULT_MOTION_SPEC,
  EntrancePreset,
  ExitPreset,
  HoverPreset,
  LoopPreset,
  MotionEasing,
  MotionSpec,
  StyleProperties,
  ViewportMode,
  VisibilitySpec,
} from '../../../domain/builder-node.entity';
import { resolveCascadedStyle } from '../../renderer/style-resolver';
import {
  ENTRANCE_PRESETS,
  EXIT_PRESETS,
  HOVER_PRESETS,
  LOOP_PRESETS,
  MOTION_EASINGS,
} from '../../../domain/motion-presets';
import {
  STUDIO_INPUT_CLS,
  STUDIO_LABEL_CLS,
  STUDIO_OPTION_BG,
  STUDIO_SELECT_CLS,
  StudioRangeSlider,
  StudioSection,
  StudioSwitch,
} from '../StudioUiPrimitives';

interface MotionAdvancedTabProps {
  node: BuilderNode;
  viewport: ViewportMode;
  onUpdateMotion: (motion: MotionSpec) => void;
  onUpdateVisibility: (visibility: VisibilitySpec) => void;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  onReplayEntrance: () => void;
  onPreviewExit: () => void;
}

export function MotionAdvancedTab({
  node,
  viewport,
  onUpdateMotion,
  onUpdateVisibility,
  onUpdateStyle,
  onReplayEntrance,
  onPreviewExit,
}: MotionAdvancedTabProps) {
  const m: MotionSpec = node.motion ?? DEFAULT_MOTION_SPEC;
  const v: VisibilitySpec = node.visibility ?? {};
  const desk = resolveCascadedStyle(node.styles, viewport);

  const visibleDesktop = !v.hideDesktop;
  const visibleTablet = !v.hideTablet;
  const visibleMobile = !v.hideMobile;

  const patch = (next: Partial<MotionSpec>) => onUpdateMotion({ ...m, ...next });

  return (
    <div className="space-y-3.5">
      {/* Responsive Visibility (Single source of truth) */}
      <StudioSection title="Visibilidad por dispositivo" defaultOpen>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            {
              key: 'hideDesktop' as const,
              label: 'Desktop',
              visible: visibleDesktop,
            },
            {
              key: 'hideTablet' as const,
              label: 'Tablet',
              visible: visibleTablet,
            },
            {
              key: 'hideMobile' as const,
              label: 'Móvil',
              visible: visibleMobile,
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={item.visible}
              onClick={() =>
                onUpdateVisibility({ ...v, [item.key]: item.visible })
              }
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[11px] font-medium transition-colors ${
                item.visible
                  ? 'border-teal-500/30 bg-teal-500/10 text-teal-200'
                  : 'border-[rgba(148,184,224,0.12)] bg-[#090d14] text-[#7c90ad] line-through'
              }`}
            >
              {item.visible ? (
                <Eye className="h-3 w-3 text-teal-400" />
              ) : (
                <EyeOff className="h-3 w-3 text-rose-400" />
              )}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() =>
              onUpdateVisibility({
                hideDesktop: false,
                hideTablet: true,
                hideMobile: true,
              })
            }
            className="cursor-pointer rounded-md border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-2 py-0.5 text-[10px] font-medium text-[#8ea1bd] transition-colors hover:text-[#eef4ff]"
          >
            Solo Desktop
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
            className="cursor-pointer rounded-md border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-2 py-0.5 text-[10px] font-medium text-[#8ea1bd] transition-colors hover:text-[#eef4ff]"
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
            className="cursor-pointer rounded-md border border-[rgba(148,184,224,0.14)] bg-[#090d14] px-2 py-0.5 text-[10px] font-medium text-[#67e8f9] transition-colors hover:bg-[#131b29]"
          >
            Mostrar en todos
          </button>
        </div>
      </StudioSection>

      {/* Entrance & Exit Animations */}
      <StudioSection title="Animaciones" defaultOpen>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-medium text-[#94a3b8]">
              Entrada
            </label>
            <button
              type="button"
              onClick={onReplayEntrance}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#22d3ee]/30 bg-[#22d3ee]/10 px-2 py-0.5 text-[10px] font-medium text-[#67e8f9] transition-colors hover:bg-[#22d3ee]/20"
            >
              <Play className="h-2.5 w-2.5 fill-current" /> Probar
            </button>
          </div>
          <select
            value={m.entrance}
            onChange={(e) =>
              patch({ entrance: e.target.value as EntrancePreset })
            }
            className={STUDIO_SELECT_CLS}
          >
            {ENTRANCE_PRESETS.map((p) => (
              <option key={p.id} value={p.id} className={STUDIO_OPTION_BG}>
                {p.label} — {p.description}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-medium text-[#94a3b8]">
              Salida
            </label>
            <button
              type="button"
              onClick={onPreviewExit}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
            >
              <RotateCcw className="h-2.5 w-2.5" /> Probar
            </button>
          </div>
          <select
            value={m.exit}
            onChange={(e) => patch({ exit: e.target.value as ExitPreset })}
            className={STUDIO_SELECT_CLS}
          >
            {EXIT_PRESETS.map((p) => (
              <option key={p.id} value={p.id} className={STUDIO_OPTION_BG}>
                {p.label} — {p.description}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={STUDIO_LABEL_CLS}>Hover</label>
            <select
              value={m.hover}
              onChange={(e) => patch({ hover: e.target.value as HoverPreset })}
              className={STUDIO_SELECT_CLS}
            >
              {HOVER_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className={STUDIO_OPTION_BG}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={STUDIO_LABEL_CLS}>Loop ambiental</label>
            <select
              value={m.loop}
              onChange={(e) => patch({ loop: e.target.value as LoopPreset })}
              className={STUDIO_SELECT_CLS}
            >
              {LOOP_PRESETS.map((p) => (
                <option key={p.id} value={p.id} className={STUDIO_OPTION_BG}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </StudioSection>

      {/* Timing */}
      <StudioSection title="Tiempos y curva" defaultOpen>
        <StudioRangeSlider
          label="Duración"
          value={m.durationMs}
          displayValue={`${m.durationMs} ms`}
          min={150}
          max={2000}
          step={50}
          onChange={(val) => patch({ durationMs: val })}
        />
        <StudioRangeSlider
          label="Retraso (delay)"
          value={m.delayMs}
          displayValue={`${m.delayMs} ms`}
          min={0}
          max={1500}
          step={50}
          onChange={(val) => patch({ delayMs: val })}
        />
        <div>
          <label className={STUDIO_LABEL_CLS}>Curva Easing</label>
          <select
            value={m.easing}
            onChange={(e) => patch({ easing: e.target.value as MotionEasing })}
            className={STUDIO_SELECT_CLS}
          >
            {MOTION_EASINGS.map((e) => (
              <option key={e.id} value={e.id} className={STUDIO_OPTION_BG}>
                {e.label}
              </option>
            ))}
          </select>
        </div>
        <StudioSwitch
          checked={m.triggerOnce}
          onChange={(checked) => patch({ triggerOnce: checked })}
          label="Reproducir solo una vez al hacer scroll"
        />
      </StudioSection>

      {/* Advanced */}
      <StudioSection title="Avanzado" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={STUDIO_LABEL_CLS}>Z-Index</label>
            <input
              type="number"
              value={desk.zIndex ?? ''}
              onChange={(e) =>
                onUpdateStyle({
                  zIndex: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              placeholder="auto"
              className={`${STUDIO_INPUT_CLS} font-mono tabular-nums`}
            />
          </div>
          <div>
            <label className={STUDIO_LABEL_CLS}>Overflow</label>
            <select
              value={desk.overflow || ''}
              onChange={(e) =>
                onUpdateStyle({
                  overflow: (e.target.value ||
                    undefined) as StyleProperties['overflow'],
                })
              }
              className={STUDIO_SELECT_CLS}
            >
              <option value="" className={STUDIO_OPTION_BG}>
                Auto
              </option>
              <option value="visible" className={STUDIO_OPTION_BG}>
                Visible
              </option>
              <option value="hidden" className={STUDIO_OPTION_BG}>
                Hidden
              </option>
              <option value="clip" className={STUDIO_OPTION_BG}>
                Clip
              </option>
              <option value="auto" className={STUDIO_OPTION_BG}>
                Scroll Auto
              </option>
            </select>
          </div>
        </div>
        <div>
          <label className={STUDIO_LABEL_CLS}>
            Clases CSS adicionales (seguras)
          </label>
          <input
            type="text"
            value={desk.customClassName || ''}
            onChange={(e) =>
              onUpdateStyle({ customClassName: e.target.value || undefined })
            }
            placeholder="ej: tracking-tight shadow-lg"
            className={`${STUDIO_INPUT_CLS} font-mono`}
          />
        </div>
      </StudioSection>
    </div>
  );
}
