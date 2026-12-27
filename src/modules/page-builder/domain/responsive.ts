import type {
  BuilderNode,
  ResponsivePropsSpec,
  ResponsiveStyleLayer,
  ResponsiveStyleSpec,
  StyleProperties,
  ViewportMode,
  VisibilitySpec,
} from './builder-node.entity';

export const ALL_VIEWPORTS: readonly ViewportMode[] = [
  'desktop',
  'tablet',
  'mobile',
];

export function getDownstreamViewports(viewport: ViewportMode): ViewportMode[] {
  if (viewport === 'desktop') return ['tablet', 'mobile'];
  if (viewport === 'tablet') return ['mobile'];
  return [];
}

function applyStyleLayer(
  target: Record<string, unknown>,
  layer: ResponsiveStyleLayer | undefined
): void {
  if (!layer) return;
  for (const [key, value] of Object.entries(layer)) {
    if (value === null) {
      delete target[key];
    } else if (value !== undefined) {
      target[key] = value;
    }
  }
}

export function resolveCascadedStyle(
  styles: ResponsiveStyleSpec | undefined,
  viewport: ViewportMode
): StyleProperties {
  if (!styles) return {};
  const merged: Record<string, unknown> = {};
  applyStyleLayer(merged, styles.desktop);
  if (viewport === 'tablet' || viewport === 'mobile') {
    applyStyleLayer(merged, styles.tablet);
  }
  if (viewport === 'mobile') {
    applyStyleLayer(merged, styles.mobile);
  }
  return merged as StyleProperties;
}

function applyPropsLayer(
  target: Record<string, unknown>,
  layer: Record<string, unknown> | undefined
): void {
  if (!layer) return;
  for (const [key, value] of Object.entries(layer)) {
    if (value === null) {
      delete target[key];
    } else if (value !== undefined) {
      target[key] = value;
    }
  }
}

export function resolveNodeProps(
  node: Pick<BuilderNode, 'props' | 'responsiveProps'>,
  viewport: ViewportMode
): Record<string, unknown> {
  const merged: Record<string, unknown> = {};
  applyPropsLayer(merged, node.props);
  if (viewport === 'tablet' || viewport === 'mobile') {
    applyPropsLayer(merged, node.responsiveProps?.tablet);
  }
  if (viewport === 'mobile') {
    applyPropsLayer(merged, node.responsiveProps?.mobile);
  }
  return merged;
}

export function countViewportStyleOverrides(
  styles: ResponsiveStyleSpec | undefined,
  viewport: ViewportMode
): number {
  if (!styles || viewport === 'desktop') return 0;
  const layer = styles[viewport];
  if (!layer) return 0;
  let count = 0;
  for (const value of Object.values(layer)) {
    if (value !== undefined) count += 1;
  }
  return count;
}

export function hasViewportStyleOverrides(
  styles: ResponsiveStyleSpec | undefined,
  viewport: ViewportMode
): boolean {
  return countViewportStyleOverrides(styles, viewport) > 0;
}

export function hasViewportPropOverrides(
  responsiveProps: ResponsivePropsSpec | undefined,
  viewport: ViewportMode
): boolean {
  if (!responsiveProps || viewport === 'desktop') return false;
  const layer = responsiveProps[viewport];
  if (!layer) return false;
  return Object.values(layer).some((value) => value !== undefined);
}

export function getViewportLabel(viewport: ViewportMode): string {
  if (viewport === 'mobile') return 'Móvil';
  if (viewport === 'tablet') return 'Tablet';
  return 'Desktop';
}

export function getVisibilitySummaryLabel(
  visibility?: VisibilitySpec
): string | null {
  if (!visibility) return null;
  const hd = Boolean(visibility.hideDesktop);
  const ht = Boolean(visibility.hideTablet);
  const hm = Boolean(visibility.hideMobile);
  if (!hd && !ht && !hm) return null;
  if (hd && ht && hm) return 'Oculto en todos';
  if (!hd && ht && hm) return 'Solo Desktop';
  if (hd && !ht && hm) return 'Solo Tablet';
  if (hd && ht && !hm) return 'Solo Móvil';
  const hidden: string[] = [];
  if (hd) hidden.push('Desktop');
  if (ht) hidden.push('Tablet');
  if (hm) hidden.push('Móvil');
  return `Oculto: ${hidden.join(', ')}`;
}
