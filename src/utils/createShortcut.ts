import type { Shortcut } from '@models/shortcut.js';

import type { RequireAtLeastOne } from '@webdeveric/utils/types/records';

/**
 * Create a `Shortcut` with default modifier values.
 */
export const createShortcut = (input: RequireAtLeastOne<Partial<Shortcut>, 'key'>): Shortcut => ({
  altKey: input.altKey === true,
  ctrlKey: input.ctrlKey === true,
  metaKey: input.metaKey === true,
  shiftKey: input.shiftKey === true,
  selector: input.selector ?? undefined,
  key: input.key.toLowerCase(),
});
