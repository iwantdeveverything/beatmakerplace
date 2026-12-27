'use client';

import React from 'react';

function joinClasses(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export interface AdminCardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export function AdminCard({
  className,
  padded = true,
  children,
  ...props
}: AdminCardProps) {
  return (
    <div
      className={joinClasses(
        'rounded-2xl border border-[rgba(148,184,224,0.14)] bg-[#0e141f] shadow-[0_12px_32px_rgba(0,0,0,0.28)]',
        padded && 'p-5 sm:p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface AdminCardHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function AdminCardHeader({
  title,
  description,
  icon,
  action,
  className,
}: AdminCardHeaderProps) {
  return (
    <div
      className={joinClasses(
        'flex flex-col gap-3 border-b border-[rgba(148,184,224,0.1)] pb-4 sm:flex-row sm:items-start sm:justify-between',
        className
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[rgba(34,211,238,0.22)] bg-[rgba(34,211,238,0.08)] text-[#22d3ee]">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-tight text-[#eef4ff]">
            {title}
          </h2>
          {description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-[#8ea1bd]">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export interface AdminFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function AdminField({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: AdminFieldProps) {
  return (
    <div className={joinClasses('space-y-1.5', className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-xs font-medium text-[#cbd5e1]"
      >
        <span>{label}</span>
        {required ? (
          <span className="text-[#f43f5e]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p className="text-[11px] font-medium text-rose-400" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11px] leading-relaxed text-[#7c90ad]">{hint}</p>
      ) : null}
    </div>
  );
}

export const AdminInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function AdminInput({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={joinClasses(
        'w-full rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-3.5 py-2.5 text-sm text-[#eef4ff] placeholder-[#5e7491] transition-colors outline-none',
        'hover:border-[rgba(148,184,224,0.28)] focus:border-[#22d3ee] focus:ring-2 focus:ring-[rgba(34,211,238,0.18)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
});

export const AdminSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function AdminSelect({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={joinClasses(
        'w-full rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-3.5 py-2.5 text-sm text-[#eef4ff] transition-colors outline-none',
        'hover:border-[rgba(148,184,224,0.28)] focus:border-[#22d3ee] focus:ring-2 focus:ring-[rgba(34,211,238,0.18)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});

export const AdminTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function AdminTextarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={joinClasses(
        'w-full rounded-xl border border-[rgba(148,184,224,0.16)] bg-[#090d14] px-3.5 py-2.5 text-sm text-[#eef4ff] placeholder-[#5e7491] transition-colors outline-none',
        'hover:border-[rgba(148,184,224,0.28)] focus:border-[#22d3ee] focus:ring-2 focus:ring-[rgba(34,211,238,0.18)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
});

export interface AdminSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

export function AdminSwitch({
  checked,
  onChange,
  label,
  description,
  id,
  disabled,
  className,
}: AdminSwitchProps) {
  const button = (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={joinClasses(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] disabled:cursor-not-allowed disabled:opacity-50',
        checked
          ? 'border-[#22d3ee]/60 bg-[#22d3ee]'
          : 'border-[rgba(148,184,224,0.24)] bg-[#131b29]'
      )}
    >
      <span
        className={joinClasses(
          'inline-block h-4 w-4 rounded-full transition-transform',
          checked
            ? 'translate-x-6 bg-[#041820]'
            : 'translate-x-1 bg-[#8ea1bd]'
        )}
      />
    </button>
  );

  if (!label && !description) {
    return button;
  }

  return (
    <div className={joinClasses('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        {label ? (
          <label
            htmlFor={id}
            className="block cursor-pointer text-sm font-medium text-[#eef4ff]"
          >
            {label}
          </label>
        ) : null}
        {description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-[#8ea1bd]">
            {description}
          </p>
        ) : null}
      </div>
      {button}
    </div>
  );
}

export type AdminBadgeTone = 'neutral' | 'cyan' | 'teal' | 'amber' | 'rose';

const BADGE_TONES: Record<AdminBadgeTone, string> = {
  neutral:
    'border-[rgba(148,184,224,0.18)] bg-[#131b29] text-[#cbd5e1]',
  cyan:
    'border-[rgba(34,211,238,0.3)] bg-[rgba(34,211,238,0.1)] text-[#67e8f9]',
  teal:
    'border-[rgba(45,212,191,0.3)] bg-[rgba(45,212,191,0.1)] text-[#5eead4]',
  amber:
    'border-[rgba(245,185,66,0.3)] bg-[rgba(245,185,66,0.1)] text-[#fcd34d]',
  rose:
    'border-[rgba(244,63,94,0.32)] bg-[rgba(244,63,94,0.12)] text-[#fda4af]',
};

export interface AdminBadgeProps {
  tone?: AdminBadgeTone;
  children: React.ReactNode;
  className?: string;
}

export function AdminBadge({
  tone = 'neutral',
  children,
  className,
}: AdminBadgeProps) {
  return (
    <span
      className={joinClasses(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
        BADGE_TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export type AdminButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type AdminButtonSize = 'sm' | 'md';

const BUTTON_VARIANTS: Record<AdminButtonVariant, string> = {
  primary:
    'border border-[#67e8f9]/40 bg-[#22d3ee] text-[#041820] hover:bg-[#38dcf4] active:bg-[#0fbcd6] font-semibold shadow-[0_6px_18px_rgba(34,211,238,0.2)]',
  secondary:
    'border border-[rgba(148,184,224,0.2)] bg-[#131b29] text-[#eef4ff] hover:border-[rgba(148,184,224,0.36)] hover:bg-[#192334] font-medium',
  ghost:
    'border border-transparent bg-transparent text-[#94a3b8] hover:bg-[#131b29] hover:text-[#eef4ff] font-medium',
  danger:
    'border border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 hover:text-white font-semibold',
};

const BUTTON_SIZES: Record<AdminButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
};

export interface AdminButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AdminButtonVariant;
  size?: AdminButtonSize;
}

export function AdminButton({
  variant = 'secondary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: AdminButtonProps) {
  return (
    <button
      type={type}
      className={joinClasses(
        'inline-flex cursor-pointer items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee] disabled:cursor-not-allowed disabled:opacity-50',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    />
  );
}

export interface AdminUnsavedBarProps {
  visible: boolean;
  message?: string;
  onDiscard: () => void;
  onSave: () => void;
  saveLabel?: string;
  saving?: boolean;
  hasBottomPlayer?: boolean;
}

export function AdminUnsavedBar({
  visible,
  message = 'Tienes cambios sin guardar',
  onDiscard,
  onSave,
  saveLabel = 'Guardar cambios',
  saving = false,
  hasBottomPlayer = false,
}: AdminUnsavedBarProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={joinClasses(
        'fixed left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 transition-all lg:left-[calc(50%+8rem)]',
        hasBottomPlayer ? 'bottom-32 sm:bottom-28' : 'bottom-5'
      )}
    >
      <div className="flex flex-col gap-3 rounded-2xl border border-[#22d3ee]/35 bg-[#0c131f]/95 px-4 py-3 shadow-[0_18px_42px_rgba(0,0,0,0.65)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-center gap-2.5 text-xs font-medium text-[#eef4ff]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
          <span>{message}</span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <AdminButton
            variant="ghost"
            size="sm"
            onClick={onDiscard}
            disabled={saving}
          >
            Descartar
          </AdminButton>
          <AdminButton
            variant="primary"
            size="sm"
            onClick={onSave}
            disabled={saving}
          >
            {saving ? 'Guardando...' : saveLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}

export interface AdminEmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function AdminEmptyState({
  icon,
  title,
  description,
  action,
  className,
}: AdminEmptyStateProps) {
  return (
    <div
      className={joinClasses(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-[rgba(148,184,224,0.18)] bg-[#0b1019]/70 px-6 py-12 text-center',
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[rgba(148,184,224,0.16)] bg-[#131b29] text-[#8ea1bd]">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-[#eef4ff]">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#8ea1bd]">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
