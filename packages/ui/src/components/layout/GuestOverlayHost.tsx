import React from 'react';

import { clampOverlayBox, type OverlayBox } from '@openchamber/sdk';

import { useGuestScopeStore } from '@/lib/guests/folders';
import { selectableOverlayGuests } from '@/lib/guests/overlay-guests';
import { useGuestsStore } from '@/lib/guests/store';
import type { InstalledGuest } from '@/lib/guests/types';
import { isVSCodeRuntime } from '@/lib/desktop';
import { isMiniChatWindow } from '@/lib/miniChatWindow';
import { isMobileSurfaceRuntime } from '@/lib/runtimeSurface';
import { pluginModeFromId } from '@/lib/surfaces/modes';

import { PluginPane } from './PluginPane';

const placeOverlay = (node: HTMLElement, box: OverlayBox): void => {
  // The box is screen geometry reported by the pointer, so it stays on the physical left and top.
  node.style.left = `${box.x}px`;
  node.style.top = `${box.y}px`;
  node.style.width = `${box.width}px`;
  node.style.height = `${box.height}px`;
};

const OverlayFrame: React.FC<{ guest: InstalledGuest }> = ({ guest }) => {
  const nodeRef = React.useRef<HTMLDivElement>(null);
  const onOverlayBox = React.useCallback((box: OverlayBox) => {
    const node = nodeRef.current;
    if (!node) return;
    placeOverlay(node, clampOverlayBox(box, {
      width: Math.max(0, Math.round(window.innerWidth)),
      height: Math.max(0, Math.round(window.innerHeight)),
    }));
  }, []);
  return (
    <div ref={nodeRef} className="pointer-events-auto absolute overflow-hidden" style={{ left: 0, top: 0, width: 0, height: 0 }}>
      <PluginPane mode={pluginModeFromId(guest.id)} surface="overlay" onOverlayBox={onOverlayBox} />
    </div>
  );
};

const overlaySurfaceAllowed = (): boolean => !isMiniChatWindow() && !isVSCodeRuntime() && !isMobileSurfaceRuntime();

export const GuestOverlayHost: React.FC = () => {
  const guests = useGuestsStore((state) => state.guests);
  const paths = useGuestScopeStore((state) => state.paths);
  const overlays = selectableOverlayGuests(guests, paths, overlaySurfaceAllowed());
  if (overlays.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {overlays.map((guest) => <OverlayFrame key={`${guest.id}:${guest.storageId ?? ''}:${guest.revision ?? 0}`} guest={guest} />)}
    </div>
  );
};
