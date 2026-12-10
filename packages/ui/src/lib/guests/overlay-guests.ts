import { guestsInScope } from './folders';
import type { InstalledGuest } from './types';

export const selectableOverlayGuests = (
  guests: readonly InstalledGuest[],
  paths: readonly string[],
  surfaceAllowsOverlay: boolean,
): InstalledGuest[] => {
  if (!surfaceAllowsOverlay) return [];
  return guestsInScope([...guests], paths).filter((guest) => guest.enabled !== false && Boolean(guest.overlayEntry));
};
