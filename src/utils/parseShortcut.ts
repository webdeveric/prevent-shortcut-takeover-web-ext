import { assertIsString } from '@webdeveric/utils/assertion/assertIsString';
import { assertPredicate, type ErrorFactory } from '@webdeveric/utils/assertion/assertPredicate';

import { createShortcut } from '@utils/createShortcut.js';
import { isModifierKeyName } from '@utils/type-predicate.js';
import type { Shortcut } from '@models/shortcut.js';

export const parseShortcut = (input: string): Shortcut | undefined => {
  const formatted = input.trim();

  if (!formatted) {
    return;
  }

  const cssSelectorSeparator = ' on ';

  const separatorIndex = formatted.indexOf(cssSelectorSeparator);

  const shortcutString = separatorIndex === -1 ? formatted : formatted.slice(0, separatorIndex);

  const selector =
    separatorIndex === -1 ? undefined : formatted.slice(separatorIndex + cssSelectorSeparator.length).trimStart();

  const shortcutParts = shortcutString
    .trim()
    .split(' + ')
    .map((item) => item.trim());

  // Key is the last part and the rest are modifiers.
  const key = shortcutParts.pop();

  assertIsString(key, 'Invalid shortcut: key is required and must be a string');

  // `formatShortcut` names the space key, since a literal space can't survive trimming.
  const shortcut = createShortcut({ key: key.toLowerCase() === 'space' ? ' ' : key, selector });

  const getModifierKeyError: ErrorFactory = (value) => new RangeError(`Invalid shortcut: unknown modifier "${value}"`);

  for (const part of shortcutParts) {
    const name = part.toLowerCase();

    assertPredicate(name, isModifierKeyName, getModifierKeyError);

    const property = `${name}Key` satisfies keyof typeof shortcut;

    shortcut[property] = true;
  }

  return shortcut;
};
