import type { Shortcut } from '@models/shortcut.js';

import { createShortcut } from './createShortcut.js';

export const eventIsShortcut = (event: KeyboardEvent, shortcutInput: Shortcut): boolean => {
  const shortcut = createShortcut(shortcutInput);

  if (
    shortcut.altKey === event.altKey &&
    shortcut.ctrlKey === event.ctrlKey &&
    shortcut.metaKey === event.metaKey &&
    shortcut.shiftKey === event.shiftKey &&
    shortcut.key === event.key.toLocaleLowerCase()
  ) {
    return shortcut.selector ? event.target instanceof Element && event.target.matches(shortcut.selector) : true;
  }

  return false;
};
