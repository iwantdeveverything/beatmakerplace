import React from 'react';

export type HwLedState = 'off' | 'on' | 'ok' | 'rec';

export interface HwLedProps {
  state?: HwLedState;
  pulse?: boolean;
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}

export function HwLed({
  state = 'off',
  pulse = false,
  size = 'md',
  label,
  className = '',
}: HwLedProps) {
  const stateClass =
    state === 'on'
      ? 'hw-led-on'
      : state === 'ok'
        ? 'hw-led-ok'
        : state === 'rec'
          ? 'hw-led-rec'
          : '';

  const sizeClass = size === 'sm' ? 'w-1.5 h-1.5' : '';

  return (
    <span
      className={`hw-led inline-block ${stateClass} ${sizeClass} ${pulse ? 'hw-led-pulse' : ''} ${className}`.trim()}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
