import { assertIsString } from '@webdeveric/utils/assertion/assertIsString';

import { createShortcut } from '@utils/createShortcut.js';
import { isFunctionKey, isModifierKeyName } from '@utils/type-predicate.js';
import type { Shortcut } from '@models/shortcut.js';

export const parseShortcut = (input: string): Shortcut | undefined => {
  const formatted = input.trim();

  if (!formatted) {
    return;
  }

  const [shortcutString = '', selectorString = ''] = formatted.split(' on ');

  const shortcutParts = shortcutString
    .trim()
    .split(' + ')
    .map((item) => item.trim());

  // Key is the last part and the rest are modifiers.
  const key = shortcutParts.pop();

  assertIsString(key, 'Invalid shortcut: key is required and must be a string');

  const shortcut = createShortcut({ key });

  const modifierNames = shortcutParts.map((part) => part.toLowerCase()).filter(isModifierKeyName);

  for (const name of modifierNames) {
    const property = `${name}Key` satisfies keyof typeof shortcut;

    shortcut[property] = true;
  }

  shortcut.selector = selectorString.trim() || undefined;

  // Function keys are stored lowercased
  if (isFunctionKey(shortcut.key)) {
    shortcut.key = shortcut.key.toLowerCase();
  }

  return shortcut;
};
