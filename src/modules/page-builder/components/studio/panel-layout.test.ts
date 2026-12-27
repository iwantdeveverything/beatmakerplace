import { describe, expect, it } from 'vitest';
import {
  PANEL_BOUNDS,
  clampBubblePos,
  clampDockedWidth,
  clampFloatingRect,
  createDefaultPanelsLayout,
  parseStoredPanelsLayout,
} from './panel-layout';

describe('Studio Panel Layout Utilities', () => {
  it('clamps docked panel widths within min/max bounds', () => {
    expect(clampDockedWidth('left', 100)).toBe(PANEL_BOUNDS.left.min);
    expect(clampDockedWidth('left', 999)).toBe(PANEL_BOUNDS.left.max);
    expect(clampDockedWidth('left', 340)).toBe(340);

    expect(clampDockedWidth('right', 120)).toBe(PANEL_BOUNDS.right.min);
    expect(clampDockedWidth('right', 900)).toBe(PANEL_BOUNDS.right.max);
    expect(clampDockedWidth('right', 420)).toBe(420);
  });

  it('clamps floating panel rects so titlebar stays reachable after viewport shrink', () => {
    const clamped = clampFloatingRect(
      { x: 2000, y: 10, width: 900, height: 1200 },
      1024,
      700
    );
    expect(clamped.y).toBe(PANEL_BOUNDS.float.topBarHeight);
    expect(clamped.width).toBe(PANEL_BOUNDS.float.maxWidth);
    expect(clamped.height).toBeLessThanOrEqual(700 - PANEL_BOUNDS.float.topBarHeight - 12);
    expect(clamped.x).toBeLessThanOrEqual(1024 - 120);

    const negX = clampFloatingRect(
      { x: -1000, y: 100, width: 300, height: 400 },
      1024,
      700
    );
    // At least 120px remains visible
    expect(negX.x + negX.width).toBeGreaterThanOrEqual(120);
  });

  it('returns default layout for null or malformed JSON', () => {
    const expected = createDefaultPanelsLayout(1440, 900);
    expect(parseStoredPanelsLayout(null, 1440, 900)).toEqual(expected);
    expect(parseStoredPanelsLayout('{not-json', 1440, 900)).toEqual(expected);
  });

  it('restores valid stored modes and clamps out-of-bounds values', () => {
    const raw = JSON.stringify({
      left: {
        mode: 'floating',
        dockedWidth: 50,
        floatRect: { x: 40, y: 100, width: 320, height: 500 },
      },
      right: {
        mode: 'hidden',
        dockedWidth: 460,
        floatRect: { x: 900, y: 0, width: 360, height: 520 },
      },
    });
    const parsed = parseStoredPanelsLayout(raw, 1280, 720);
    expect(parsed.left.mode).toBe('floating');
    expect(parsed.left.dockedWidth).toBe(PANEL_BOUNDS.left.min);
    expect(parsed.left.floatRect.x).toBe(40);
    expect(parsed.right.mode).toBe('hidden');
    expect(parsed.right.dockedWidth).toBe(460);
    expect(parsed.right.floatRect.y).toBe(PANEL_BOUNDS.float.topBarHeight);
    expect(parsed.left.previousMode).toBe('floating');
    expect(parsed.right.previousMode).toBe('docked');
  });

  it('clamps floating bubble positions within viewport safe bounds', () => {
    expect(clampBubblePos({ x: -50, y: 10 }, 1024, 700)).toEqual({
      x: PANEL_BOUNDS.bubble.marginX,
      y: PANEL_BOUNDS.bubble.minY,
    });
    expect(clampBubblePos({ x: 2000, y: 2000 }, 1024, 700)).toEqual({
      x: 1024 - 56,
      y: 700 - 56,
    });
    expect(clampBubblePos({ x: 300, y: 250 }, 1024, 700)).toEqual({
      x: 300,
      y: 250,
    });
  });

  it('persists and clamps previousMode and bubblePos backwards-compatibly', () => {
    const raw = JSON.stringify({
      left: {
        mode: 'hidden',
        previousMode: 'floating',
        dockedWidth: 280,
        floatRect: { x: 40, y: 100, width: 320, height: 500 },
        bubblePos: { x: 5000, y: 20 },
      },
      right: {
        mode: 'docked',
        dockedWidth: 340,
        floatRect: { x: 800, y: 80, width: 340, height: 500 },
      },
    });
    const parsed = parseStoredPanelsLayout(raw, 1024, 700);
    expect(parsed.left.previousMode).toBe('floating');
    expect(parsed.left.bubblePos).toEqual({
      x: 1024 - 56,
      y: PANEL_BOUNDS.bubble.minY,
    });
    expect(parsed.right.previousMode).toBe('docked');
    expect(parsed.right.bubblePos).toEqual(
      clampBubblePos({ x: 1024 - 64, y: 700 - 80 }, 1024, 700)
    );
  });
});
