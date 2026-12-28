'use client';

import { useSyncExternalStore } from 'react';
import type { ViewportMode } from '../../domain/builder-node.entity';
import { getViewportFromWidth } from '../../domain/viewport-breakpoints';

function subscribeViewport(callback: () => void): () => void {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function getViewportSnapshot(): ViewportMode {
  return getViewportFromWidth(window.innerWidth);
}

function getServerViewportSnapshot(): ViewportMode {
  return 'desktop';
}

export function useLiveViewport(): ViewportMode {
  return useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    getServerViewportSnapshot
  );
}
