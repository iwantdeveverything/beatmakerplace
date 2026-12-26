'use client';

import React from 'react';
import { HwLed } from './HwLed';

export interface HwToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  onText?: string;
  offText?: string;
  className?: string;
}

export function HwToggle({
  checked,
  onChange,
  label,
  onText = 'ON',
  offText = 'OFF',
  className = '',
}: HwToggleProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onChange(!checked);
    }
  };

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`.trim()}>
      <span className="hw-label-silk">{label}</span>
      <div
        role="switch"
        tabIndex={0}
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        onKeyDown={handleKeyDown}
        className={`hw-bat-switch ${checked ? '' : 'is-off'}`.trim()}
      >
        <div className="hw-bat-nut">
          <div className="hw-bat-lever" />
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-[var(--hw-ink)]">
        <HwLed state={checked ? 'ok' : 'off'} size="sm" />
        <span>{checked ? onText : offText}</span>
      </div>
    </div>
  );
}
