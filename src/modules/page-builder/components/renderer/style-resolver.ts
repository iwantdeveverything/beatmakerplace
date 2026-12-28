import type React from 'react';
import {
  BuilderNode,
  StyleProperties,
  ViewportMode,
  sanitizeBuilderUrl,
  sanitizeCustomClassName,
} from '../../domain/builder-node.entity';
import { resolveFontCssStack } from '../../domain/fonts-catalog';
export {
  countViewportStyleOverrides,
  getViewportLabel,
  getVisibilitySummaryLabel,
  hasViewportPropOverrides,
  hasViewportStyleOverrides,
  resolveCascadedStyle,
  resolveNodeProps,
} from '../../domain/responsive';

export function isNodeHiddenOnViewport(
  node: BuilderNode,
  viewport: ViewportMode
): boolean {
  if (node.hidden) return true;
  if (!node.visibility) return false;
  if (viewport === 'desktop') return Boolean(node.visibility.hideDesktop);
  if (viewport === 'tablet') return Boolean(node.visibility.hideTablet);
  return Boolean(node.visibility.hideMobile);
}

export function stylePropsToCss(
  spec: StyleProperties
): React.CSSProperties {
  const css: React.CSSProperties = {};

  if (spec.display) css.display = spec.display;
  if (spec.flexDirection) css.flexDirection = spec.flexDirection;
  if (spec.flexWrap) css.flexWrap = spec.flexWrap;
  if (spec.justifyContent) css.justifyContent = spec.justifyContent;
  if (spec.alignItems) css.alignItems = spec.alignItems;
  if (spec.gap) css.gap = spec.gap;
  if (spec.gridCols && spec.gridCols > 0) {
    css.display = 'grid';
    css.gridTemplateColumns = `repeat(${Math.min(6, Math.max(1, Math.round(spec.gridCols)))}, minmax(0, 1fr))`;
  }
  if (spec.flex) css.flex = spec.flex;
  if (spec.minWidth) css.minWidth = spec.minWidth;
  if (spec.alignSelf) css.alignSelf = spec.alignSelf;

  if (spec.width) css.width = spec.width;
  if (spec.maxWidth) css.maxWidth = spec.maxWidth;
  if (spec.minHeight) css.minHeight = spec.minHeight;

  if (spec.paddingTop) css.paddingTop = spec.paddingTop;
  if (spec.paddingRight) css.paddingRight = spec.paddingRight;
  if (spec.paddingBottom) css.paddingBottom = spec.paddingBottom;
  if (spec.paddingLeft) css.paddingLeft = spec.paddingLeft;

  if (spec.marginTop) css.marginTop = spec.marginTop;
  if (spec.marginRight) css.marginRight = spec.marginRight;
  if (spec.marginBottom) css.marginBottom = spec.marginBottom;
  if (spec.marginLeft) css.marginLeft = spec.marginLeft;

  if (spec.backgroundColor) css.backgroundColor = spec.backgroundColor;
  if (
    spec.backgroundGradient &&
    /^(linear|radial|conic)-gradient\(/i.test(spec.backgroundGradient.trim()) &&
    !/url\s*\(/i.test(spec.backgroundGradient)
  ) {
    css.backgroundImage = spec.backgroundGradient.trim();
  } else if (spec.backgroundImage) {
    const safeBg = sanitizeBuilderUrl(spec.backgroundImage);
    if (safeBg) {
      css.backgroundImage = `url("${safeBg.replace(/"/g, '\\"')}")`;
      css.backgroundSize = 'cover';
      css.backgroundPosition = 'center';
    }
  }

  if (spec.color) css.color = spec.color;
  const resolvedFont = resolveFontCssStack(spec.fontFamily);
  if (resolvedFont) css.fontFamily = resolvedFont;
  if (spec.fontSize) css.fontSize = spec.fontSize;
  if (spec.fontWeight) css.fontWeight = spec.fontWeight;
  if (spec.lineHeight) css.lineHeight = spec.lineHeight;
  if (spec.letterSpacing) css.letterSpacing = spec.letterSpacing;
  if (spec.textAlign) css.textAlign = spec.textAlign;
  if (spec.textTransform) css.textTransform = spec.textTransform;

  if (spec.borderWidth) css.borderWidth = spec.borderWidth;
  if (spec.borderStyle) css.borderStyle = spec.borderStyle;
  if (spec.borderColor) css.borderColor = spec.borderColor;
  if (spec.borderRadius) css.borderRadius = spec.borderRadius;
  if (spec.boxShadow) css.boxShadow = spec.boxShadow;
  if (spec.backdropBlur) {
    css.backdropFilter = `blur(${spec.backdropBlur})`;
    css.WebkitBackdropFilter = `blur(${spec.backdropBlur})`;
  }
  if (typeof spec.opacity === 'number') {
    css.opacity = Math.max(0, Math.min(1, spec.opacity));
  }
  if (typeof spec.zIndex === 'number') css.zIndex = spec.zIndex;
  if (spec.overflow) css.overflow = spec.overflow;

  return css;
}

const OUTER_CSS_KEYS: ReadonlySet<keyof React.CSSProperties> = new Set([
  'flex',
  'alignSelf',
  'width',
  'maxWidth',
  'minWidth',
  'marginTop',
  'marginRight',
  'marginBottom',
  'marginLeft',
  'zIndex',
]);

const RACK_CONTENT_CSS_KEYS: ReadonlySet<keyof React.CSSProperties> = new Set([
  'display',
  'flexDirection',
  'flexWrap',
  'justifyContent',
  'alignItems',
  'gap',
  'gridTemplateColumns',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
]);

/**
 * Splits resolved CSS so flex-item sizing, width, and margin live on the outermost wrapper,
 * while layout and visual styling live on the inner element.
 */
export function splitNodeCss(spec: StyleProperties): {
  outerCss: React.CSSProperties;
  innerCss: React.CSSProperties;
} {
  const full = stylePropsToCss(spec);
  const outerCss: React.CSSProperties = {};
  const innerCss: React.CSSProperties = {};

  for (const [key, value] of Object.entries(full)) {
    const cssKey = key as keyof React.CSSProperties;
    if (OUTER_CSS_KEYS.has(cssKey)) {
      (outerCss as Record<string, unknown>)[key] = value;
    } else {
      (innerCss as Record<string, unknown>)[key] = value;
    }
  }

  if (outerCss.flex && !outerCss.minWidth) {
    outerCss.minWidth = '0px';
  }

  return { outerCss, innerCss };
}

/**
 * Separates HwRack visual shell styles from inner flex/grid layout and padding styles,
 * so the top neon trim rail and screws stay anchored when the rack uses flex-row or grid.
 */
export function splitRackCss(innerCss: React.CSSProperties): {
  shellCss: React.CSSProperties;
  contentCss: React.CSSProperties;
} {
  const shellCss: React.CSSProperties = {};
  const contentCss: React.CSSProperties = {};

  for (const [key, value] of Object.entries(innerCss)) {
    const cssKey = key as keyof React.CSSProperties;
    if (RACK_CONTENT_CSS_KEYS.has(cssKey)) {
      (contentCss as Record<string, unknown>)[key] = value;
    } else {
      (shellCss as Record<string, unknown>)[key] = value;
    }
  }

  return { shellCss, contentCss };
}

export function resolveSafeCustomClass(spec: StyleProperties): string {
  return sanitizeCustomClassName(spec.customClassName);
}

/**
 * Generates scoped CSS custom properties and override classes so typography
 * and color edits propagate in real time across nested atomic elements and
 * composite BeatMaker (`bm-*`) widgets whose internal Tailwind utilities would
 * otherwise override simple inherited styles.
 */
export function getTypographyOverrideProps(
  spec: StyleProperties,
  isCompositeWidget: boolean
): {
  className: string;
  cssVars: React.CSSProperties;
} {
  const classes: string[] = [];
  const cssVars: Record<string, string | number> = {};

  const resolvedFont = resolveFontCssStack(spec.fontFamily);
  if (resolvedFont) {
    classes.push('pb-font-override');
    cssVars['--pb-font-family'] = resolvedFont;
  }

  if (isCompositeWidget) {
    if (spec.fontSize) {
      classes.push('pb-widget-font-size');
      cssVars['--pb-widget-font-size'] = spec.fontSize;
    }
    if (spec.color) {
      classes.push('pb-color-override');
      cssVars['--pb-text-color'] = spec.color;
    }
    if (spec.fontWeight) {
      classes.push('pb-weight-override');
      cssVars['--pb-font-weight'] = spec.fontWeight;
    }
    if (spec.textAlign) {
      cssVars.textAlign = spec.textAlign;
    }
    if (spec.textTransform) {
      classes.push('pb-transform-override');
      cssVars['--pb-text-transform'] = spec.textTransform;
    }
  }

  return {
    className: classes.join(' '),
    cssVars: cssVars as React.CSSProperties,
  };
}

export function getViewportFromWidth(width: number): ViewportMode {
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}
