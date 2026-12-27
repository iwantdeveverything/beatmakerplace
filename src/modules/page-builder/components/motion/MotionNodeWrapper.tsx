'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { MotionSpec } from '../../domain/builder-node.entity';
import { resolveEasingCss } from '../../domain/motion-presets';

interface MotionNodeWrapperProps {
  motion?: MotionSpec;
  replayNonce?: number;
  previewExit?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export function MotionNodeWrapper({
  motion,
  replayNonce = 0,
  previewExit = false,
  className = '',
  style,
  children,
}: MotionNodeWrapperProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const hasEntrance = Boolean(motion && motion.entrance && motion.entrance !== 'none');
  const hasExit = Boolean(motion && motion.exit && motion.exit !== 'none');

  const [phase, setPhase] = useState<'idle' | 'enter' | 'exit'>(() =>
    hasEntrance ? 'enter' : 'idle'
  );

  // Trigger replay immediately in studio when replayNonce increments
  useEffect(() => {
    if (!hasEntrance || replayNonce === 0) return;
    const raf = window.requestAnimationFrame(() => {
      setPhase('idle');
      window.requestAnimationFrame(() => setPhase('enter'));
    });
    return () => window.cancelAnimationFrame(raf);
  }, [hasEntrance, replayNonce]);

  useEffect(() => {
    if (!motion || (!hasEntrance && !hasExit)) return;
    if (previewExit) return;

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (hasEntrance) setPhase('enter');
            if (motion.triggerOnce) {
              observer.unobserve(el);
            }
          } else if (hasExit && !motion.triggerOnce) {
            setPhase('exit');
          }
        }
      },
      {
        threshold: Math.max(0.05, Math.min(0.95, motion.threshold ?? 0.15)),
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [motion, hasEntrance, hasExit, previewExit]);

  if (!motion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  const activeExit = previewExit && hasExit;
  const entranceClass =
    !activeExit && hasEntrance && phase === 'enter'
      ? `pb-enter-${motion.entrance}`
      : '';
  const exitClass =
    activeExit || (hasExit && phase === 'exit')
      ? `pb-exit-${motion.exit}`
      : '';
  const hoverClass =
    motion.hover && motion.hover !== 'none' ? `pb-hover-${motion.hover}` : '';
  const loopClass =
    !activeExit && motion.loop && motion.loop !== 'none'
      ? `pb-loop-${motion.loop}`
      : '';

  const motionVars = {
    '--pb-duration': `${Math.max(150, Math.min(2500, motion.durationMs || 550))}ms`,
    '--pb-delay': `${Math.max(0, Math.min(2000, motion.delayMs || 0))}ms`,
    '--pb-ease': resolveEasingCss(motion.easing),
  } as React.CSSProperties;

  return (
    <div
      ref={ref}
      key={replayNonce > 0 ? `replay-${replayNonce}` : undefined}
      className={`pb-motion-node ${entranceClass} ${exitClass} ${hoverClass} ${loopClass} ${className}`.trim()}
      style={{ ...style, ...motionVars }}
    >
      {children}
    </div>
  );
}
