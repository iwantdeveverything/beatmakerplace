import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PLAYER_APPEARANCE,
} from '../../player/domain/player-appearance.entity';
import type { BuilderNode } from './builder-node.entity';
import {
  DEFAULT_BUILDER_PAGES,
  DEFAULT_PLAYER_TEMPLATE,
  getPlayerAppearanceFromTree,
} from './default-templates';

describe('getPlayerAppearanceFromTree', () => {
  it('includes the global player template in DEFAULT_BUILDER_PAGES', () => {
    const found = DEFAULT_BUILDER_PAGES.find((p) => p.slug === 'player');
    expect(found).toBeDefined();
    expect(found?.kind).toBe('global-part');
    expect(found?.draftTree.type).toBe('bm-player');
    expect(DEFAULT_PLAYER_TEMPLATE.status).toBe('published');
  });

  it('falls back to DEFAULT_PLAYER_APPEARANCE when tree is null or lacks bm-player', () => {
    expect(getPlayerAppearanceFromTree(null)).toEqual(DEFAULT_PLAYER_APPEARANCE);
    expect(
      getPlayerAppearanceFromTree({
        id: 'empty',
        type: 'container',
        name: 'Empty',
        props: {},
        styles: { desktop: {} },
      })
    ).toEqual(DEFAULT_PLAYER_APPEARANCE);
  });

  it('resolves responsive viewport overrides for desktop vs mobile', () => {
    const tree: BuilderNode = {
      id: 'player-root',
      type: 'bm-player',
      name: 'Player',
      props: {
        shape: 'capsule',
        surfaceStyle: 'frosted',
        bottomOffsetPx: 16,
      },
      responsiveProps: {
        mobile: {
          shape: 'full-width',
          bottomOffsetPx: 0,
        },
      },
      styles: { desktop: { width: '100%' } },
    };

    const desktop = getPlayerAppearanceFromTree(tree, 'desktop');
    expect(desktop.shape).toBe('capsule');
    expect(desktop.surfaceStyle).toBe('frosted');
    expect(desktop.bottomOffsetPx).toBe(16);

    const mobile = getPlayerAppearanceFromTree(tree, 'mobile');
    expect(mobile.shape).toBe('full-width');
    expect(mobile.surfaceStyle).toBe('frosted');
    expect(mobile.bottomOffsetPx).toBe(0);
  });
});
