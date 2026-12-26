import React from 'react';

export interface HwScrewProps {
  angle?: number;
  className?: string;
}

export function HwScrew({ angle = 34, className = '' }: HwScrewProps) {
  return (
    <span
      aria-hidden="true"
      className={`hw-screw inline-block ${className}`.trim()}
      style={{ '--screw-angle': `${angle}deg` } as React.CSSProperties}
    />
  );
}

export interface HwRackProps extends React.HTMLAttributes<HTMLDivElement> {
  trim?: boolean;
  interactive?: boolean;
  screws?: boolean;
  children: React.ReactNode;
}

export function HwRack({
  trim = false,
  interactive = false,
  screws = false,
  className = '',
  children,
  ...props
}: HwRackProps) {
  return (
    <div
      className={`hw-rack rounded-2xl overflow-hidden ${interactive ? 'hw-rack-interactive' : ''} ${className}`.trim()}
      {...props}
    >
      {trim && <div className="hw-trim h-2 w-full" aria-hidden="true" />}
      {screws && (
        <>
          <HwScrew angle={24} className="absolute top-3 left-3 pointer-events-none" />
          <HwScrew angle={112} className="absolute top-3 right-3 pointer-events-none" />
          <HwScrew angle={68} className="absolute bottom-3 left-3 pointer-events-none" />
          <HwScrew angle={146} className="absolute bottom-3 right-3 pointer-events-none" />
        </>
      )}
      {children}
    </div>
  );
}
