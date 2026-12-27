'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { HeaderPositionMode } from '../../domain/default-templates';

interface StickyHeaderShellProps {
  positionMode: HeaderPositionMode;
  hideOnScroll: boolean;
  heightPx: number;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  zIndexClass?: string;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  title?: string;
  children: React.ReactNode;
}

export function StickyHeaderShell({
  positionMode,
  hideOnScroll,
  heightPx,
  scrollContainerRef,
  zIndexClass = 'z-40',
  className = '',
  onClick,
  title,
  children,
}: StickyHeaderShellProps) {
  const [scrollHidden, setScrollHidden] = useState(false);
  const lastYRef = useRef(0);

  const autoHideActive = hideOnScroll && positionMode !== 'static';

  useEffect(() => {
    if (!autoHideActive) return;

    const container = scrollContainerRef?.current ?? null;
    const readY = () => (container ? container.scrollTop : window.scrollY);
    lastYRef.current = readY();

    const showThreshold = Math.max(heightPx, 64);

    const handleScroll = () => {
      const currentY = readY();
      const delta = currentY - lastYRef.current;

      if (currentY <= showThreshold) {
        setScrollHidden(false);
        lastYRef.current = currentY;
        return;
      }

      // Ignore tiny scroll jitter
      if (Math.abs(delta) < 6) return;

      if (delta > 0) {
        setScrollHidden(true);
      } else {
        setScrollHidden(false);
      }
      lastYRef.current = currentY;
    };

    const target: Window | HTMLElement = container ?? window;
    target.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', handleScroll);
    };
  }, [autoHideActive, heightPx, scrollContainerRef]);

  const isHidden = autoHideActive && scrollHidden;

  const positionClass =
    positionMode === 'static'
      ? `relative ${zIndexClass} w-full`
      : `sticky top-0 ${zIndexClass} w-full`;

  const transitionClass = autoHideActive
    ? 'transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none'
    : '';

  const hideClass = isHidden
    ? '-translate-y-[115%] opacity-0 pointer-events-none'
    : 'translate-y-0 opacity-100';

  const style: React.CSSProperties | undefined =
    positionMode === 'overlay'
      ? { marginBottom: `-${Math.max(0, Math.round(heightPx))}px` }
      : undefined;

  return (
    <div
      style={style}
      onClick={onClick}
      title={title}
      className={`${positionClass} ${transitionClass} ${hideClass} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
