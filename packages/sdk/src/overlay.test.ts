import { describe, expect, test } from 'bun:test';

import { clampOverlayBox, GUEST_OVERLAY_HEIGHT_MAX, GUEST_OVERLAY_WIDTH_MIN } from './overlay.ts';

describe('clampOverlayBox', () => {
  test('keeps a margin of the box on screen and drops a false focus', () => {
    expect(clampOverlayBox(
      { x: -400, y: 900, width: 10.2, height: 900 },
      { width: 800, height: 600 },
    )).toEqual({
      x: 24 - GUEST_OVERLAY_WIDTH_MIN,
      y: 600 - 24,
      width: GUEST_OVERLAY_WIDTH_MIN,
      height: GUEST_OVERLAY_HEIGHT_MAX,
    });
  });

  test('leaves an on-screen box where the guest put it', () => {
    expect(clampOverlayBox(
      { x: 40, y: 80, width: 128, height: 160, focus: true },
      { width: 800, height: 600 },
    )).toEqual({ x: 40, y: 80, width: 128, height: 160, focus: true });
  });
});
