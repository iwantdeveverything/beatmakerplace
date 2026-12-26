import React from 'react';

export interface HwPeakBarProps {
  /** Number of lit segments from 0 to totalSegments */
  level: number;
  /** Optional peak-hold segment index (0-indexed) */
  peak?: number;
  totalSegments?: number;
  label?: string;
  className?: string;
}

export function HwPeakBar({
  level,
  peak = -1,
  totalSegments = 12,
  label,
  className = '',
}: HwPeakBarProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`.trim()}>
      {label && (
        <span className="text-[11px] font-mono font-bold text-[var(--hw-ink-muted)] w-4 shrink-0">
          {label}
        </span>
      )}
      <div className="flex-1 flex gap-1 h-3.5" aria-hidden="true">
        {Array.from({ length: totalSegments }, (_, idx) => {
          const active = idx < level || idx === peak;
          const colorClass = !active
            ? ''
            : idx >= totalSegments - 2
              ? 'is-r'
              : idx >= totalSegments - 5
                ? 'is-y'
                : 'is-g';

          return <span key={idx} className={`hw-led-seg ${colorClass}`.trim()} />;
        })}
      </div>
    </div>
  );
}
