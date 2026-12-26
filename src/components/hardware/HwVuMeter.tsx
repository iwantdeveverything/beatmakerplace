import React from 'react';

export interface HwVuMeterProps {
  /** Normalized signal level between 0 and 1 */
  level: number;
  label?: string;
  className?: string;
}

export function HwVuMeter({
  level,
  label = 'VU',
  className = '',
}: HwVuMeterProps) {
  const clamped = Math.max(0, Math.min(1, level));
  const rotation = -42 + clamped * 78;

  return (
    <div
      className={`hw-vu-window rounded-xl flex items-end justify-center ${className}`.trim()}
      aria-label={`${label} meter ${Math.round(clamped * 100)}%`}
    >
      <svg viewBox="0 0 180 92" className="w-full h-full" aria-hidden="true">
        <path
          d="M 24 68 A 74 74 0 0 1 124 31"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.68"
        />
        <path
          d="M 124 31 A 74 74 0 0 1 156 68"
          fill="none"
          stroke="#f43f5e"
          strokeWidth="3.2"
        />
        <text x="26" y="54" fontSize="9" fill="currentColor" fontWeight="700">
          -20
        </text>
        <text x="58" y="34" fontSize="9" fill="currentColor" fontWeight="700">
          -7
        </text>
        <text
          x="90"
          y="25"
          fontSize="9"
          fill="currentColor"
          fontWeight="700"
          textAnchor="middle"
        >
          -3
        </text>
        <text x="122" y="31" fontSize="9" fill="#f43f5e" fontWeight="800">
          0
        </text>
        <text x="142" y="52" fontSize="9" fill="#f43f5e" fontWeight="800">
          +3
        </text>
        <text
          x="90"
          y="58"
          fontSize="11"
          fill="currentColor"
          fontWeight="800"
          textAnchor="middle"
          opacity="0.72"
        >
          {label}
        </text>
        <g
          className="hw-vu-needle"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <line
            x1="90"
            y1="84"
            x2="90"
            y2="18"
            stroke="#f43f5e"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
        <circle
          cx="90"
          cy="84"
          r="7"
          fill="#111621"
          stroke="rgba(186,230,253,0.32)"
          strokeWidth="1"
        />
      </svg>
      <div className="hw-vu-glass" aria-hidden="true" />
    </div>
  );
}
