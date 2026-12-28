import type { ViewportMode } from './builder-node.entity';

/**
 * Canonical pixel breakpoints shared by WYSIWYG container queries (`@[<N>px]/...`),
 * live storefront viewport detection, and Studio preset widths.
 */
export const VIEWPORT_BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

export const STUDIO_PRESET_WIDTHS: Record<ViewportMode, number> = {
  desktop: VIEWPORT_BREAKPOINTS.xl,
  tablet: VIEWPORT_BREAKPOINTS.md,
  mobile: 390,
};

export function getViewportFromWidth(width: number): ViewportMode {
  if (width < VIEWPORT_BREAKPOINTS.sm) return 'mobile';
  if (width < VIEWPORT_BREAKPOINTS.lg) return 'tablet';
  return 'desktop';
}
