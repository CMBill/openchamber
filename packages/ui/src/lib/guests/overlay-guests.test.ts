import { describe, expect, test } from 'bun:test';

import { selectableOverlayGuests } from './overlay-guests';
import type { InstalledGuest } from './types';

const guest = (patch: Partial<InstalledGuest>): InstalledGuest => ({
  id: 'openchamber-builtin-pet',
  name: 'Desk pet',
  icon: 'icon.svg',
  capabilities: { requested: ['sessions'], granted: ['sessions'] },
  enabled: true,
  overlayEntry: 'pet/index.html',
  ...patch,
});

describe('selectableOverlayGuests', () => {
  test('shows an enabled overlay on the main window and skips one the user turned off', () => {
    const on = guest({});
    const off = guest({ id: 'other', enabled: false });
    const panel = guest({ id: 'panel', overlayEntry: undefined });
    expect(selectableOverlayGuests([on, off, panel], [], true).map((entry) => entry.id)).toEqual(['openchamber-builtin-pet']);
    expect(selectableOverlayGuests([on], [], false)).toEqual([]);
    const scoped = guest({ folders: ['/repo'] });
    expect(selectableOverlayGuests([scoped], ['/other'], true)).toEqual([]);
    expect(selectableOverlayGuests([scoped], ['/repo/src'], true).map((entry) => entry.id)).toEqual(['openchamber-builtin-pet']);
  });
});
