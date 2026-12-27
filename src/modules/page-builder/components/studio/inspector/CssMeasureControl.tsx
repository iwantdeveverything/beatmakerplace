'use client';

import React, { useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  CSS_LENGTH_UNITS,
  CssLengthUnit,
  formatCssMeasure,
  parseCssMeasure,
  stepCssMeasure,
  switchCssMeasureUnit,
} from '../../../domain/css-units';

interface CssMeasureControlProps {
  label?: string;
  value: string | undefined;
  onChange: (next: string | undefined) => void;
  defaultUnit?: CssLengthUnit;
  allowedUnits?: readonly CssLengthUnit[];
  allowNegative?: boolean;
  allowAuto?: boolean;
  placeholder?: string;
  variant?: 'field' | 'cell';
  className?: string;
  onFocusLayer?: () => void;
  onBlurLayer?: () => void;
}

export function CssMeasureControl({
  label,
  value,
  onChange,
  defaultUnit = 'px',
  allowedUnits = CSS_LENGTH_UNITS,
  allowNegative = false,
  allowAuto = true,
  placeholder = '–',
  variant = 'field',
  className = '',
  onFocusLayer,
  onBlurLayer,
}: CssMeasureControlProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [scrubbing, setScrubbing] = useState(false);

  const units = allowAuto
    ? allowedUnits
    : allowedUnits.filter((u) => u !== 'auto');

  const safeDefaultUnit: CssLengthUnit =
    defaultUnit === 'auto' ? 'px' : defaultUnit;
  const parsed = parseCssMeasure(value, safeDefaultUnit);
  const activeUnit: CssLengthUnit =
    parsed.isAuto && allowAuto
      ? 'auto'
      : units.includes(parsed.unit)
        ? parsed.unit
        : safeDefaultUnit;

  const displayNumeric = parsed.isAuto
    ? 'auto'
    : parsed.value !== null
      ? String(parsed.value)
      : '';

  const commitRawText = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      onChange(undefined);
      return;
    }
    if (trimmed.toLowerCase() === 'auto') {
      if (allowAuto) onChange('auto');
      return;
    }
    const nextParsed = parseCssMeasure(trimmed, activeUnit === 'auto' ? safeDefaultUnit : activeUnit);
    if (nextParsed.value !== null) {
      const clamped = !allowNegative && nextParsed.value < 0 ? 0 : nextParsed.value;
      const unitToUse =
        nextParsed.unit === 'auto' ? safeDefaultUnit : nextParsed.unit;
      onChange(formatCssMeasure(clamped, unitToUse));
      return;
    }
    onChange(trimmed);
  };

  const applyStep = (
    deltaSteps: number,
    precision: 'fine' | 'normal' | 'coarse' = 'normal'
  ) => {
    const next = stepCssMeasure(value, deltaSteps, {
      defaultUnit: activeUnit === 'auto' ? safeDefaultUnit : activeUnit,
      allowNegative,
      precision,
    });
    onChange(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const dir = e.key === 'ArrowUp' ? 1 : -1;
      const precision = e.shiftKey ? 'coarse' : e.altKey ? 'fine' : 'normal';
      setDraft(null);
      applyStep(dir, precision);
    } else if (e.key === 'Enter') {
      if (draft !== null) {
        commitRawText(draft);
        setDraft(null);
      }
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      setDraft(null);
      inputRef.current?.blur();
    }
  };

  const handleScrubStart = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const startValue = value;
    let moved = false;
    let lastSteps = 0;

    const prevCursor = document.body.style.cursor;
    const prevSelect = document.body.style.userSelect;
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';
    onFocusLayer?.();

    const handleMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!moved && dist < 4) return;
      if (!moved) {
        moved = true;
        setScrubbing(true);
      }
      const dy = startY - ev.clientY; // drag UP increases value
      const stepPx = ev.altKey ? 6 : 3;
      const steps = Math.trunc(dy / stepPx);
      if (steps === lastSteps) return;
      lastSteps = steps;
      const precision = ev.shiftKey ? 'coarse' : ev.altKey ? 'fine' : 'normal';
      const next = stepCssMeasure(startValue, steps, {
        defaultUnit: activeUnit === 'auto' ? safeDefaultUnit : activeUnit,
        allowNegative,
        precision,
      });
      onChange(next);
    };

    const handleEnd = () => {
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevSelect;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      setScrubbing(false);
      onBlurLayer?.();
      if (!moved) {
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
  };

  const handleCycleUnit = (e: React.MouseEvent) => {
    e.stopPropagation();
    const idx = units.indexOf(activeUnit);
    const nextUnit = units[(idx + 1) % units.length];
    onChange(switchCssMeasureUnit(value, nextUnit, allowNegative));
  };

  if (variant === 'cell') {
    return (
      <div
        onMouseEnter={onFocusLayer}
        onMouseLeave={onBlurLayer}
        className={`group/cell inline-flex items-center gap-0.5 rounded-md border px-1 py-0.5 transition ${
          scrubbing
            ? 'border-[var(--hw-accent)] bg-cyan-500/20 shadow-[0_0_10px_rgba(34,211,238,0.4)]'
            : 'border-transparent hover:border-[var(--hw-accent)]/60 hover:bg-[#080d16]/85 focus-within:border-[var(--hw-accent)] focus-within:bg-[#080d16]/95'
        } ${className}`.trim()}
      >
        <button
          type="button"
          tabIndex={-1}
          onClick={() => applyStep(-1)}
          title="Restar"
          aria-label={`Restar ${label || 'medida'}`}
          className="hidden h-3.5 w-3 items-center justify-center rounded text-[9px] text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)] group-hover/cell:flex group-focus-within/cell:flex"
        >
          −
        </button>

        <div
          onPointerDown={handleScrubStart}
          title="Arrastra arriba/abajo para ajustar · Clic para escribir · Flechas (Shift ×10)"
          className="flex cursor-ns-resize touch-none items-center"
        >
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            aria-label={label || 'Medida CSS'}
            value={draft !== null ? draft : displayNumeric}
            onPointerDown={(e) => {
              // If already focused, let user place caret normally; otherwise allow drag scrub or click-to-focus.
              if (document.activeElement === e.currentTarget) {
                e.stopPropagation();
              }
            }}
            onFocus={() => {
              setDraft(displayNumeric);
              onFocusLayer?.();
            }}
            onChange={(e) => {
              setDraft(e.target.value);
            }}
            onBlur={() => {
              if (draft !== null) {
                commitRawText(draft);
                setDraft(null);
              }
              onBlurLayer?.();
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-8 cursor-ns-resize bg-transparent text-center font-mono text-[10px] font-bold text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/60 outline-none focus:cursor-text"
          />
        </div>

        {!parsed.isAuto && (parsed.value !== null || draft !== null) && (
          <button
            type="button"
            tabIndex={-1}
            onClick={handleCycleUnit}
            title={`Cambiar unidad (${activeUnit})`}
            className="rounded px-0.5 font-mono text-[8px] font-bold text-[var(--hw-ink-muted)] hover:bg-white/10 hover:text-[var(--hw-accent)]"
          >
            {activeUnit}
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          onClick={() => applyStep(1)}
          title="Sumar"
          aria-label={`Sumar ${label || 'medida'}`}
          className="hidden h-3.5 w-3 items-center justify-center rounded text-[9px] text-[var(--hw-ink-muted)] hover:text-[var(--hw-accent)] group-hover/cell:flex group-focus-within/cell:flex"
        >
          +
        </button>
      </div>
    );
  }

  return (
    <div className={className}>
      {label && (
        <div
          onPointerDown={handleScrubStart}
          title="Arrastra arriba/abajo para ajustar (Shift ×10, Alt fino)"
          className={`hw-label-silk mb-1 flex cursor-ns-resize touch-none select-none items-center justify-between text-[9px] font-bold ${
            scrubbing ? 'text-[var(--hw-accent)]' : 'text-[var(--hw-ink-muted)]'
          }`}
        >
          <span>{label}</span>
          {scrubbing && (
            <span className="font-mono text-[8px] text-[var(--hw-accent)]">
              ↕
            </span>
          )}
        </div>
      )}

      <div
        className={`hw-well flex items-center overflow-hidden rounded-lg border transition ${
          scrubbing
            ? 'border-[var(--hw-accent)] shadow-[0_0_12px_-4px_rgba(34,211,238,0.5)]'
            : 'border-[var(--hw-bezel)] focus-within:border-[var(--hw-accent)]'
        }`}
      >
        <button
          type="button"
          onClick={(e) => applyStep(-1, e.shiftKey ? 'coarse' : 'normal')}
          title="Restar (Shift ×10)"
          aria-label={`Restar ${label || 'medida'}`}
          className="flex h-7 w-5 shrink-0 items-center justify-center text-[var(--hw-ink-muted)] hover:bg-white/5 hover:text-[var(--hw-accent)]"
        >
          <Minus className="h-2.5 w-2.5" />
        </button>

        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          aria-label={label || 'Valor CSS'}
          value={draft !== null ? draft : displayNumeric}
          onFocus={() => {
            setDraft(displayNumeric);
            onFocusLayer?.();
          }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (draft !== null) {
              commitRawText(draft);
              setDraft(null);
            }
            onBlurLayer?.();
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-1 py-1 text-center font-mono text-[11px] font-bold text-[var(--hw-ink)] placeholder-[var(--hw-ink-muted)]/55 outline-none"
        />

        <button
          type="button"
          onClick={(e) => applyStep(1, e.shiftKey ? 'coarse' : 'normal')}
          title="Sumar (Shift ×10)"
          aria-label={`Sumar ${label || 'medida'}`}
          className="flex h-7 w-5 shrink-0 items-center justify-center text-[var(--hw-ink-muted)] hover:bg-white/5 hover:text-[var(--hw-accent)]"
        >
          <Plus className="h-2.5 w-2.5" />
        </button>

        <select
          aria-label={`Unidad de ${label || 'medida'}`}
          value={activeUnit}
          onChange={(e) =>
            onChange(
              switchCssMeasureUnit(
                value,
                e.target.value as CssLengthUnit,
                allowNegative
              )
            )
          }
          className="h-7 shrink-0 border-l border-[var(--hw-bezel)] bg-[#0b1019] px-1 font-mono text-[9px] font-bold text-[var(--hw-accent)] outline-none"
        >
          {units.map((u) => (
            <option key={u} value={u} className="bg-[var(--hw-chassis-deep)]">
              {u}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
