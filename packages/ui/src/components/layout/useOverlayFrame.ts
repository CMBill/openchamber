import React from 'react';

import { OPENCHAMBER_SDK_API_VERSION, OPENCHAMBER_SDK_CHANNEL, type GuestHostSurface, type OverlayBox } from '@openchamber/sdk';

type FrameGuest = {
  entry?: string;
  backgroundEntry?: string;
  pageEntry?: string;
  statusEntry?: string;
  overlayEntry?: string;
  attachEntry?: string;
};

export const guestFrameEntry = (
  surface: GuestHostSurface,
  guest: FrameGuest | null | undefined,
  options: { headless: boolean; popoverEntry?: string; blockEntry?: string; fileEntry?: string | null },
): string | null => {
  if (options.popoverEntry) return options.popoverEntry;
  if (!guest) return null;
  if (options.headless) return guest.backgroundEntry ?? guest.entry ?? null;
  if (surface === 'page') return guest.pageEntry ?? null;
  if (surface === 'status') return guest.statusEntry ?? null;
  if (surface === 'overlay') return guest.overlayEntry ?? null;
  if (surface === 'block') return options.blockEntry ?? null;
  if (surface === 'file') return options.fileEntry ?? null;
  if (surface === 'dialog' && guest.attachEntry) return guest.attachEntry;
  return guest.entry ?? null;
};

const FRAME_TARGET_ORIGIN = '*';

export const useOverlayFrame = (
  surface: string,
  frameKey: string,
  iframeRef: React.RefObject<HTMLIFrameElement | null>,
  onOverlayBox: ((box: OverlayBox) => void) | undefined,
): { post: () => void; setOverlayBox: ((box: OverlayBox) => void) | undefined } => {
  const focusRef = React.useRef(false);
  const onBoxRef = React.useRef(onOverlayBox);
  onBoxRef.current = onOverlayBox;
  const post = React.useCallback(() => {
    if (surface !== 'overlay') return;
    iframeRef.current?.contentWindow?.postMessage({
      channel: OPENCHAMBER_SDK_CHANNEL,
      v: OPENCHAMBER_SDK_API_VERSION,
      type: 'overlay-viewport',
      payload: {
        width: Math.max(0, Math.round(window.innerWidth)),
        height: Math.max(0, Math.round(window.innerHeight)),
      },
    }, FRAME_TARGET_ORIGIN);
  }, [iframeRef, surface]);
  React.useEffect(() => {
    if (surface !== 'overlay') return;
    const onFocusIn = (event: FocusEvent) => {
      const frame = iframeRef.current;
      if (!frame || event.target !== frame || focusRef.current) return;
      frame.blur();
      if (event.relatedTarget instanceof HTMLElement) event.relatedTarget.focus();
    };
    post();
    window.addEventListener('resize', post);
    document.addEventListener('focusin', onFocusIn, true);
    return () => {
      window.removeEventListener('resize', post);
      document.removeEventListener('focusin', onFocusIn, true);
    };
  }, [iframeRef, post, surface, frameKey]);
  const setOverlayBox = surface === 'overlay' ? (box: OverlayBox) => {
    onBoxRef.current?.(box);
    const frame = iframeRef.current;
    if (!frame) return;
    const focused = box.focus === true;
    focusRef.current = focused;
    if (focused) frame.focus();
    else if (document.activeElement === frame) frame.blur();
  } : undefined;
  return { post, setOverlayBox };
};
