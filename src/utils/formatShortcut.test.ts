import { describe, expect, it } from 'vitest';

import { createShortcut } from './createShortcut.js';
import { formatShortcut } from './formatShortcut.js';

describe('formatShortcut', () => {
  it('returns empty string when shortcut is undefined', () => {
    expect(formatShortcut()).toEqual('');
  });

  it('returns string containing the key', () => {
    expect(formatShortcut(createShortcut({ key: 'k' }))).toEqual('k');
  });

  it('returns string containing the modifiers + key', () => {
    expect(formatShortcut(createShortcut({ altKey: true, key: 'k' }))).toEqual('Alt + k');
    expect(formatShortcut(createShortcut({ altKey: true, ctrlKey: true, key: 'k' }))).toEqual('Alt + Ctrl + k');
  });

  it('returns string containing the modifiers + key + selector', () => {
    expect(formatShortcut(createShortcut({ ctrlKey: true, key: 'k', selector: 'body' }))).toEqual('Ctrl + k on body');
  });

  it('displays function keys in uppercase', () => {
    expect(formatShortcut(createShortcut({ key: 'f1' }))).toEqual('F1');
    expect(formatShortcut(createShortcut({ key: 'f12' }))).toEqual('F12');
  });

  it('displays function keys with modifiers in uppercase', () => {
    expect(formatShortcut(createShortcut({ ctrlKey: true, key: 'f5' }))).toEqual('Ctrl + F5');
  });

  it('displays the space key by name', () => {
    expect(formatShortcut(createShortcut({ ctrlKey: true, key: ' ' }))).toEqual('Ctrl + Space');
  });
});
