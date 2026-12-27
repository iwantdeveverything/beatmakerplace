export type PanelSide = 'left' | 'right';
export type PanelMode = 'docked' | 'floating' | 'hidden';
export type RestorablePanelMode = 'docked' | 'floating';
export type CanvasZoom = 'auto' | '100' | '75' | '50';

export interface BubblePos {
  x: number;
  y: number;
}

export interface FloatingRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StudioPanelState {
  mode: PanelMode;
  previousMode: RestorablePanelMode;
  dockedWidth: number;
  floatRect: FloatingRect;
  bubblePos: BubblePos;
}

export interface StudioPanelsLayout {
  left: StudioPanelState;
  right: StudioPanelState;
}

export const STUDIO_PANELS_STORAGE_KEY = 'beatmakerplace_studio_panels_v1';

export const PANEL_BOUNDS = {
  left: { min: 220, max: 520, default: 280 },
  right: { min: 260, max: 600, default: 340 },
  float: { minWidth: 240, maxWidth: 640, minHeight: 280, topBarHeight: 56 },
  bubble: { size: 48, marginX: 8, minY: 56, marginBottom: 8 },
} as const;

export function clampDockedWidth(side: PanelSide, width: number): number {
  const bounds = PANEL_BOUNDS[side];
  if (!Number.isFinite(width)) return bounds.default;
  return Math.round(Math.max(bounds.min, Math.min(bounds.max, width)));
}

export function clampFloatingRect(
  rect: FloatingRect,
  viewportW: number,
  viewportH: number
): FloatingRect {
  const safeW = Number.isFinite(viewportW) && viewportW > 0 ? viewportW : 1280;
  const safeH = Number.isFinite(viewportH) && viewportH > 0 ? viewportH : 800;

  const maxAllowedW = Math.min(PANEL_BOUNDS.float.maxWidth, Math.max(PANEL_BOUNDS.float.minWidth, safeW - 24));
  const width = Math.round(
    Math.max(PANEL_BOUNDS.float.minWidth, Math.min(maxAllowedW, Number.isFinite(rect.width) ? rect.width : 320))
  );

  const minY = PANEL_BOUNDS.float.topBarHeight;
  const availableH = Math.max(PANEL_BOUNDS.float.minHeight, safeH - minY - 12);
  const height = Math.round(
    Math.max(PANEL_BOUNDS.float.minHeight, Math.min(availableH, Number.isFinite(rect.height) ? rect.height : 560))
  );

  // Keep at least 120px of the panel horizontally visible inside the viewport
  const minVisibleX = 120;
  const minX = Math.min(12, -(width - minVisibleX));
  const maxX = Math.max(12, safeW - minVisibleX);
  const x = Math.round(
    Math.max(minX, Math.min(maxX, Number.isFinite(rect.x) ? rect.x : 16))
  );

  const maxY = Math.max(minY, safeH - 64);
  const y = Math.round(
    Math.max(minY, Math.min(maxY, Number.isFinite(rect.y) ? rect.y : minY + 16))
  );

  return { x, y, width, height };
}

export function clampBubblePos(
  pos: BubblePos,
  viewportW: number,
  viewportH: number
): BubblePos {
  const safeW = Number.isFinite(viewportW) && viewportW > 0 ? viewportW : 1280;
  const safeH = Number.isFinite(viewportH) && viewportH > 0 ? viewportH : 800;

  const minX = PANEL_BOUNDS.bubble.marginX;
  const maxX = Math.max(minX, safeW - (PANEL_BOUNDS.bubble.size + PANEL_BOUNDS.bubble.marginX));
  const minY = PANEL_BOUNDS.bubble.minY;
  const maxY = Math.max(minY, safeH - (PANEL_BOUNDS.bubble.size + PANEL_BOUNDS.bubble.marginBottom));

  const x = Math.round(
    Math.max(minX, Math.min(maxX, Number.isFinite(pos.x) ? pos.x : minX))
  );
  const y = Math.round(
    Math.max(minY, Math.min(maxY, Number.isFinite(pos.y) ? pos.y : maxY))
  );

  return { x, y };
}

export function createDefaultPanelsLayout(
  viewportW = 1440,
  viewportH = 900
): StudioPanelsLayout {
  const defaultHeight = Math.max(360, Math.min(680, viewportH - 110));
  const rightFloatW = PANEL_BOUNDS.right.default;
  return {
    left: {
      mode: 'docked',
      previousMode: 'docked',
      dockedWidth: PANEL_BOUNDS.left.default,
      floatRect: clampFloatingRect(
        { x: 16, y: 72, width: PANEL_BOUNDS.left.default, height: defaultHeight },
        viewportW,
        viewportH
      ),
      bubblePos: clampBubblePos({ x: 16, y: viewportH - 80 }, viewportW, viewportH),
    },
    right: {
      mode: 'docked',
      previousMode: 'docked',
      dockedWidth: rightFloatW,
      floatRect: clampFloatingRect(
        {
          x: Math.max(16, viewportW - rightFloatW - 16),
          y: 72,
          width: rightFloatW,
          height: defaultHeight,
        },
        viewportW,
        viewportH
      ),
      bubblePos: clampBubblePos(
        { x: viewportW - 64, y: viewportH - 80 },
        viewportW,
        viewportH
      ),
    },
  };
}

function isPanelMode(val: unknown): val is PanelMode {
  return val === 'docked' || val === 'floating' || val === 'hidden';
}

function isRestorablePanelMode(val: unknown): val is RestorablePanelMode {
  return val === 'docked' || val === 'floating';
}

function normalizePanelState(
  side: PanelSide,
  raw: unknown,
  fallback: StudioPanelState,
  viewportW: number,
  viewportH: number
): StudioPanelState {
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as Partial<StudioPanelState>;
  const mode = isPanelMode(candidate.mode) ? candidate.mode : fallback.mode;
  const previousMode: RestorablePanelMode = isRestorablePanelMode(candidate.previousMode)
    ? candidate.previousMode
    : mode === 'floating'
      ? 'floating'
      : fallback.previousMode;
  const dockedWidth =
    typeof candidate.dockedWidth === 'number'
      ? clampDockedWidth(side, candidate.dockedWidth)
      : fallback.dockedWidth;
  const floatRect =
    candidate.floatRect && typeof candidate.floatRect === 'object'
      ? clampFloatingRect(
          {
            x:
              typeof candidate.floatRect.x === 'number'
                ? candidate.floatRect.x
                : fallback.floatRect.x,
            y:
              typeof candidate.floatRect.y === 'number'
                ? candidate.floatRect.y
                : fallback.floatRect.y,
            width:
              typeof candidate.floatRect.width === 'number'
                ? candidate.floatRect.width
                : fallback.floatRect.width,
            height:
              typeof candidate.floatRect.height === 'number'
                ? candidate.floatRect.height
                : fallback.floatRect.height,
          },
          viewportW,
          viewportH
        )
      : fallback.floatRect;
  const bubblePos =
    candidate.bubblePos && typeof candidate.bubblePos === 'object'
      ? clampBubblePos(
          {
            x:
              typeof candidate.bubblePos.x === 'number'
                ? candidate.bubblePos.x
                : fallback.bubblePos.x,
            y:
              typeof candidate.bubblePos.y === 'number'
                ? candidate.bubblePos.y
                : fallback.bubblePos.y,
          },
          viewportW,
          viewportH
        )
      : fallback.bubblePos;

  return { mode, previousMode, dockedWidth, floatRect, bubblePos };
}

export function parseStoredPanelsLayout(
  raw: string | null,
  viewportW: number,
  viewportH: number
): StudioPanelsLayout {
  const defaults = createDefaultPanelsLayout(viewportW, viewportH);
  if (!raw) return defaults;
  try {
    const parsed = JSON.parse(raw) as Partial<StudioPanelsLayout>;
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      left: normalizePanelState('left', parsed.left, defaults.left, viewportW, viewportH),
      right: normalizePanelState('right', parsed.right, defaults.right, viewportW, viewportH),
    };
  } catch {
    return defaults;
  }
}
