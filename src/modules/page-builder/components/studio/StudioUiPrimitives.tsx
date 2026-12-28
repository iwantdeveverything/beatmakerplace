'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Canonical design tokens aligned 1:1 with `/admin` (AdminShell / AdminPrimitives).
 * Editor chrome uses these flat dark SaaS tokens; the live canvas frame retains the
 * storefront's Analog Synth hardware theme.
 */
export const STUDIO_PANEL_BG = 'bg-[#0c111a]';
export const STUDIO_SURFACE_BG = 'bg-[#0e141f]';
export const STUDIO_BORDER = 'border-[rgba(148,184,224,0.12)]';
export const STUDIO_OPTION_BG = 'bg-[#0e141f] text-[#eef4ff]';

export const STUDIO_INPUT_CLS =
  'w-full rounded-lg border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-2.5 py-1.5 text-xs text-[#eef4ff] placeholder-[#5e7491] transition-colors outline-none hover:border-[rgba(148,184,224,0.28)] focus:border-[#22d3ee] focus:ring-2 focus:ring-[rgba(34,211,238,0.16)] disabled:cursor-not-allowed disabled:opacity-50';

export const STUDIO_SELECT_CLS = cx(STUDIO_INPUT_CLS, 'cursor-pointer');

export const STUDIO_LABEL_CLS =
  'mb-1 block text-[11px] font-medium text-[#94a3b8]';

export interface StudioSectionProps {
  title: string;
  defaultOpen?: boolean;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function StudioSection({
  title,
  defaultOpen = true,
  badge,
  action,
  children,
  className,
}: StudioSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section
      className={cx(
        'border-b border-[rgba(148,184,224,0.1)] pb-3.5 last:border-b-0 last:pb-0',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1 text-left text-[11px] font-semibold tracking-wide text-[#cbd5e1] transition-colors hover:text-[#eef4ff]"
        >
          {open ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#7c90ad]" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#7c90ad]" />
          )}
          <span className="truncate">{title}</span>
          {badge ? <span className="shrink-0">{badge}</span> : null}
        </button>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {open ? <div className="mt-2.5 space-y-2.5">{children}</div> : null}
    </section>
  );
}

export interface StudioSegmentedOption<T extends string> {
  id: T;
  label?: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
  ariaLabel?: string;
}

export interface StudioSegmentedControlProps<T extends string> {
  options: readonly StudioSegmentedOption<T>[];
  value: T | undefined;
  onChange: (next: T) => void;
  allowDeselect?: boolean;
  onClear?: () => void;
  size?: 'xs' | 'sm';
  fullWidth?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function StudioSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  allowDeselect = false,
  onClear,
  size = 'sm',
  fullWidth = false,
  ariaLabel,
  className,
}: StudioSegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cx(
        'inline-flex items-center gap-0.5 rounded-lg border border-[rgba(148,184,224,0.14)] bg-[#090d14] p-0.5',
        fullWidth && 'flex w-full',
        className
      )}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            title={opt.title}
            aria-label={opt.ariaLabel ?? opt.title}
            aria-pressed={active}
            onClick={() => {
              if (active && allowDeselect) {
                onClear?.();
              } else {
                onChange(opt.id);
              }
            }}
            className={cx(
              'inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#22d3ee]',
              fullWidth && 'flex-1 min-w-0',
              size === 'xs'
                ? 'h-6 px-1.5 text-[10px]'
                : 'h-7 px-2 text-[11px]',
              active
                ? 'border-[#22d3ee]/30 bg-[#131b29] text-[#67e8f9] shadow-xs'
                : 'border-transparent text-[#8ea1bd] hover:bg-[#131b29]/60 hover:text-[#eef4ff]'
            )}
          >
            {opt.icon}
            {opt.label !== undefined ? (
              <span className="truncate">{opt.label}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export interface StudioIconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  size?: 'xs' | 'sm' | 'md';
  tone?: 'neutral' | 'cyan' | 'danger';
}

export function StudioIconButton({
  active = false,
  size = 'sm',
  tone = 'neutral',
  className,
  type = 'button',
  ...props
}: StudioIconButtonProps) {
  const sizeCls =
    size === 'xs'
      ? 'h-6 w-6 rounded-md'
      : size === 'md'
        ? 'h-8 w-8 rounded-lg'
        : 'h-7 w-7 rounded-lg';

  const toneCls = active
    ? 'border-[#22d3ee]/35 bg-[#22d3ee]/12 text-[#67e8f9]'
    : tone === 'danger'
      ? 'border-transparent text-[#8ea1bd] hover:bg-rose-500/15 hover:text-rose-300'
      : tone === 'cyan'
        ? 'border-transparent text-[#67e8f9] hover:bg-[#22d3ee]/12'
        : 'border-transparent text-[#8ea1bd] hover:bg-[#131b29] hover:text-[#eef4ff]';

  return (
    <button
      type={type}
      className={cx(
        'inline-flex shrink-0 cursor-pointer items-center justify-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#22d3ee] disabled:cursor-not-allowed disabled:opacity-35',
        sizeCls,
        toneCls,
        className
      )}
      {...props}
    />
  );
}

export interface StudioSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

export function StudioSwitch({
  checked,
  onChange,
  label,
  id,
  disabled,
  className,
}: StudioSwitchProps) {
  return (
    <label
      htmlFor={id}
      className={cx(
        'flex cursor-pointer items-center justify-between gap-3 py-0.5 select-none',
        disabled && 'cursor-not-allowed opacity-50',
        className
      )}
    >
      <span className="min-w-0 text-xs text-[#cbd5e1]">{label}</span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] disabled:cursor-not-allowed',
          checked
            ? 'border-[#22d3ee]/60 bg-[#22d3ee]'
            : 'border-[rgba(148,184,224,0.24)] bg-[#131b29]'
        )}
      >
        <span
          className={cx(
            'inline-block h-3.5 w-3.5 rounded-full transition-transform',
            checked ? 'translate-x-4.5 bg-[#041820]' : 'translate-x-0.5 bg-[#8ea1bd]'
          )}
        />
      </button>
    </label>
  );
}

export interface StudioRangeSliderProps {
  label: string;
  value: number;
  displayValue?: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  onReset?: () => void;
  ariaLabel?: string;
  className?: string;
}

export function StudioRangeSlider({
  label,
  value,
  displayValue,
  min,
  max,
  step = 1,
  onChange,
  onReset,
  ariaLabel,
  className,
}: StudioRangeSliderProps) {
  const clamped = Math.max(min, Math.min(max, value));
  return (
    <div className={cx('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[#94a3b8]">{label}</span>
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-medium text-[#eef4ff] tabular-nums">
            {displayValue ?? String(value)}
          </span>
          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              title={`Restablecer ${label}`}
              aria-label={`Restablecer ${label}`}
              className="cursor-pointer rounded p-0.5 text-[#7c90ad] transition-colors hover:bg-[#131b29] hover:text-[#eef4ff]"
            >
              <RotateCcw className="h-2.5 w-2.5" />
            </button>
          ) : null}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        aria-label={ariaLabel ?? label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-range"
      />
    </div>
  );
}
