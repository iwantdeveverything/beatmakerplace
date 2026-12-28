import { describe, expect, it } from 'vitest';
import {
  ALL_EXTERNAL_FONT_FAMILIES,
  FONTS_CATALOG,
  buildGoogleFontsUrl,
  buildSingleGoogleFontUrl,
  collectFontsFromTree,
  resolveFontCssStack,
} from './fonts-catalog';
import { createDefaultNode, insertNode } from './tree-operations';

describe('Fonts Catalog Engine', () => {
  it('lists all non-system external font families', () => {
    const systemCount = FONTS_CATALOG.filter((f) => f.isSystemLoaded).length;
    expect(ALL_EXTERNAL_FONT_FAMILIES.length).toBe(
      FONTS_CATALOG.length - systemCount
    );
    expect(ALL_EXTERNAL_FONT_FAMILIES).not.toContain('Geist');
    expect(ALL_EXTERNAL_FONT_FAMILIES).not.toContain('Geist Mono');
    expect(ALL_EXTERNAL_FONT_FAMILIES).toContain('Syne');
    expect(ALL_EXTERNAL_FONT_FAMILIES).toContain('Space Grotesk');
  });

  it('builds single Google Fonts CSS2 URL for external families and null for system/unknown', () => {
    expect(buildSingleGoogleFontUrl('Geist')).toBeNull();
    expect(buildSingleGoogleFontUrl('Geist Mono')).toBeNull();
    expect(buildSingleGoogleFontUrl('Unknown Font')).toBeNull();

    const url = buildSingleGoogleFontUrl('Space Grotesk');
    expect(url).toBe(
      'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap'
    );
  });

  it('builds combined Google Fonts CSS2 URL and resolves CSS font stacks', () => {
    expect(buildGoogleFontsUrl(['Geist'])).toBeNull();
    const combined = buildGoogleFontsUrl(['Syne', 'Orbitron', 'Geist']);
    expect(combined).toContain('family=Syne:wght@');
    expect(combined).toContain('family=Orbitron:wght@');
    expect(combined).not.toContain('Geist');

    expect(resolveFontCssStack('Syne')).toBe('"Syne", system-ui, sans-serif');
    expect(resolveFontCssStack('Geist')).toContain('--font-geist-sans');
    expect(resolveFontCssStack('NotInCatalog')).toBeUndefined();
  });

  it('collects external fonts across nested nodes and viewports', () => {
    const root = createDefaultNode('container', () => 'root');
    const heading = createDefaultNode('heading', () => 'h');
    heading.styles.desktop = { fontFamily: 'Anton' };
    const text = createDefaultNode('text', () => 't');
    text.styles.tablet = { fontFamily: 'Poppins' };
    const sys = createDefaultNode('text', () => 's');
    sys.styles.mobile = { fontFamily: 'Geist Mono' };

    let tree = insertNode(root, 'root', heading);
    tree = insertNode(tree, 'root', text);
    tree = insertNode(tree, 'root', sys);

    expect(collectFontsFromTree(tree)).toEqual(['Anton', 'Poppins']);
  });
});
