'use client';

import React from 'react';
import { EyeOff, Play, RotateCcw } from 'lucide-react';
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

interface MotionAdvancedTabProps {
  node: BuilderNode;
  viewport: ViewportMode;
  onUpdateMotion: (motion: MotionSpec) => void;
  onUpdateVisibility: (visibility: VisibilitySpec) => void;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  onReplayEntrance: () => void;
  onPreviewExit: () => void;
}

const INPUT_CLS =
  'hw-well w-full rounded-lg border border-[var(--hw-bezel)] px-2.5 py-1.5 text-xs text-[var(--hw-ink)] outline-none focus:border-[var(--hw-accent)]';
const LABEL_CLS = 'hw-label-silk mb-1 block text-[10px] font-bold text-[var(--hw-ink-muted)]';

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

  const patch = (next: Partial<MotionSpec>) => onUpdateMotion({ ...m, ...next });

  return (
    <div className="space-y-4">
      {/* Entrance */}
      <div className="space-y-2 border-b border-[var(--hw-bezel)] pb-3">
        <div className="flex items-center justify-between">
          <label className="hw-label-silk text-[10px] font-bold text-[var(--hw-accent)]">
            Animación de Entrada
          </label>
          <button
            type="button"
            onClick={onReplayEntrance}
            className="hw-key inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold text-[var(--hw-accent)]"
          >
            <Play className="h-2.5 w-2.5 fill-current" /> Probar
          </button>
        </div>
        <select
          value={m.entrance}
          onChange={(e) => patch({ entrance: e.target.value as EntrancePreset })}
          className={INPUT_CLS}
        >
          {ENTRANCE_PRESETS.map((p) => (
            <option key={p.id} value={p.id} className="bg-[var(--hw-chassis-deep)]">
              {p.label} — {p.description}
            </option>
          ))}
        </select>
      </div>

      {/* Exit */}
      <div className="space-y-2 border-b border-[var(--hw-bezel)] pb-3">
        <div className="flex items-center justify-between">
          <label className="hw-label-silk text-[10px] font-bold text-rose-300">
            Animación de Salida
          </label>
          <button
            type="button"
            onClick={onPreviewExit}
            className="hw-key inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold text-rose-300"
          >
            <RotateCcw className="h-2.5 w-2.5" /> Previsualizar
          </button>
        </div>
        <select
          value={m.exit}
          onChange={(e) => patch({ exit: e.target.value as ExitPreset })}
          className={INPUT_CLS}
        >
          {EXIT_PRESETS.map((p) => (
            <option key={p.id} value={p.id} className="bg-[var(--hw-chassis-deep)]">
              {p.label} — {p.description}
            </option>
          ))}
        </select>
      </div>

      {/* Hover & Ambient Loop */}
      <div className="grid grid-cols-2 gap-2 border-b border-[var(--hw-bezel)] pb-3">
        <div>
          <label className={LABEL_CLS}>Efecto Hover</label>
          <select
            value={m.hover}
            onChange={(e) => patch({ hover: e.target.value as HoverPreset })}
            className={INPUT_CLS}
          >
            {HOVER_PRESETS.map((p) => (
              <option key={p.id} value={p.id} className="bg-[var(--hw-chassis-deep)]">
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL_CLS}>Loop Ambiental</label>
          <select
            value={m.loop}
            onChange={(e) => patch({ loop: e.target.value as LoopPreset })}
            className={INPUT_CLS}
          >
            {LOOP_PRESETS.map((p) => (
              <option key={p.id} value={p.id} className="bg-[var(--hw-chassis-deep)]">
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Timing */}
      <div className="space-y-2.5 border-b border-[var(--hw-bezel)] pb-3">
        <div>
          <label className={LABEL_CLS}>Duración ({m.durationMs} ms)</label>
          <input
            type="range"
            min={150}
            max={2000}
            step={50}
            value={m.durationMs}
            onChange={(e) => patch({ durationMs: Number(e.target.value) })}
            className="hw-slider w-full"
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Retraso / Delay ({m.delayMs} ms)</label>
          <input
            type="range"
            min={0}
            max={1500}
            step={50}
            value={m.delayMs}
            onChange={(e) => patch({ delayMs: Number(e.target.value) })}
            className="hw-slider w-full"
          />
        </div>
        <div>
          <label className={LABEL_CLS}>Curva Easing</label>
          <select
            value={m.easing}
            onChange={(e) => patch({ easing: e.target.value as MotionEasing })}
            className={INPUT_CLS}
          >
            {MOTION_EASINGS.map((e) => (
              <option key={e.id} value={e.id} className="bg-[var(--hw-chassis-deep)]">
                {e.label}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 text-xs text-[var(--hw-ink)] cursor-pointer">
          <input
            type="checkbox"
            checked={m.triggerOnce}
            onChange={(e) => patch({ triggerOnce: e.target.checked })}
            className="accent-cyan-400"
          />
          <span>Reproducir solo una vez al hacer scroll</span>
        </label>
      </div>

      {/* Responsive visibility */}
      <div className="space-y-2 border-b border-[var(--hw-bezel)] pb-3">
        <span className="hw-label-silk inline-flex items-center gap-1.5 text-[10px] font-bold text-[var(--hw-ink-muted)]">
          <EyeOff className="h-3 w-3" /> Visibilidad responsive
        </span>
        <div className="flex flex-wrap gap-3 text-xs text-[var(--hw-ink)]">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(v.hideDesktop)}
              onChange={(e) => onUpdateVisibility({ hideDesktop: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Ocultar Desktop</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(v.hideTablet)}
              onChange={(e) => onUpdateVisibility({ hideTablet: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Ocultar Tablet</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(v.hideMobile)}
              onChange={(e) => onUpdateVisibility({ hideMobile: e.target.checked })}
              className="accent-cyan-400"
            />
            <span>Ocultar Móvil</span>
          </label>
        </div>
      </div>

      {/* Advanced */}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className={LABEL_CLS}>Z-Index</label>
            <input
              type="number"
              value={desk.zIndex ?? ''}
              onChange={(e) =>
                onUpdateStyle({
                  zIndex: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              placeholder="auto"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Overflow</label>
            <select
              value={desk.overflow || ''}
              onChange={(e) =>
                onUpdateStyle({
                  overflow: (e.target.value || undefined) as StyleProperties['overflow'],
                })
              }
              className={INPUT_CLS}
            >
              <option value="" className="bg-[var(--hw-chassis-deep)]">Auto</option>
              <option value="visible" className="bg-[var(--hw-chassis-deep)]">Visible</option>
              <option value="hidden" className="bg-[var(--hw-chassis-deep)]">Hidden</option>
              <option value="clip" className="bg-[var(--hw-chassis-deep)]">Clip</option>
              <option value="auto" className="bg-[var(--hw-chassis-deep)]">Scroll Auto</option>
            </select>
          </div>
        </div>
        <div>
          <label className={LABEL_CLS}>Clases CSS adicionales (seguras)</label>
          <input
            type="text"
            value={desk.customClassName || ''}
            onChange={(e) =>
              onUpdateStyle({ customClassName: e.target.value || undefined })
            }
            placeholder="ej: tracking-tight shadow-lg"
            className={`${INPUT_CLS} font-mono`}
          />
        </div>
      </div>
    </div>
  );
}
