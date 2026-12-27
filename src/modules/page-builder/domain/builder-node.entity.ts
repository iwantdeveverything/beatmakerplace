export type LayoutNodeType =
  | 'section'
  | 'container'
  | 'row'
  | 'column'
  | 'grid'
  | 'hw-rack';

export type AtomicNodeType =
  | 'heading'
  | 'text'
  | 'badge'
  | 'button'
  | 'image'
  | 'divider'
  | 'spacer'
  | 'video';

export type BeatMakerNodeType =
  | 'bm-navbar'
  | 'bm-hero'
  | 'bm-search-filters'
  | 'bm-vu-monitor'
  | 'bm-catalog'
  | 'bm-licenses'
  | 'bm-faq'
  | 'bm-brief-form'
  | 'bm-footer'
  | 'bm-player';

export type BuilderNodeType =
  | LayoutNodeType
  | AtomicNodeType
  | BeatMakerNodeType;

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';
export type ResponsiveEditScope = 'current' | 'cascade' | 'all';

export type EntrancePreset =
  | 'none'
  | 'fadeIn'
  | 'slideUp'
  | 'slideDown'
  | 'slideLeft'
  | 'slideRight'
  | 'zoomIn'
  | 'zoomOut'
  | 'flipX'
  | 'flipY'
  | 'blurIn'
  | 'bounceIn'
  | 'elasticPop';

export type ExitPreset =
  | 'none'
  | 'fadeOut'
  | 'slideOutUp'
  | 'slideOutDown'
  | 'zoomOut'
  | 'blurOut';

export type HoverPreset =
  | 'none'
  | 'lift'
  | 'glowCyan'
  | 'glowCoral'
  | 'scale'
  | 'tilt'
  | 'pulse';

export type LoopPreset = 'none' | 'float' | 'breathe' | 'shimmer';

export type MotionEasing = 'ease' | 'easeOut' | 'spring' | 'snappy' | 'linear';

export interface MotionSpec {
  entrance: EntrancePreset;
  exit: ExitPreset;
  hover: HoverPreset;
  loop: LoopPreset;
  durationMs: number;
  delayMs: number;
  easing: MotionEasing;
  triggerOnce: boolean;
  threshold: number;
}

export interface StyleProperties {
  display?: 'block' | 'flex' | 'grid' | 'inline-flex' | 'none';
  flexDirection?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  flexWrap?: 'nowrap' | 'wrap' | 'wrap-reverse';
  justifyContent?:
    | 'flex-start'
    | 'center'
    | 'flex-end'
    | 'space-between'
    | 'space-around'
    | 'space-evenly';
  alignItems?: 'stretch' | 'flex-start' | 'center' | 'flex-end' | 'baseline';
  gap?: string;
  gridCols?: number;
  flex?: string;
  minWidth?: string;
  alignSelf?: 'auto' | 'stretch' | 'flex-start' | 'center' | 'flex-end';
  width?: string;
  maxWidth?: string;
  minHeight?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImage?: string;
  color?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  borderWidth?: string;
  borderStyle?: 'none' | 'solid' | 'dashed' | 'dotted';
  borderColor?: string;
  borderRadius?: string;
  boxShadow?: string;
  backdropBlur?: string;
  opacity?: number;
  zIndex?: number;
  overflow?: 'visible' | 'hidden' | 'auto' | 'clip';
  customClassName?: string;
}

export type ResponsiveStyleLayer = {
  [K in keyof StyleProperties]?: StyleProperties[K] | null;
};

export interface ResponsiveStyleSpec {
  desktop?: ResponsiveStyleLayer;
  tablet?: ResponsiveStyleLayer;
  mobile?: ResponsiveStyleLayer;
}

export interface ResponsivePropsSpec {
  tablet?: Record<string, unknown>;
  mobile?: Record<string, unknown>;
}

export interface VisibilitySpec {
  hideDesktop?: boolean;
  hideTablet?: boolean;
  hideMobile?: boolean;
}

export interface BuilderNode {
  id: string;
  type: BuilderNodeType;
  name: string;
  props: Record<string, unknown>;
  responsiveProps?: ResponsivePropsSpec;
  styles: ResponsiveStyleSpec;
  motion?: MotionSpec;
  visibility?: VisibilitySpec;
  locked?: boolean;
  hidden?: boolean;
  children?: BuilderNode[];
}

export const CONTAINER_NODE_TYPES: ReadonlySet<BuilderNodeType> =
  new Set<BuilderNodeType>([
    'section',
    'container',
    'row',
    'column',
    'grid',
    'hw-rack',
  ]);

export function isContainerNodeType(type: BuilderNodeType): boolean {
  return CONTAINER_NODE_TYPES.has(type);
}

export const DEFAULT_MOTION_SPEC: MotionSpec = {
  entrance: 'none',
  exit: 'none',
  hover: 'none',
  loop: 'none',
  durationMs: 550,
  delayMs: 0,
  easing: 'easeOut',
  triggerOnce: true,
  threshold: 0.15,
};

const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const SAFE_PROTOCOL_PATTERN = /^(https?:|mailto:|tel:)/i;
const SAFE_RELATIVE_PATTERN = /^(\/(?!\/)|#|\?)/;

/**
 * Sanitizes URLs used in href, img src, and CSS backgroundImage.
 * Blocks javascript:, vbscript:, data:text/html, data:image/svg+xml, and protocol-relative bypasses.
 */
export function sanitizeBuilderUrl(raw: string | undefined | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Reject ASCII control characters that browsers strip when parsing schemes
  const stripped = trimmed.replace(/[\u0000-\u001F\u007F]+/g, '');
  const lower = stripped.toLowerCase();

  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:') ||
    lower.startsWith('blob:')
  ) {
    return '';
  }

  if (lower.startsWith('data:')) {
    if (lower.startsWith('data:image/svg')) return '';
    return SAFE_DATA_IMAGE_PATTERN.test(stripped) ? stripped : '';
  }

  if (SAFE_RELATIVE_PATTERN.test(stripped)) {
    return stripped;
  }

  if (SAFE_PROTOCOL_PATTERN.test(stripped)) {
    return stripped;
  }

  return '';
}

/**
 * Keeps only safe utility class tokens (letters, digits, -, _, :, /, [, ], ., %).
 */
export function sanitizeCustomClassName(raw: string | undefined | null): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => /^[a-zA-Z0-9_:/\[\].%-]{1,64}$/.test(token))
    .slice(0, 24)
    .join(' ');
}

/**
 * Normalizes a page slug to lowercase kebab-case (max 80 chars, matches Postgres CHECK).
 */
export function sanitizeSlug(raw: string): string {
  const normalized = (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return normalized;
}

export const ALLOWED_IMAGE_MIME_TYPES: ReadonlySet<string> = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

export const MAX_IMAGE_UPLOAD_BYTES = 1.5 * 1024 * 1024; // 1.5 MB
