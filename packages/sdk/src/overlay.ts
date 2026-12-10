export const GUEST_OVERLAY_WIDTH_MIN = 48;
export const GUEST_OVERLAY_WIDTH_MAX = 420;
export const GUEST_OVERLAY_HEIGHT_MIN = 48;
export const GUEST_OVERLAY_HEIGHT_MAX = 480;
export const GUEST_OVERLAY_COORDINATE_MAX = 100_000;
export const GUEST_OVERLAY_VIEWPORT_MAX = 20_000;
export const GUEST_OVERLAY_VISIBLE_MARGIN = 24;

export type OverlayBox = {
  x: number;
  y: number;
  width: number;
  height: number;
  focus?: true;
};

export type OverlayViewport = {
  width: number;
  height: number;
};

export const isOverlayCoordinate = (value: number): boolean => (
  Number.isFinite(value) && Math.abs(value) <= GUEST_OVERLAY_COORDINATE_MAX
);

export const clampOverlaySpan = (value: number, min: number, max: number): number => {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
};

export const isOverlayViewport = (value: OverlayViewport): boolean => (
  Number.isInteger(value.width) && Number.isInteger(value.height)
  && value.width >= 0 && value.height >= 0
  && value.width <= GUEST_OVERLAY_VIEWPORT_MAX && value.height <= GUEST_OVERLAY_VIEWPORT_MAX
);

// Keeps a margin of the box on screen. The guest owns the position it asked for;
// the host only stops a box from leaving the window entirely.
export { resolveOverlayEntry } from './manifest.ts';

export const overlayBoxPayload = (box: OverlayBox): OverlayBox | null => {
  if (!isOverlayCoordinate(box.x) || !isOverlayCoordinate(box.y)) return null;
  const payload: OverlayBox = {
    x: box.x,
    y: box.y,
    width: clampOverlaySpan(box.width, GUEST_OVERLAY_WIDTH_MIN, GUEST_OVERLAY_WIDTH_MAX),
    height: clampOverlaySpan(box.height, GUEST_OVERLAY_HEIGHT_MIN, GUEST_OVERLAY_HEIGHT_MAX),
  };
  if (box.focus === true) payload.focus = true;
  return payload;
};

export const clampOverlayBox = (box: OverlayBox, viewport: OverlayViewport): OverlayBox => {
  const width = clampOverlaySpan(box.width, GUEST_OVERLAY_WIDTH_MIN, GUEST_OVERLAY_WIDTH_MAX);
  const height = clampOverlaySpan(box.height, GUEST_OVERLAY_HEIGHT_MIN, GUEST_OVERLAY_HEIGHT_MAX);
  const margin = GUEST_OVERLAY_VISIBLE_MARGIN;
  const maxX = Math.max(margin - width, viewport.width - margin);
  const maxY = Math.max(margin - height, viewport.height - margin);
  const x = Math.min(maxX, Math.max(margin - width, box.x));
  const y = Math.min(maxY, Math.max(margin - height, box.y));
  const next: OverlayBox = { x, y, width, height };
  if (box.focus === true) next.focus = true;
  return next;
};
