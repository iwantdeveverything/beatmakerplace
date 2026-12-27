import { describe, expect, it } from 'vitest';
import {
  getMinimizedPlayerPositionClass,
  getPlayerBarPositionClass,
  shouldShowExpandedBottomPlayerOffset,
} from './player-visibility.helpers';

describe('player-visibility helpers', () => {
  it('places player bar below modals/sidebars (z-30) and offsets inside admin sidebar on lg+', () => {
    const adminClass = getPlayerBarPositionClass('admin');
    expect(adminClass).toContain('z-30');
    expect(adminClass).toContain('lg:left-64');
    expect(adminClass).not.toContain('z-50');
  });

  it('keeps storefront player bar at z-30 across full width', () => {
    const storefrontClass = getPlayerBarPositionClass('storefront');
    expect(storefrontClass).toContain('z-30');
    expect(storefrontClass).toContain('left-0');
    expect(storefrontClass).toContain('right-0');
    expect(storefrontClass).not.toContain('lg:left-64');
  });

  it('renders minimized player pill at z-30 bottom-right outside editor', () => {
    expect(getMinimizedPlayerPositionClass('storefront')).toContain('z-30');
    expect(getMinimizedPlayerPositionClass('admin')).toContain('z-30');
    expect(getMinimizedPlayerPositionClass('editor')).toContain('relative');
  });

  it('computes admin bottom padding offset only when beat is active and expanded', () => {
    expect(shouldShowExpandedBottomPlayerOffset(true, false)).toBe(true);
    expect(shouldShowExpandedBottomPlayerOffset(true, true)).toBe(false);
    expect(shouldShowExpandedBottomPlayerOffset(false, false)).toBe(false);
    expect(shouldShowExpandedBottomPlayerOffset(false, true)).toBe(false);
  });
});
