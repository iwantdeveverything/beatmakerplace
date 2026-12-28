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
import { STUDIO_OPTION_BG } from '../StudioUiPrimitives';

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

const LIVE_COMPLETE_MEASURE_RE = /^-?\d+(?:\.\d+)?\s*(px|rem|em|%|vw|vh)?$/i;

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
  const preFocusValueRef = useRef<string | undefined>(value);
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
    const nextParsed = parseCssMeasure(
      trimmed,
      activeUnit === 'auto' ? safeDefaultUnit : activeUnit
    );
    if (nextParsed.value !== null) {
      const clamped =
        !allowNegative && nextParsed.value < 0 ? 0 : nextParsed.value;
      const unitToUse =
        nextParsed.unit === 'auto' ? safeDefaultUnit : nextParsed.unit;
      onChange(formatCssMeasure(clamped, unitToUse));
      return;
    }
    onChange(trimmed);
  };

  const handleLiveChange = (rawText: string) => {
    setDraft(rawText);
    const trimmed = rawText.trim();
    if (!trimmed) {
      onChange(undefined);
      return;
    }
    if (trimmed.toLowerCase() === 'auto') {
      if (allowAuto) onChange('auto');
      return;
    }
    if (LIVE_COMPLETE_MEASURE_RE.test(trimmed)) {
      const nextParsed = parseCssMeasure(
        trimmed,
        activeUnit === 'auto' ? safeDefaultUnit : activeUnit
      );
      if (nextParsed.value !== null) {
        const clamped =
          !allowNegative && nextParsed.value < 0 ? 0 : nextParsed.value;
        const unitToUse =
          nextParsed.unit === 'auto' ? safeDefaultUnit : nextParsed.unit;
        const formatted = formatCssMeasure(clamped, unitToUse);
        if (formatted !== value) {
          onChange(formatted);
        }
      }
    }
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
      onChange(preFocusValueRef.current);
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
      const dy = startY - ev.clientY;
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
        className={`group/cell inline-flex items-center gap-0.5 rounded-md border px-1 py-0.5 transition-colors ${
          scrubbing
            ? 'border-[#22d3ee] bg-[#22d3ee]/15'
            : 'border-transparent hover:border-[rgba(148,184,224,0.3)] hover:bg-[#090d14]/85 focus-within:border-[#22d3ee] focus-within:bg-[#090d14]'
        } ${className}`.trim()}
      >
        <button
          type="button"
          tabIndex={-1}
          onClick={() => applyStep(-1)}
          title="Restar"
          aria-label={`Restar ${label || 'medida'}`}
          className="hidden h-3.5 w-3 cursor-pointer items-center justify-center rounded text-[9px] text-[#8ea1bd] hover:text-[#67e8f9] group-hover/cell:flex group-focus-within/cell:flex"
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
              if (document.activeElement === e.currentTarget) {
                e.stopPropagation();
              }
            }}
            onFocus={() => {
              preFocusValueRef.current = value;
              setDraft(displayNumeric);
              onFocusLayer?.();
            }}
            onChange={(e) => handleLiveChange(e.target.value)}
            onBlur={() => {
              if (draft !== null) {
                commitRawText(draft);
                setDraft(null);
              }
              onBlurLayer?.();
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-8 cursor-ns-resize bg-transparent text-center font-mono text-[10px] font-medium text-[#eef4ff] placeholder-[#5e7491] outline-none focus:cursor-text"
          />
        </div>

        {!parsed.isAuto && (parsed.value !== null || draft !== null) && (
          <button
            type="button"
            tabIndex={-1}
            onClick={handleCycleUnit}
            title={`Cambiar unidad (${activeUnit})`}
            className="cursor-pointer rounded px-0.5 font-mono text-[8px] font-medium text-[#7c90ad] hover:bg-[#131b29] hover:text-[#67e8f9]"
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
          className="hidden h-3.5 w-3 cursor-pointer items-center justify-center rounded text-[9px] text-[#8ea1bd] hover:text-[#67e8f9] group-hover/cell:flex group-focus-within/cell:flex"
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
          className={`mb-1 flex cursor-ns-resize touch-none items-center justify-between text-[11px] font-medium select-none ${
            scrubbing ? 'text-[#67e8f9]' : 'text-[#94a3b8]'
          }`}
        >
          <span>{label}</span>
          {scrubbing && (
            <span className="font-mono text-[9px] text-[#67e8f9]">↕</span>
          )}
        </div>
      )}

      <div
        className={`flex items-center overflow-hidden rounded-lg border bg-[#090d14] transition-colors ${
          scrubbing
            ? 'border-[#22d3ee] ring-2 ring-[rgba(34,211,238,0.18)]'
            : 'border-[rgba(148,184,224,0.16)] hover:border-[rgba(148,184,224,0.28)] focus-within:border-[#22d3ee] focus-within:ring-2 focus-within:ring-[rgba(34,211,238,0.16)]'
        }`}
      >
        <button
          type="button"
          onClick={(e) => applyStep(-1, e.shiftKey ? 'coarse' : 'normal')}
          title="Restar (Shift ×10)"
          aria-label={`Restar ${label || 'medida'}`}
          className="flex h-7 w-5 shrink-0 cursor-pointer items-center justify-center text-[#7c90ad] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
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
            preFocusValueRef.current = value;
            setDraft(displayNumeric);
            onFocusLayer?.();
          }}
          onChange={(e) => handleLiveChange(e.target.value)}
          onBlur={() => {
            if (draft !== null) {
              commitRawText(draft);
              setDraft(null);
            }
            onBlurLayer?.();
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-1 py-1 text-center font-mono text-[11px] font-medium text-[#eef4ff] placeholder-[#5e7491] outline-none tabular-nums"
        />

        <button
          type="button"
          onClick={(e) => applyStep(1, e.shiftKey ? 'coarse' : 'normal')}
          title="Sumar (Shift ×10)"
          aria-label={`Sumar ${label || 'medida'}`}
          className="flex h-7 w-5 shrink-0 cursor-pointer items-center justify-center text-[#7c90ad] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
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
          className="h-7 shrink-0 cursor-pointer border-l border-[rgba(148,184,224,0.14)] bg-[#0c111a] px-1 font-mono text-[10px] font-medium text-[#67e8f9] outline-none"
        >
          {units.map((u) => (
            <option key={u} value={u} className={STUDIO_OPTION_BG}>
              {u}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
