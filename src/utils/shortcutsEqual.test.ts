import { describe, expect, it } from 'vitest';

import { createShortcut } from './createShortcut.js';
import { shortcutsEqual } from './shortcutsEqual.js';

describe('shortcutsEqual', () => {
  it('returns false', () => {
    const s1 = createShortcut({ ctrlKey: true, key: 'k' });
    const s2 = createShortcut({ ctrlKey: true, key: 'l' });

    expect(shortcutsEqual(s1, s2)).toBe(false);
  });

  it('returns true', () => {
    const s1 = createShortcut({ ctrlKey: true, key: 'k', selector: 'body' });
    const s2 = createShortcut({ ctrlKey: true, key: 'k', selector: 'body' });

    expect(shortcutsEqual(s1, s2)).toBe(true);
  });

  it('compares keys case-insensitively', () => {
    expect(shortcutsEqual({ ctrlKey: true, key: 'K' }, { ctrlKey: true, key: 'k' })).toBe(true);
  });

  it('Modifier keys that are undefined are treated as false', () => {
    const s1 = createShortcut({ key: 'k', altKey: false });
    const s2 = createShortcut({ key: 'k', altKey: undefined });

    expect(shortcutsEqual(s1, s2)).toBe(true);
  });
});
