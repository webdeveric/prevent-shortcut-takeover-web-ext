import type { Shortcut } from '@models/shortcut.js';

import type { RequireAtLeastOne } from '@webdeveric/utils/types/records';

/**
 * Create a `Shortcut` with default modifier values.
 */
export const createShortcut = (shortcut: RequireAtLeastOne<Partial<Shortcut>, 'key'>): Shortcut => ({
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  selector: undefined,
  ...shortcut,
  key: shortcut.key.toLowerCase(),
});
