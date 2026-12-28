import { describe, expect, it } from 'vitest';
import {
  STUDIO_PRESET_WIDTHS,
  VIEWPORT_BREAKPOINTS,
  getViewportFromWidth,
} from './viewport-breakpoints';

describe('viewport-breakpoints domain', () => {
  it('classifies widths into canonical mobile, tablet, and desktop modes', () => {
    expect(getViewportFromWidth(320)).toBe('mobile');
    expect(getViewportFromWidth(390)).toBe('mobile');
    expect(getViewportFromWidth(VIEWPORT_BREAKPOINTS.sm - 1)).toBe('mobile');

    expect(getViewportFromWidth(VIEWPORT_BREAKPOINTS.sm)).toBe('tablet');
    expect(getViewportFromWidth(VIEWPORT_BREAKPOINTS.md)).toBe('tablet');
    expect(getViewportFromWidth(VIEWPORT_BREAKPOINTS.lg - 1)).toBe('tablet');

    expect(getViewportFromWidth(VIEWPORT_BREAKPOINTS.lg)).toBe('desktop');
    expect(getViewportFromWidth(VIEWPORT_BREAKPOINTS.xl)).toBe('desktop');
    expect(getViewportFromWidth(1440)).toBe('desktop');
  });

  it('maps Studio preset widths back to their matching viewport mode', () => {
    expect(getViewportFromWidth(STUDIO_PRESET_WIDTHS.mobile)).toBe('mobile');
    expect(getViewportFromWidth(STUDIO_PRESET_WIDTHS.tablet)).toBe('tablet');
    expect(getViewportFromWidth(STUDIO_PRESET_WIDTHS.desktop)).toBe('desktop');
  });
});
