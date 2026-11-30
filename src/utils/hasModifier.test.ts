import { describe, expect, it } from 'vitest';

import { createShortcut } from './createShortcut.js';
import { hasModifier } from './hasModifier.js';

describe('hasModifier', () => {
  it('returns false when parameter is undefined', () => {
    expect(hasModifier(undefined)).toBe(false);
  });

  it('returns true when an event contains a modifier key', () => {
    expect(hasModifier(createShortcut({ key: 'k', altKey: true }))).toBe(true);
    expect(hasModifier(createShortcut({ key: 'k', ctrlKey: true }))).toBe(true);
    expect(hasModifier(createShortcut({ key: 'k', metaKey: true }))).toBe(true);
    expect(hasModifier(createShortcut({ key: 'k', shiftKey: true }))).toBe(true);
  });
});
