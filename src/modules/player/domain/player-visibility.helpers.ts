export type PlayerContextMode = 'storefront' | 'admin' | 'editor';

export function getPlayerBarPositionClass(
  contextMode: PlayerContextMode
): string {
  if (contextMode === 'admin') {
    return 'fixed bottom-0 left-0 right-0 z-30 lg:left-64';
  }
  if (contextMode === 'editor') {
    return 'relative z-20 w-full';
  }
  return 'fixed bottom-0 left-0 right-0 z-30';
}

export function getMinimizedPlayerPositionClass(
  contextMode: PlayerContextMode
): string {
  if (contextMode === 'editor') {
    return 'relative z-20';
  }
  return 'fixed bottom-4 right-4 z-30';
}

export function shouldShowExpandedBottomPlayerOffset(
  hasCurrentBeat: boolean,
  isMinimized: boolean
): boolean {
  return hasCurrentBeat && !isMinimized;
}
