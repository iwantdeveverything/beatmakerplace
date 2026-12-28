import { describe, expect, it } from 'vitest';
import {
  sanitizeBuilderUrl,
  sanitizeCustomClassName,
  sanitizeSlug,
} from './builder-node.entity';
import {
  buildGoogleFontsUrl,
  collectFontsFromTree,
} from './fonts-catalog';
import {
  createDefaultNode,
  duplicateNode,
  findNodeById,
  getNodeAncestorPath,
  insertNode,
  moveNode,
  removeNode,
  resetNodeViewportProps,
  syncNodeViewport,
  updateNodeMotion,
  updateNodeProps,
  updateNodeStyle,
} from './tree-operations';
import {
  resolveCascadedStyle,
  resolveNodeProps,
} from './responsive';
import {
  DEFAULT_HEADER_TEMPLATE,
  DEFAULT_HOME_TEMPLATE,
  getHeaderPositionMode,
  getHeaderScrollBehavior,
} from './default-templates';
import { upgradeLegacyHeroNodes } from './hero-preset';
import {
  splitNodeCss,
  splitRackCss,
} from '../components/renderer/style-resolver';

describe('Page Builder Domain Security & Sanitizers', () => {
  it('blocks unsafe URL schemes and SVG data URLs while allowing safe ones', () => {
    expect(sanitizeBuilderUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeBuilderUrl('JaVaScRiPt:alert(1)')).toBe('');
    expect(sanitizeBuilderUrl('vbscript:msgbox(1)')).toBe('');
    expect(sanitizeBuilderUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeBuilderUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe('');
    expect(sanitizeBuilderUrl('//evil.example/a.png')).toBe('');

    expect(sanitizeBuilderUrl('https://cdn.example.com/cover.webp')).toBe(
      'https://cdn.example.com/cover.webp'
    );
    expect(sanitizeBuilderUrl('/licencias')).toBe('/licencias');
    expect(sanitizeBuilderUrl('#catalogo')).toBe('#catalogo');
    expect(sanitizeBuilderUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(sanitizeBuilderUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(
      'data:image/png;base64,iVBORw0KGgo='
    );
  });

  it('normalizes slugs safely', () => {
    expect(sanitizeSlug('Promo Verano 2026!')).toBe('promo-verano-2026');
    expect(sanitizeSlug('  ---beats_en_vivo---  ')).toBe('beats-en-vivo');
  });

  it('filters invalid characters from customClassName', () => {
    expect(sanitizeCustomClassName('p-4 hover:opacity-80 " onclick=alert(1)')).toBe(
      'p-4 hover:opacity-80'
    );
  });
});

describe('Page Builder Fonts Catalog', () => {
  it('collects non-system Google Fonts and builds CSS2 URL', () => {
    const root = createDefaultNode('container', () => 'root');
    const h = createDefaultNode('heading', () => 'h1');
    h.styles.desktop = { fontFamily: 'Syne' };
    const p = createDefaultNode('text', () => 'p1');
    p.styles.desktop = { fontFamily: 'Geist' }; // system font ignored
    const t = createDefaultNode('text', () => 'p2');
    t.styles.mobile = { fontFamily: 'Orbitron' };

    let tree = insertNode(root, 'root', h);
    tree = insertNode(tree, 'root', p);
    tree = insertNode(tree, 'root', t);

    const fonts = collectFontsFromTree(tree);
    expect(fonts).toEqual(['Orbitron', 'Syne']);
    const url = buildGoogleFontsUrl(fonts);
    expect(url).toContain('family=Orbitron:wght@');
    expect(url).toContain('family=Syne:wght@');
    expect(buildGoogleFontsUrl(['Geist'])).toBeNull();
  });
});

describe('Page Builder Immutable Tree Operations', () => {
  it('inserts, updates, duplicates, moves, prevents cycles, and removes nodes', () => {
    let seq = 0;
    const idGen = () => `id-${++seq}`;
    const root = createDefaultNode('section', idGen); // id-1
    const row = createDefaultNode('row', idGen); // id-2
    const col = createDefaultNode('column', idGen); // id-3
    const heading = createDefaultNode('heading', idGen); // id-4

    let tree = insertNode(root, 'id-1', row);
    tree = insertNode(tree, 'id-2', col);
    tree = insertNode(tree, 'id-3', heading);

    expect(findNodeById(tree, 'id-4')?.type).toBe('heading');

    // Prevent moving ancestor row into its own descendant col
    const cycleAttempt = moveNode(tree, 'id-2', 'id-3', 0);
    expect(cycleAttempt).toBe(tree);

    // Update props, style, motion
    tree = updateNodeProps(tree, 'id-4', { text: 'Hola Estudio' });
    tree = updateNodeStyle(tree, 'id-4', 'mobile', { fontSize: '24px' });
    tree = updateNodeMotion(tree, 'id-4', {
      entrance: 'slideUp',
      exit: 'fadeOut',
      hover: 'glowCyan',
      loop: 'none',
      durationMs: 600,
      delayMs: 100,
      easing: 'spring',
      triggerOnce: true,
      threshold: 0.2,
    });
    expect(findNodeById(tree, 'id-4')?.props.text).toBe('Hola Estudio');
    expect(findNodeById(tree, 'id-4')?.styles.mobile?.fontSize).toBe('24px');
    expect(findNodeById(tree, 'id-4')?.motion?.entrance).toBe('slideUp');

    // Duplicate heading
    const dup = duplicateNode(tree, 'id-4', idGen);
    expect(dup.newNodeId).toBe('id-5');
    expect(findNodeById(dup.tree, 'id-3')?.children?.length).toBe(2);

    // Remove duplicate
    const removed = removeNode(dup.tree, 'id-5');
    expect(findNodeById(removed, 'id-3')?.children?.length).toBe(1);
  });
});

describe('Modular Editable Hero & Flex Wrapper Style Splitting', () => {
  it('uses an editable atomic Hero tree in DEFAULT_HOME_TEMPLATE', () => {
    const heroSection = DEFAULT_HOME_TEMPLATE.draftTree.children?.[0];
    expect(heroSection?.type).toBe('section');
    const rack = heroSection?.children?.[0];
    expect(rack?.type).toBe('hw-rack');
    const row = rack?.children?.[0];
    expect(row?.type).toBe('row');
    expect(row?.children?.length).toBe(2);

    const leftCol = row?.children?.[0];
    const rightCol = row?.children?.[1];
    expect(leftCol?.children?.map((c) => c.type)).toEqual([
      'badge',
      'heading',
      'text',
      'bm-search-filters',
    ]);
    expect(rightCol?.children?.map((c) => c.type)).toEqual(['bm-vu-monitor']);
  });

  it('upgrades legacy bm-hero nodes into editable trees and respects showVuMeters=false', () => {
    const legacy = {
      id: 'legacy-root',
      type: 'container' as const,
      name: 'Root',
      props: {},
      styles: { desktop: {} },
      children: [
        {
          id: 'tpl-home-hero',
          type: 'bm-hero' as const,
          name: 'Legacy Hero',
          props: {
            showSearch: true,
            showGenres: false,
            showTempo: true,
            showVuMeters: false,
          },
          styles: { desktop: { width: '100%' } },
          locked: true,
        },
      ],
    };

    const upgraded = upgradeLegacyHeroNodes(legacy);
    const heroSection = upgraded.children?.[0];
    expect(heroSection?.type).toBe('section');
    expect(heroSection?.locked).toBe(true);
    const row = heroSection?.children?.[0]?.children?.[0];
    expect(row?.children?.length).toBe(1);
    const filters = row?.children?.[0]?.children?.find(
      (c) => c.type === 'bm-search-filters'
    );
    expect(filters?.props.showGenres).toBe(false);
    expect(filters?.props.showTempo).toBe(true);
  });

  it('creates an editable container tree when inserting bm-hero', () => {
    let seq = 0;
    const node = createDefaultNode('bm-hero', () => `h-${++seq}`);
    expect(node.type).toBe('section');
    expect(node.children?.[0]?.type).toBe('hw-rack');
  });

  it('splits outer wrapper flex/margin/width CSS from inner layout and HwRack shell CSS', () => {
    const { outerCss, innerCss } = splitNodeCss({
      flex: '1.35 1 0%',
      width: '100%',
      marginLeft: 'auto',
      display: 'flex',
      flexDirection: 'row',
      gap: '24px',
      paddingTop: '32px',
      backgroundColor: '#111621',
      borderRadius: '16px',
    });

    expect(outerCss).toEqual({
      flex: '1.35 1 0%',
      minWidth: '0px',
      width: '100%',
      marginLeft: 'auto',
    });
    expect(innerCss.flex).toBeUndefined();
    expect(innerCss.display).toBe('flex');
    expect(innerCss.paddingTop).toBe('32px');

    const { shellCss, contentCss } = splitRackCss(innerCss);
    expect(shellCss).toEqual({
      backgroundColor: '#111621',
      borderRadius: '16px',
    });
    expect(contentCss).toEqual({
      display: 'flex',
      flexDirection: 'row',
      gap: '24px',
      paddingTop: '32px',
    });
  });

  it('isolates edits in current scope, propagates in all scope, and supports responsive props & sync', () => {
    const root = createDefaultNode('container', () => 'root');
    const h = createDefaultNode('heading', () => 'h1');
    h.props = { text: 'Título Base', tag: 'h1' };
    h.styles = { desktop: { fontSize: '48px', color: '#eef4ff' } };
    root.children = [h];

    // 1. Editing Desktop in 'current' scope must NOT alter Tablet or Mobile (existing or unset keys)
    let tree = updateNodeStyle(
      root,
      'h1',
      'desktop',
      { fontSize: '60px', backgroundColor: '#111621' },
      'current'
    );
    const afterDesk = findNodeById(tree, 'h1')!;
    expect(resolveCascadedStyle(afterDesk.styles, 'desktop').fontSize).toBe('60px');
    expect(resolveCascadedStyle(afterDesk.styles, 'desktop').backgroundColor).toBe('#111621');
    expect(resolveCascadedStyle(afterDesk.styles, 'tablet').fontSize).toBe('48px');
    expect(resolveCascadedStyle(afterDesk.styles, 'tablet').backgroundColor).toBeUndefined();
    expect(resolveCascadedStyle(afterDesk.styles, 'mobile').fontSize).toBe('48px');
    expect(resolveCascadedStyle(afterDesk.styles, 'mobile').backgroundColor).toBeUndefined();

    // 2. Editing Mobile in 'all' scope propagates to Desktop, Tablet, and Mobile and clears stale overrides
    tree = updateNodeStyle(tree, 'h1', 'mobile', { fontSize: '36px' }, 'all');
    const afterAllStyle = findNodeById(tree, 'h1')!;
    expect(resolveCascadedStyle(afterAllStyle.styles, 'desktop').fontSize).toBe('36px');
    expect(resolveCascadedStyle(afterAllStyle.styles, 'tablet').fontSize).toBe('36px');
    expect(resolveCascadedStyle(afterAllStyle.styles, 'mobile').fontSize).toBe('36px');

    // 3. Responsive text/props overrides per device
    tree = updateNodeProps(tree, 'h1', { text: 'Título Móvil' }, 'mobile', 'current');
    tree = updateNodeProps(tree, 'h1', { text: 'Título Desktop Pro' }, 'desktop', 'current');
    const afterProps = findNodeById(tree, 'h1')!;
    expect(resolveNodeProps(afterProps, 'desktop').text).toBe('Título Desktop Pro');
    expect(resolveNodeProps(afterProps, 'tablet').text).toBe('Título Base');
    expect(resolveNodeProps(afterProps, 'mobile').text).toBe('Título Móvil');

    // 4. Editing props in Mobile with 'all' scope updates every viewport
    tree = updateNodeProps(tree, 'h1', { text: 'Título Global' }, 'mobile', 'all');
    const afterAllProps = findNodeById(tree, 'h1')!;
    expect(resolveNodeProps(afterAllProps, 'desktop').text).toBe('Título Global');
    expect(resolveNodeProps(afterAllProps, 'tablet').text).toBe('Título Global');
    expect(resolveNodeProps(afterAllProps, 'mobile').text).toBe('Título Global');

    // 5. Reset mobile props override & sync mobile -> all
    tree = updateNodeProps(tree, 'h1', { text: 'Solo Celular' }, 'mobile', 'current');
    tree = updateNodeStyle(tree, 'h1', 'mobile', { color: '#22d3ee' }, 'current');
    tree = syncNodeViewport(tree, 'h1', 'mobile', ['desktop', 'tablet', 'mobile'], 'both');
    const synced = findNodeById(tree, 'h1')!;
    expect(resolveNodeProps(synced, 'desktop').text).toBe('Solo Celular');
    expect(resolveCascadedStyle(synced.styles, 'desktop').color).toBe('#22d3ee');

    tree = updateNodeProps(tree, 'h1', { text: 'Temporal' }, 'tablet', 'current');
    tree = resetNodeViewportProps(tree, 'h1', 'tablet');
    expect(resolveNodeProps(findNodeById(tree, 'h1')!, 'tablet').text).toBe('Solo Celular');
  });

  it('resolves Header positionMode across presets and responsive overrides', () => {
    expect(DEFAULT_HEADER_TEMPLATE.draftTree.props.variant).toBe('classic');
    expect(DEFAULT_HEADER_TEMPLATE.draftTree.props.positionMode).toBe('sticky');
    expect(getHeaderPositionMode(DEFAULT_HEADER_TEMPLATE.draftTree, 'desktop')).toBe('sticky');

    const withOverlay = updateNodeProps(
      DEFAULT_HEADER_TEMPLATE.draftTree,
      DEFAULT_HEADER_TEMPLATE.draftTree.id,
      { positionMode: 'overlay' },
      'desktop',
      'cascade'
    );
    expect(getHeaderPositionMode(withOverlay, 'desktop')).toBe('overlay');

    const withMobileStatic = updateNodeProps(
      withOverlay,
      withOverlay.id,
      { positionMode: 'static' },
      'mobile',
      'current'
    );
    expect(getHeaderPositionMode(withMobileStatic, 'desktop')).toBe('overlay');
    expect(getHeaderPositionMode(withMobileStatic, 'mobile')).toBe('static');

    const withAutoHide = updateNodeProps(
      DEFAULT_HEADER_TEMPLATE.draftTree,
      DEFAULT_HEADER_TEMPLATE.draftTree.id,
      { variant: 'floating', heightPx: 70, positionMode: 'sticky', hideOnScroll: true },
      'desktop',
      'cascade'
    );
    expect(getHeaderScrollBehavior(withAutoHide, 'desktop')).toEqual({
      positionMode: 'sticky',
      hideOnScroll: true,
      heightPx: 84,
    });

    const staticAutoHide = updateNodeProps(
      withAutoHide,
      withAutoHide.id,
      { positionMode: 'static' },
      'desktop',
      'cascade'
    );
    expect(getHeaderScrollBehavior(staticAutoHide, 'desktop').hideOnScroll).toBe(false);
  });
});

describe('Ancestor Breadcrumb Path Helper', () => {
  it('returns the path from root to targetId and empty array when missing', () => {
    const root = createDefaultNode('section', () => 'root');
    const row = createDefaultNode('row', () => 'row');
    const heading = createDefaultNode('heading', () => 'heading');

    let tree = insertNode(root, 'root', row);
    tree = insertNode(tree, 'row', heading);

    const path = getNodeAncestorPath(tree, 'heading');
    expect(path.map((n) => n.id)).toEqual(['root', 'row', 'heading']);
    expect(getNodeAncestorPath(tree, 'root').map((n) => n.id)).toEqual(['root']);
    expect(getNodeAncestorPath(tree, 'missing-id')).toEqual([]);
  });
});
