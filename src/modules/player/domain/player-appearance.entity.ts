import type { PlayerContextMode } from './player-visibility.helpers';

export type PlayerShape = 'full-width' | 'capsule' | 'rounded' | 'square';
export type PlayerLayout =
  | 'classic-3zone'
  | 'centered-deck'
  | 'minimal-strip'
  | 'studio-rack'
  | 'compact-card';
export type PlayerSurfaceStyle =
  | 'hardware'
  | 'frosted'
  | 'dynamic-cover'
  | 'solid-dark'
  | 'cyber-neon'
  | 'minimal-transparent';
export type PlayerButtonStyle =
  | 'keycaps'
  | 'pills'
  | 'square'
  | 'minimal'
  | 'neon-outline';
export type PlayerProgressStyle =
  | 'hw-fader'
  | 'sleek-bar'
  | 'top-edge'
  | 'segmented';
export type PlayerCoverShape = 'rounded' | 'square' | 'circle' | 'vinyl';
export type PlayerVolumeStyle = 'knob' | 'slider' | 'mute-only';
export type PlayerMaxWidth = 'full' | '7xl' | '6xl' | '5xl' | '4xl' | 'compact';
export type PlayerDockAlignment = 'center' | 'left' | 'right';
export type PlayerMinimizedStyle = 'pill' | 'orb' | 'tab';

export type PlayerEntranceAnimation =
  | 'none'
  | 'fadeIn'
  | 'slideUp'
  | 'zoomIn'
  | 'bounceIn'
  | 'elasticPop'
  | 'blurIn'
  | 'flipX';

export type PlayerExitAnimation =
  | 'none'
  | 'fadeOut'
  | 'slideOutDown'
  | 'zoomOut'
  | 'blurOut';

export type PlayerAnimationEasing =
  | 'easeOut'
  | 'spring'
  | 'snappy'
  | 'ease'
  | 'linear';

export type PlayerPresetId =
  | 'analog-synth'
  | 'frosted-capsule'
  | 'dynamic-cover'
  | 'minimal-square'
  | 'cyber-neon'
  | 'compact-card';

export interface PlayerAppearanceConfig {
  shape: PlayerShape;
  layout: PlayerLayout;
  maxWidth: PlayerMaxWidth;
  dockAlignment: PlayerDockAlignment;
  bottomOffsetPx: number;
  surfaceStyle: PlayerSurfaceStyle;
  blurPx: number;
  bgOpacity: number;
  dynamicIntensity: number;
  customBgColor: string;
  accentColor: string;
  useDynamicAccent: boolean;
  buttonStyle: PlayerButtonStyle;
  progressStyle: PlayerProgressStyle;
  coverShape: PlayerCoverShape;
  coverSpinOnPlay: boolean;
  showTopTrim: boolean;
  showScrews: boolean;
  showOledScreen: boolean;
  showStatusLed: boolean;
  showWaveformBars: boolean;
  showGlowBorder: boolean;
  showBpmKey: boolean;
  showVolumeControl: boolean;
  volumeStyle: PlayerVolumeStyle;
  showLoopButton: boolean;
  showLicenseCta: boolean;
  licenseCtaLabel: string;
  showWhatsAppButton: boolean;
  allowMinimize: boolean;
  allowClose: boolean;
  minimizedStyle: PlayerMinimizedStyle;
  enterAnimation: PlayerEntranceAnimation;
  exitAnimation: PlayerExitAnimation;
  animationDurationMs: number;
  animationEasing: PlayerAnimationEasing;
}

export interface CoverPalette {
  primary: string;
  secondary: string;
  glow: string;
  tintBg: string;
}

export interface PlayerPresetMeta {
  id: PlayerPresetId;
  label: string;
  description: string;
  config: Partial<PlayerAppearanceConfig>;
}

export const DEFAULT_PLAYER_APPEARANCE: PlayerAppearanceConfig = {
  shape: 'full-width',
  layout: 'classic-3zone',
  maxWidth: '7xl',
  dockAlignment: 'center',
  bottomOffsetPx: 0,
  surfaceStyle: 'hardware',
  blurPx: 20,
  bgOpacity: 96,
  dynamicIntensity: 70,
  customBgColor: '#0c111a',
  accentColor: '#22d3ee',
  useDynamicAccent: false,
  buttonStyle: 'keycaps',
  progressStyle: 'hw-fader',
  coverShape: 'rounded',
  coverSpinOnPlay: false,
  showTopTrim: true,
  showScrews: false,
  showOledScreen: true,
  showStatusLed: true,
  showWaveformBars: false,
  showGlowBorder: false,
  showBpmKey: true,
  showVolumeControl: true,
  volumeStyle: 'knob',
  showLoopButton: true,
  showLicenseCta: true,
  licenseCtaLabel: 'Licenciar',
  showWhatsAppButton: true,
  allowMinimize: true,
  allowClose: true,
  minimizedStyle: 'pill',
  enterAnimation: 'slideUp',
  exitAnimation: 'slideOutDown',
  animationDurationMs: 320,
  animationEasing: 'easeOut',
};

export const PLAYER_PRESETS: PlayerPresetMeta[] = [
  {
    id: 'analog-synth',
    label: 'Analog Synth',
    description: 'Hardware clásico de estudio con pantalla OLED y keycaps.',
    config: {
      shape: 'full-width',
      layout: 'classic-3zone',
      maxWidth: '7xl',
      dockAlignment: 'center',
      bottomOffsetPx: 0,
      surfaceStyle: 'hardware',
      blurPx: 20,
      bgOpacity: 96,
      buttonStyle: 'keycaps',
      progressStyle: 'hw-fader',
      coverShape: 'rounded',
      coverSpinOnPlay: false,
      showTopTrim: true,
      showScrews: true,
      showOledScreen: true,
      showStatusLed: true,
      showWaveformBars: false,
      showGlowBorder: false,
      useDynamicAccent: false,
      volumeStyle: 'knob',
      minimizedStyle: 'pill',
      enterAnimation: 'slideUp',
      exitAnimation: 'slideOutDown',
    },
  },
  {
    id: 'frosted-capsule',
    label: 'Cápsula Frosted',
    description: 'Isla flotante tipo vidrio esmerilado con botones pill.',
    config: {
      shape: 'capsule',
      layout: 'classic-3zone',
      maxWidth: '6xl',
      dockAlignment: 'center',
      bottomOffsetPx: 16,
      surfaceStyle: 'frosted',
      blurPx: 24,
      bgOpacity: 58,
      buttonStyle: 'pills',
      progressStyle: 'sleek-bar',
      coverShape: 'circle',
      coverSpinOnPlay: true,
      showTopTrim: false,
      showScrews: false,
      showOledScreen: false,
      showStatusLed: true,
      showWaveformBars: true,
      showGlowBorder: false,
      useDynamicAccent: false,
      volumeStyle: 'slider',
      minimizedStyle: 'pill',
      enterAnimation: 'zoomIn',
      exitAnimation: 'fadeOut',
    },
  },
  {
    id: 'dynamic-cover',
    label: 'Cover Dinámico',
    description: 'Toma automáticamente los colores reales de la portada del beat.',
    config: {
      shape: 'rounded',
      layout: 'centered-deck',
      maxWidth: '6xl',
      dockAlignment: 'center',
      bottomOffsetPx: 14,
      surfaceStyle: 'dynamic-cover',
      blurPx: 26,
      bgOpacity: 72,
      dynamicIntensity: 82,
      buttonStyle: 'pills',
      progressStyle: 'top-edge',
      coverShape: 'vinyl',
      coverSpinOnPlay: true,
      showTopTrim: false,
      showScrews: false,
      showOledScreen: false,
      showStatusLed: true,
      showWaveformBars: true,
      showGlowBorder: true,
      useDynamicAccent: true,
      volumeStyle: 'slider',
      minimizedStyle: 'orb',
      enterAnimation: 'blurIn',
      exitAnimation: 'blurOut',
    },
  },
  {
    id: 'minimal-square',
    label: 'Cuadrado Minimal',
    description: 'Bloque arquitectónico recto, limpio y ultra discreto.',
    config: {
      shape: 'square',
      layout: 'minimal-strip',
      maxWidth: 'full',
      dockAlignment: 'center',
      bottomOffsetPx: 0,
      surfaceStyle: 'solid-dark',
      blurPx: 8,
      bgOpacity: 96,
      customBgColor: '#090c12',
      buttonStyle: 'square',
      progressStyle: 'top-edge',
      coverShape: 'square',
      coverSpinOnPlay: false,
      showTopTrim: false,
      showScrews: false,
      showOledScreen: false,
      showStatusLed: false,
      showWaveformBars: false,
      showGlowBorder: false,
      useDynamicAccent: false,
      volumeStyle: 'mute-only',
      minimizedStyle: 'tab',
      enterAnimation: 'fadeIn',
      exitAnimation: 'fadeOut',
    },
  },
  {
    id: 'cyber-neon',
    label: 'Cyber Neón',
    description: 'Estética rack con bordes luminosos, LEDs y barras segmentadas.',
    config: {
      shape: 'rounded',
      layout: 'studio-rack',
      maxWidth: '7xl',
      dockAlignment: 'center',
      bottomOffsetPx: 12,
      surfaceStyle: 'cyber-neon',
      blurPx: 20,
      bgOpacity: 88,
      buttonStyle: 'neon-outline',
      progressStyle: 'segmented',
      coverShape: 'rounded',
      coverSpinOnPlay: false,
      showTopTrim: true,
      showScrews: true,
      showOledScreen: true,
      showStatusLed: true,
      showWaveformBars: true,
      showGlowBorder: true,
      useDynamicAccent: false,
      volumeStyle: 'knob',
      minimizedStyle: 'orb',
      enterAnimation: 'elasticPop',
      exitAnimation: 'zoomOut',
    },
  },
  {
    id: 'compact-card',
    label: 'Tarjeta Compacta',
    description: 'Dock flotante compacto ideal para no invadir la pantalla.',
    config: {
      shape: 'rounded',
      layout: 'compact-card',
      maxWidth: 'compact',
      dockAlignment: 'right',
      bottomOffsetPx: 18,
      surfaceStyle: 'dynamic-cover',
      blurPx: 22,
      bgOpacity: 78,
      dynamicIntensity: 74,
      buttonStyle: 'pills',
      progressStyle: 'sleek-bar',
      coverShape: 'rounded',
      coverSpinOnPlay: false,
      showTopTrim: false,
      showScrews: false,
      showOledScreen: false,
      showStatusLed: true,
      showWaveformBars: true,
      showGlowBorder: true,
      useDynamicAccent: true,
      volumeStyle: 'mute-only',
      minimizedStyle: 'tab',
      enterAnimation: 'bounceIn',
      exitAnimation: 'slideOutDown',
    },
  },
];

const PLAYER_SHAPES: readonly PlayerShape[] = [
  'full-width',
  'capsule',
  'rounded',
  'square',
];
const PLAYER_LAYOUTS: readonly PlayerLayout[] = [
  'classic-3zone',
  'centered-deck',
  'minimal-strip',
  'studio-rack',
  'compact-card',
];
const PLAYER_SURFACES: readonly PlayerSurfaceStyle[] = [
  'hardware',
  'frosted',
  'dynamic-cover',
  'solid-dark',
  'cyber-neon',
  'minimal-transparent',
];
const PLAYER_BUTTONS: readonly PlayerButtonStyle[] = [
  'keycaps',
  'pills',
  'square',
  'minimal',
  'neon-outline',
];
const PLAYER_PROGRESS: readonly PlayerProgressStyle[] = [
  'hw-fader',
  'sleek-bar',
  'top-edge',
  'segmented',
];
const PLAYER_COVER_SHAPES: readonly PlayerCoverShape[] = [
  'rounded',
  'square',
  'circle',
  'vinyl',
];
const PLAYER_VOLUME_STYLES: readonly PlayerVolumeStyle[] = [
  'knob',
  'slider',
  'mute-only',
];
const PLAYER_MAX_WIDTHS: readonly PlayerMaxWidth[] = [
  'full',
  '7xl',
  '6xl',
  '5xl',
  '4xl',
  'compact',
];
const PLAYER_ALIGNMENTS: readonly PlayerDockAlignment[] = [
  'center',
  'left',
  'right',
];
const PLAYER_MINIMIZED_STYLES: readonly PlayerMinimizedStyle[] = [
  'pill',
  'orb',
  'tab',
];
const PLAYER_ENTRANCES: readonly PlayerEntranceAnimation[] = [
  'none',
  'fadeIn',
  'slideUp',
  'zoomIn',
  'bounceIn',
  'elasticPop',
  'blurIn',
  'flipX',
];
const PLAYER_EXITS: readonly PlayerExitAnimation[] = [
  'none',
  'fadeOut',
  'slideOutDown',
  'zoomOut',
  'blurOut',
];
const PLAYER_EASINGS: readonly PlayerAnimationEasing[] = [
  'easeOut',
  'spring',
  'snappy',
  'ease',
  'linear',
];

const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function pickEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  if (typeof value === 'string' && (allowed as readonly string[]).includes(value)) {
    return value as T;
  }
  return fallback;
}

function clampNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.round(value)));
}

function pickBool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_PATTERN.test(value.trim());
}

/**
 * Allows only absolute http/https external links (rejects javascript:, data:, etc.).
 */
export function getSafeExternalHref(
  value: string | null | undefined
): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

/**
 * Allows absolute http/https URLs and same-origin relative paths for media elements.
 */
export function getSafeMediaUrl(
  value: string | null | undefined
): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('//') &&
    !trimmed.startsWith('/\\')
  ) {
    try {
      const parsed = new URL(trimmed, 'https://example.invalid');
      return parsed.origin === 'https://example.invalid' ? trimmed : null;
    } catch {
      return null;
    }
  }
  return getSafeExternalHref(trimmed);
}

function sanitizeHexColor(value: unknown, fallback: string): string {
  if (isValidHexColor(value)) {
    return value.trim().toLowerCase();
  }
  return fallback;
}

function sanitizeLabel(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim().slice(0, 32);
  return trimmed.length > 0 ? trimmed : fallback;
}

export function normalizePlayerAppearance(
  raw: Record<string, unknown> | null | undefined
): PlayerAppearanceConfig {
  const src = raw ?? {};
  const d = DEFAULT_PLAYER_APPEARANCE;

  return {
    shape: pickEnum(src.shape, PLAYER_SHAPES, d.shape),
    layout: pickEnum(src.layout, PLAYER_LAYOUTS, d.layout),
    maxWidth: pickEnum(src.maxWidth, PLAYER_MAX_WIDTHS, d.maxWidth),
    dockAlignment: pickEnum(src.dockAlignment, PLAYER_ALIGNMENTS, d.dockAlignment),
    bottomOffsetPx: clampNumber(src.bottomOffsetPx, 0, 40, d.bottomOffsetPx),
    surfaceStyle: pickEnum(src.surfaceStyle, PLAYER_SURFACES, d.surfaceStyle),
    blurPx: clampNumber(src.blurPx, 0, 32, d.blurPx),
    bgOpacity: clampNumber(src.bgOpacity, 15, 100, d.bgOpacity),
    dynamicIntensity: clampNumber(
      src.dynamicIntensity,
      20,
      100,
      d.dynamicIntensity
    ),
    customBgColor: sanitizeHexColor(src.customBgColor, d.customBgColor),
    accentColor: sanitizeHexColor(src.accentColor, d.accentColor),
    useDynamicAccent: pickBool(src.useDynamicAccent, d.useDynamicAccent),
    buttonStyle: pickEnum(src.buttonStyle, PLAYER_BUTTONS, d.buttonStyle),
    progressStyle: pickEnum(src.progressStyle, PLAYER_PROGRESS, d.progressStyle),
    coverShape: pickEnum(src.coverShape, PLAYER_COVER_SHAPES, d.coverShape),
    coverSpinOnPlay: pickBool(src.coverSpinOnPlay, d.coverSpinOnPlay),
    showTopTrim: pickBool(src.showTopTrim, d.showTopTrim),
    showScrews: pickBool(src.showScrews, d.showScrews),
    showOledScreen: pickBool(src.showOledScreen, d.showOledScreen),
    showStatusLed: pickBool(src.showStatusLed, d.showStatusLed),
    showWaveformBars: pickBool(src.showWaveformBars, d.showWaveformBars),
    showGlowBorder: pickBool(src.showGlowBorder, d.showGlowBorder),
    showBpmKey: pickBool(src.showBpmKey, d.showBpmKey),
    showVolumeControl: pickBool(src.showVolumeControl, d.showVolumeControl),
    volumeStyle: pickEnum(src.volumeStyle, PLAYER_VOLUME_STYLES, d.volumeStyle),
    showLoopButton: pickBool(src.showLoopButton, d.showLoopButton),
    showLicenseCta: pickBool(src.showLicenseCta, d.showLicenseCta),
    licenseCtaLabel: sanitizeLabel(src.licenseCtaLabel, d.licenseCtaLabel),
    showWhatsAppButton: pickBool(src.showWhatsAppButton, d.showWhatsAppButton),
    allowMinimize: pickBool(src.allowMinimize, d.allowMinimize),
    allowClose: pickBool(src.allowClose, d.allowClose),
    minimizedStyle: pickEnum(
      src.minimizedStyle,
      PLAYER_MINIMIZED_STYLES,
      d.minimizedStyle
    ),
    enterAnimation: pickEnum(
      src.enterAnimation,
      PLAYER_ENTRANCES,
      d.enterAnimation
    ),
    exitAnimation: pickEnum(src.exitAnimation, PLAYER_EXITS, d.exitAnimation),
    animationDurationMs: clampNumber(
      src.animationDurationMs,
      150,
      1000,
      d.animationDurationMs
    ),
    animationEasing: pickEnum(
      src.animationEasing,
      PLAYER_EASINGS,
      d.animationEasing
    ),
  };
}

/**
 * Resolves the effective player configuration for the active runtime surface.
 * In `/admin`, minimize and close controls are always forced ON so producers
 * can never lock themselves out of covering UI controls.
 */
export function resolveEffectivePlayerConfig(
  config: PlayerAppearanceConfig | undefined,
  contextMode: PlayerContextMode
): PlayerAppearanceConfig {
  const normalized = normalizePlayerAppearance(
    config as unknown as Record<string, unknown> | undefined
  );
  if (contextMode === 'admin') {
    return {
      ...normalized,
      allowMinimize: true,
      allowClose: true,
    };
  }
  return normalized;
}

export function resolvePlayerEasingCss(easing: PlayerAnimationEasing): string {
  switch (easing) {
    case 'spring':
      return 'cubic-bezier(0.34, 1.56, 0.64, 1)';
    case 'snappy':
      return 'cubic-bezier(0.2, 0.9, 0.3, 1.1)';
    case 'ease':
      return 'ease';
    case 'linear':
      return 'linear';
    case 'easeOut':
    default:
      return 'cubic-bezier(0.16, 1, 0.3, 1)';
  }
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = isValidHexColor(hex) ? hex.trim().slice(1) : '0c111a';
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const r = parseInt(expanded.slice(0, 2), 16);
  const g = parseInt(expanded.slice(2, 4), 16);
  const b = parseInt(expanded.slice(4, 6), 16);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clamped.toFixed(2)})`;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const lig = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) =>
    lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) =>
    Math.round(255 * x)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

export function deriveDeterministicCoverPalette(seed: string): CoverPalette {
  const safeSeed = (seed || 'beatmakerplace').trim().toLowerCase();
  const hue = hashSeed(safeSeed) % 360;
  const secondaryHue = (hue + 48) % 360;
  const primary = hslToHex(hue, 84, 60);
  const secondary = hslToHex(secondaryHue, 78, 54);
  return {
    primary,
    secondary,
    glow: hexToRgba(primary, 0.44),
    tintBg: hslToHex(hue, 40, 10),
  };
}
