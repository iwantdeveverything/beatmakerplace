import type { BuilderNode } from './builder-node.entity';

export type FontCategory = 'sans' | 'display' | 'mono' | 'serif';

export interface FontCatalogEntry {
  family: string;
  label: string;
  category: FontCategory;
  weights: number[];
  cssStack: string;
  isSystemLoaded?: boolean;
}

export const FONTS_CATALOG: FontCatalogEntry[] = [
  {
    family: 'Geist',
    label: 'Geist (Sistema)',
    category: 'sans',
    weights: [400, 500, 600, 700, 800, 900],
    cssStack: 'var(--font-geist-sans), "Geist", system-ui, sans-serif',
    isSystemLoaded: true,
  },
  {
    family: 'Geist Mono',
    label: 'Geist Mono (Sistema)',
    category: 'mono',
    weights: [400, 500, 600, 700],
    cssStack: 'var(--font-geist-mono), "Geist Mono", ui-monospace, monospace',
    isSystemLoaded: true,
  },
  {
    family: 'Syne',
    label: 'Syne (Display Futurista)',
    category: 'display',
    weights: [500, 600, 700, 800],
    cssStack: '"Syne", system-ui, sans-serif',
  },
  {
    family: 'Space Grotesk',
    label: 'Space Grotesk',
    category: 'display',
    weights: [400, 500, 600, 700],
    cssStack: '"Space Grotesk", system-ui, sans-serif',
  },
  {
    family: 'Inter',
    label: 'Inter',
    category: 'sans',
    weights: [400, 500, 600, 700, 800, 900],
    cssStack: '"Inter", system-ui, sans-serif',
  },
  {
    family: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans',
    category: 'sans',
    weights: [400, 500, 600, 700, 800],
    cssStack: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  {
    family: 'JetBrains Mono',
    label: 'JetBrains Mono',
    category: 'mono',
    weights: [400, 500, 600, 700],
    cssStack: '"JetBrains Mono", ui-monospace, monospace',
  },
  {
    family: 'Outfit',
    label: 'Outfit',
    category: 'sans',
    weights: [400, 500, 600, 700, 800, 900],
    cssStack: '"Outfit", system-ui, sans-serif',
  },
  {
    family: 'Sora',
    label: 'Sora',
    category: 'display',
    weights: [400, 500, 600, 700, 800],
    cssStack: '"Sora", system-ui, sans-serif',
  },
  {
    family: 'Bebas Neue',
    label: 'Bebas Neue (Impacto)',
    category: 'display',
    weights: [400],
    cssStack: '"Bebas Neue", system-ui, sans-serif',
  },
  {
    family: 'Playfair Display',
    label: 'Playfair Display (Serif)',
    category: 'serif',
    weights: [400, 600, 700, 800, 900],
    cssStack: '"Playfair Display", Georgia, serif',
  },
  {
    family: 'Montserrat',
    label: 'Montserrat',
    category: 'sans',
    weights: [400, 500, 600, 700, 800, 900],
    cssStack: '"Montserrat", system-ui, sans-serif',
  },
  {
    family: 'Orbitron',
    label: 'Orbitron (Synth Sci-Fi)',
    category: 'display',
    weights: [400, 600, 700, 800, 900],
    cssStack: '"Orbitron", system-ui, sans-serif',
  },
  {
    family: 'Anton',
    label: 'Anton (Poster)',
    category: 'display',
    weights: [400],
    cssStack: '"Anton", system-ui, sans-serif',
  },
  {
    family: 'DM Sans',
    label: 'DM Sans',
    category: 'sans',
    weights: [400, 500, 600, 700],
    cssStack: '"DM Sans", system-ui, sans-serif',
  },
  {
    family: 'Poppins',
    label: 'Poppins',
    category: 'sans',
    weights: [400, 500, 600, 700, 800],
    cssStack: '"Poppins", system-ui, sans-serif',
  },
];

const FONT_MAP = new Map<string, FontCatalogEntry>(
  FONTS_CATALOG.map((entry) => [entry.family, entry])
);

export const ALL_EXTERNAL_FONT_FAMILIES: string[] = FONTS_CATALOG.filter(
  (entry) => !entry.isSystemLoaded
).map((entry) => entry.family);

export function getFontEntry(family: string | undefined): FontCatalogEntry | undefined {
  if (!family) return undefined;
  return FONT_MAP.get(family);
}

export function resolveFontCssStack(family: string | undefined): string | undefined {
  if (!family) return undefined;
  const entry = FONT_MAP.get(family);
  return entry ? entry.cssStack : undefined;
}

/**
 * Traverses a BuilderNode tree and collects every distinct Google Font family referenced.
 */
export function collectFontsFromTree(root: BuilderNode): string[] {
  const fonts = new Set<string>();

  const walk = (node: BuilderNode) => {
    const viewports = [
      node.styles?.desktop,
      node.styles?.tablet,
      node.styles?.mobile,
    ];
    for (const style of viewports) {
      if (typeof style?.fontFamily === 'string' && FONT_MAP.has(style.fontFamily)) {
        const entry = FONT_MAP.get(style.fontFamily);
        if (entry && !entry.isSystemLoaded) {
          fonts.add(entry.family);
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        walk(child);
      }
    }
  };

  walk(root);
  return Array.from(fonts).sort();
}

/**
 * Builds a Google Fonts CSS2 stylesheet URL for a single font family.
 * Returns null if the family is unknown or already system-loaded.
 */
export function buildSingleGoogleFontUrl(family: string): string | null {
  const entry = FONT_MAP.get(family);
  if (!entry || entry.isSystemLoaded) return null;
  const encodedFamily = entry.family.replace(/\s+/g, '+');
  const weightList = Array.from(new Set(entry.weights))
    .sort((a, b) => a - b)
    .join(';');
  return `https://fonts.googleapis.com/css2?family=${encodedFamily}:wght@${weightList}&display=swap`;
}

/**
 * Builds a single Google Fonts CSS2 stylesheet URL for the given families.
 * Returns null if no external fonts are required.
 */
export function buildGoogleFontsUrl(families: string[]): string | null {
  const specs: string[] = [];
  for (const raw of families) {
    const entry = FONT_MAP.get(raw);
    if (!entry || entry.isSystemLoaded) continue;
    const encodedFamily = entry.family.replace(/\s+/g, '+');
    const weightList = Array.from(new Set(entry.weights))
      .sort((a, b) => a - b)
      .join(';');
    specs.push(`family=${encodedFamily}:wght@${weightList}`);
  }

  if (specs.length === 0) return null;
  return `https://fonts.googleapis.com/css2?${specs.join('&')}&display=swap`;
}
