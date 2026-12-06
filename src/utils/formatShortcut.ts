import { capitalize } from '@webdeveric/utils/capitalize';

import type { Shortcut } from '@models/shortcut.js';

import { isFunctionKey } from './type-predicate.js';

export const formatShortcut = (shortcut?: Shortcut): string => {
  if (!shortcut) {
    return '';
  }

  const { key, selector, ...modifiers } = shortcut;

  const mod = Object.entries(modifiers)
    .filter(([, value]) => value)
    .map(([modifierKey]) => capitalize(modifierKey.replace(/Key$/, '')))
    .join(' + ');

  // Function keys are stored lowercased (e.g. "f1") but should
  // display in their conventional uppercase form (e.g. "F1").
  // The space key is named, since a literal space is trimmed away by `parseShortcut`.
  const displayKey = key === ' ' ? 'Space' : isFunctionKey(key) ? key.toUpperCase() : key;

  return `${mod ? `${mod} + ` : ''}${displayKey}${selector ? ` on ${selector}` : ''}`;
};
