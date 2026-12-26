'use client';

import React, { useCallback, useRef } from 'react';

export interface HwKnobProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  size?: number;
  label?: string;
  unit?: string;
  onChange: (value: number) => void;
  className?: string;
}

export function HwKnob({
  value,
  min = 0,
  max = 100,
  step = 1,
  size = 72,
  label,
  unit = '%',
  onChange,
  className = '',
}: HwKnobProps) {
  const dragRef = useRef<{ startY: number; startVal: number } | null>(null);

  const clamped = Math.max(min, Math.min(max, value));
  const ratio = max === min ? 0 : (clamped - min) / (max - min);
  const angle = -135 + ratio * 270;
  const knurlSize = Math.round(size * 0.72);

  const commitValue = useCallback(
    (next: number) => {
      const snapped = Math.round(next / step) * step;
      const bounded = Math.max(min, Math.min(max, snapped));
      if (bounded !== clamped) onChange(bounded);
    },
    [clamped, max, min, onChange, step]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { startY: e.clientY, startVal: clamped };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const deltaY = dragRef.current.startY - e.clientY;
    const range = max - min;
    commitValue(dragRef.current.startVal + deltaY * (range / 140));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    commitValue(clamped + dir * step * 2);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      commitValue(clamped + step * 2);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      commitValue(clamped - step * 2);
    } else if (e.key === 'Home') {
      e.preventDefault();
      commitValue(min);
    } else if (e.key === 'End') {
      e.preventDefault();
      commitValue(max);
    }
  };

  return (
    <div className={`inline-flex flex-col items-center gap-0.5 ${className}`.trim()}>
      <div
        className="hw-knob-wrap"
        style={{ width: size, height: size }}
        title={label ? `${label}: ${clamped}${unit}` : undefined}
      >
        <div className="hw-knob-ticks" aria-hidden="true" />
        <div
          role="slider"
          tabIndex={0}
          aria-label={label || 'Rotary control'}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={clamped}
          aria-valuetext={`${clamped}${unit}`}
          className="hw-knob-knurl"
          style={{ width: knurlSize, height: knurlSize }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          onKeyDown={handleKeyDown}
        >
          <div
            className="hw-knob-cap"
            style={{ transform: `rotate(${angle}deg)` }}
          >
            <div className="hw-knob-ptr" />
          </div>
        </div>
      </div>
      {label && <span className="hw-label-silk">{label}</span>}
      <span className="text-[11px] font-mono font-bold text-[var(--hw-accent)] tabular-nums">
        {clamped}
        {unit}
      </span>
    </div>
  );
}
