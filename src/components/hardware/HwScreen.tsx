import React from 'react';

export interface HwScreenProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function HwScreen({
  children,
  className = '',
  ...props
}: HwScreenProps) {
  return (
    <div className={`hw-screen rounded-xl ${className}`.trim()} {...props}>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
