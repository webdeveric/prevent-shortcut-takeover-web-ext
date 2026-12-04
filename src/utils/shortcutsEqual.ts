import type { Shortcut } from '@models/shortcut.js';

/**
 * Compare two shortcut modifier key values, treating `undefined` as `false`.
 */
const checkModifierKey = (left: boolean | undefined = false, right: boolean | undefined = false): boolean =>
  left === right;

/**
 * Compare two shortcuts for equality, treating `undefined` modifier keys as `false`.
 */
export const shortcutsEqual = (left: Shortcut, right: Shortcut): boolean =>
  left.key === right.key &&
  left.selector === right.selector &&
  checkModifierKey(left.altKey, right.altKey) &&
  checkModifierKey(left.ctrlKey, right.ctrlKey) &&
  checkModifierKey(left.metaKey, right.metaKey) &&
  checkModifierKey(left.shiftKey, right.shiftKey);
