import React from 'react';
import { HwLed, HwLedState } from './HwLed';

export type HwButtonVariant = 'key' | 'accent' | 'coral' | 'pad';

export interface HwButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: HwButtonVariant;
  pressed?: boolean;
  led?: HwLedState;
  children: React.ReactNode;
}

const VARIANT_CLASS: Record<HwButtonVariant, string> = {
  key: 'hw-key',
  accent: 'hw-key-accent',
  coral: 'hw-key-coral',
  pad: 'hw-mpc-pad',
};

export function HwButton({
  variant = 'key',
  pressed = false,
  led,
  type = 'button',
  className = '',
  children,
  ...props
}: HwButtonProps) {
  const pressedClass =
    pressed && variant === 'pad'
      ? 'is-active'
      : pressed
        ? 'is-down'
        : '';

  return (
    <button
      type={type}
      aria-pressed={pressed || undefined}
      className={`${VARIANT_CLASS[variant]} ${pressedClass} rounded-xl inline-flex items-center justify-center gap-2 font-bold disabled:opacity-45 disabled:cursor-not-allowed ${className}`.trim()}
      {...props}
    >
      {led && <HwLed state={led} size="sm" />}
      {children}
    </button>
  );
}
