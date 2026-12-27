'use client';

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Link2, Unlink2 } from 'lucide-react';
import type { StyleProperties } from '../../../domain/builder-node.entity';
import {
  CSS_LENGTH_UNITS,
  CssLengthUnit,
  switchCssMeasureUnit,
} from '../../../domain/css-units';
import { CssMeasureControl } from './CssMeasureControl';

export type ActiveBoxLayer = 'margin' | 'padding' | 'content' | null;

interface BoxModelInspectorProps {
  nodeId: string;
  styles: StyleProperties;
  onUpdateStyle: (patch: Partial<StyleProperties>) => void;
  showBoxOverlay?: boolean;
  onToggleBoxOverlay?: () => void;
  onHoverBoxLayer?: (layer: ActiveBoxLayer) => void;
}

export function BoxModelInspector({
  nodeId,
  styles,
  onUpdateStyle,
  showBoxOverlay = false,
  onToggleBoxOverlay,
  onHoverBoxLayer,
}: BoxModelInspectorProps) {
  const [linkMargin, setLinkMargin] = useState(false);
  const [linkPadding, setLinkPadding] = useState(false);
  const [preferredUnit, setPreferredUnit] = useState<CssLengthUnit>('px');
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = document.querySelector<HTMLElement>(
      `[data-pb-node-id="${nodeId}"]`
    );
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      setDims({ w: Math.round(rect.width), h: Math.round(rect.height) });
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [nodeId, styles]);

  const updateMargin = (
    key: 'marginTop' | 'marginRight' | 'marginBottom' | 'marginLeft',
    val: string | undefined
  ) => {
    if (linkMargin) {
      onUpdateStyle({
        marginTop: val,
        marginRight: val,
        marginBottom: val,
        marginLeft: val,
      });
    } else {
      onUpdateStyle({ [key]: val });
    }
  };

  const updatePadding = (
    key: 'paddingTop' | 'paddingRight' | 'paddingBottom' | 'paddingLeft',
    val: string | undefined
  ) => {
    if (linkPadding) {
      onUpdateStyle({
        paddingTop: val,
        paddingRight: val,
        paddingBottom: val,
        paddingLeft: val,
      });
    } else {
      onUpdateStyle({ [key]: val });
    }
  };

  const applySharedUnit = (unit: CssLengthUnit) => {
    setPreferredUnit(unit);
    const patch: Partial<StyleProperties> = {};
    const marginKeys = [
      'marginTop',
      'marginRight',
      'marginBottom',
      'marginLeft',
    ] as const;
    const paddingKeys = [
      'paddingTop',
      'paddingRight',
      'paddingBottom',
      'paddingLeft',
    ] as const;

    for (const k of marginKeys) {
      if (styles[k]) {
        patch[k] = switchCssMeasureUnit(styles[k], unit, true);
      }
    }
    if (unit !== 'auto') {
      for (const k of paddingKeys) {
        if (styles[k]) {
          patch[k] = switchCssMeasureUnit(styles[k], unit, false);
        }
      }
    }
    if (Object.keys(patch).length > 0) {
      onUpdateStyle(patch);
    }
  };

  const hover = (layer: ActiveBoxLayer) => onHoverBoxLayer?.(layer);

  return (
    <div className="space-y-2">
      {/* Header controls */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
          <span className="hw-label-silk text-[9px] text-[var(--hw-ink-muted)]">
            Unidad
          </span>
          <select
            aria-label="Unidad rápida para Box Model"
            value={preferredUnit}
            onChange={(e) => applySharedUnit(e.target.value as CssLengthUnit)}
            className="hw-well rounded border border-[var(--hw-bezel)] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[var(--hw-accent)] outline-none"
          >
            {CSS_LENGTH_UNITS.map((u) => (
              <option key={u} value={u} className="bg-[var(--hw-chassis-deep)]">
                {u}
              </option>
            ))}
          </select>
        </div>

        {onToggleBoxOverlay && (
          <button
            type="button"
            onClick={onToggleBoxOverlay}
            aria-pressed={showBoxOverlay}
            title="Mostrar/ocultar visor de margins y paddings en el lienzo"
            className={`hw-key inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[9px] font-bold ${
              showBoxOverlay
                ? 'is-down border-[rgba(34,211,238,0.65)] text-[var(--hw-accent)]'
                : 'text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)]'
            }`}
          >
            {showBoxOverlay ? (
              <Eye className="h-2.5 w-2.5" />
            ) : (
              <EyeOff className="h-2.5 w-2.5" />
            )}
            <span>Visor</span>
          </button>
        )}
      </div>

      {/* Concentric DevTools Box Model Diagram */}
      <div
        onMouseEnter={() => hover('margin')}
        onMouseLeave={() => hover(null)}
        className="relative rounded-xl border border-amber-400/50 bg-amber-500/10 p-1.5 transition"
      >
        <div className="mb-0.5 flex items-center justify-between px-1">
          <span className="font-mono text-[8px] font-bold uppercase tracking-wider text-amber-300">
            Margin
          </span>
          <button
            type="button"
            onClick={() => setLinkMargin((v) => !v)}
            title={
              linkMargin
                ? 'Desvincular los 4 lados de margin'
                : 'Vincular los 4 lados de margin'
            }
            className={`rounded p-0.5 transition ${
              linkMargin
                ? 'bg-amber-400/25 text-amber-200'
                : 'text-amber-300/60 hover:text-amber-200'
            }`}
          >
            {linkMargin ? (
              <Link2 className="h-2.5 w-2.5" />
            ) : (
              <Unlink2 className="h-2.5 w-2.5" />
            )}
          </button>
        </div>

        {/* Margin Top */}
        <div className="flex justify-center pb-0.5">
          <CssMeasureControl
            variant="cell"
            label="Margin arriba"
            value={styles.marginTop}
            defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
            allowNegative
            allowAuto
            onChange={(val) => updateMargin('marginTop', val)}
            onFocusLayer={() => hover('margin')}
            onBlurLayer={() => hover(null)}
          />
        </div>

        <div className="flex items-center gap-0.5">
          {/* Margin Left */}
          <div className="flex shrink-0 items-center justify-center">
            <CssMeasureControl
              variant="cell"
              label="Margin izquierda"
              value={styles.marginLeft}
              defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
              allowNegative
              allowAuto
              onChange={(val) => updateMargin('marginLeft', val)}
              onFocusLayer={() => hover('margin')}
              onBlurLayer={() => hover(null)}
            />
          </div>

          {/* Border Ring */}
          <div className="min-w-0 flex-1 rounded-lg border border-dashed border-slate-400/45 bg-slate-900/55 p-1.5">
            <div className="mb-0.5 flex items-center justify-between px-1">
              <span className="font-mono text-[7.5px] font-bold uppercase tracking-wider text-slate-300/80">
                Border
              </span>
              <CssMeasureControl
                variant="cell"
                label="Grosor de borde"
                value={styles.borderWidth}
                defaultUnit="px"
                allowNegative={false}
                allowAuto={false}
                placeholder="0"
                onChange={(val) => onUpdateStyle({ borderWidth: val })}
              />
            </div>

            {/* Padding Ring */}
            <div
              onMouseEnter={(e) => {
                e.stopPropagation();
                hover('padding');
              }}
              onMouseLeave={(e) => {
                e.stopPropagation();
                hover('margin');
              }}
              className="rounded-lg border border-emerald-400/55 bg-emerald-500/12 p-1.5 transition"
            >
              <div className="mb-0.5 flex items-center justify-between px-1">
                <span className="font-mono text-[8px] font-bold uppercase tracking-wider text-emerald-300">
                  Padding
                </span>
                <button
                  type="button"
                  onClick={() => setLinkPadding((v) => !v)}
                  title={
                    linkPadding
                      ? 'Desvincular los 4 lados de padding'
                      : 'Vincular los 4 lados de padding'
                  }
                  className={`rounded p-0.5 transition ${
                    linkPadding
                      ? 'bg-emerald-400/25 text-emerald-200'
                      : 'text-emerald-300/60 hover:text-emerald-200'
                  }`}
                >
                  {linkPadding ? (
                    <Link2 className="h-2.5 w-2.5" />
                  ) : (
                    <Unlink2 className="h-2.5 w-2.5" />
                  )}
                </button>
              </div>

              {/* Padding Top */}
              <div className="flex justify-center pb-0.5">
                <CssMeasureControl
                  variant="cell"
                  label="Padding arriba"
                  value={styles.paddingTop}
                  defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
                  allowNegative={false}
                  allowAuto={false}
                  onChange={(val) => updatePadding('paddingTop', val)}
                  onFocusLayer={() => hover('padding')}
                  onBlurLayer={() => hover(null)}
                />
              </div>

              <div className="flex items-center gap-0.5">
                {/* Padding Left */}
                <CssMeasureControl
                  variant="cell"
                  label="Padding izquierda"
                  value={styles.paddingLeft}
                  defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
                  allowNegative={false}
                  allowAuto={false}
                  onChange={(val) => updatePadding('paddingLeft', val)}
                  onFocusLayer={() => hover('padding')}
                  onBlurLayer={() => hover(null)}
                />

                {/* Content Core */}
                <div
                  onMouseEnter={(e) => {
                    e.stopPropagation();
                    hover('content');
                  }}
                  onMouseLeave={(e) => {
                    e.stopPropagation();
                    hover('padding');
                  }}
                  className="flex min-h-[34px] min-w-[44px] flex-1 flex-col items-center justify-center rounded-md border border-cyan-400/55 bg-cyan-500/14 px-1 py-1 text-center"
                >
                  <span className="font-mono text-[9px] font-black text-[var(--hw-accent)] leading-tight whitespace-nowrap">
                    {dims ? `${dims.w} × ${dims.h}` : 'auto'}
                  </span>
                  <span className="font-mono text-[7px] uppercase tracking-wider text-[var(--hw-ink-muted)]">
                    px
                  </span>
                </div>

                {/* Padding Right */}
                <CssMeasureControl
                  variant="cell"
                  label="Padding derecha"
                  value={styles.paddingRight}
                  defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
                  allowNegative={false}
                  allowAuto={false}
                  onChange={(val) => updatePadding('paddingRight', val)}
                  onFocusLayer={() => hover('padding')}
                  onBlurLayer={() => hover(null)}
                />
              </div>

              {/* Padding Bottom */}
              <div className="flex justify-center pt-0.5">
                <CssMeasureControl
                  variant="cell"
                  label="Padding abajo"
                  value={styles.paddingBottom}
                  defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
                  allowNegative={false}
                  allowAuto={false}
                  onChange={(val) => updatePadding('paddingBottom', val)}
                  onFocusLayer={() => hover('padding')}
                  onBlurLayer={() => hover(null)}
                />
              </div>
            </div>
          </div>

          {/* Margin Right */}
          <div className="flex shrink-0 items-center justify-center">
            <CssMeasureControl
              variant="cell"
              label="Margin derecha"
              value={styles.marginRight}
              defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
              allowNegative
              allowAuto
              onChange={(val) => updateMargin('marginRight', val)}
              onFocusLayer={() => hover('margin')}
              onBlurLayer={() => hover(null)}
            />
          </div>
        </div>

        {/* Margin Bottom */}
        <div className="flex justify-center pt-0.5">
          <CssMeasureControl
            variant="cell"
            label="Margin abajo"
            value={styles.marginBottom}
            defaultUnit={preferredUnit === 'auto' ? 'px' : preferredUnit}
            allowNegative
            allowAuto
            onChange={(val) => updateMargin('marginBottom', val)}
            onFocusLayer={() => hover('margin')}
            onBlurLayer={() => hover(null)}
          />
        </div>
      </div>

      <p className="text-center font-mono text-[9px] text-[var(--hw-ink-muted)]">
        Arrastra ↑↓ · Flechas (Shift ×10) · Escribe manual
      </p>
    </div>
  );
}
