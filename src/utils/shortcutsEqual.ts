import type { Shortcut } from '@models/shortcut.js';

/**
 * Compare two shortcut modifier key values, treating `undefined` as `false`.
 */
const checkModifierKey = (left: boolean | undefined = false, right: boolean | undefined = false): boolean =>
  left === right;

/**
 * Compare two shortcuts for equality, treating `undefined` modifier keys as `false`.
 *
 * Keys are compared case-insensitively so shortcuts stored before keys were lowercased still match.
 */
export const shortcutsEqual = (left: Shortcut, right: Shortcut): boolean =>
  left.key.toLowerCase() === right.key.toLowerCase() &&
  left.selector === right.selector &&
  checkModifierKey(left.altKey, right.altKey) &&
  checkModifierKey(left.ctrlKey, right.ctrlKey) &&
  checkModifierKey(left.metaKey, right.metaKey) &&
  checkModifierKey(left.shiftKey, right.shiftKey);
