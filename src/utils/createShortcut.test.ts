import { describe, expect, it } from 'vitest';

import { createShortcut } from './createShortcut.js';

describe('createShortcut()', () => {
  it('returns a Shortcut with default properties', () => {
    const shortcut = createShortcut({ ctrlKey: true, key: 'k' });

    expect(shortcut).toMatchObject({
      altKey: false,
      ctrlKey: true,
      metaKey: false,
      shiftKey: false,
      selector: undefined,
      key: 'k',
    });
  });

  it('returns a Shortcut for a bare function key', () => {
    const shortcut = createShortcut({ key: 'f1' });

    expect(shortcut).toMatchObject({
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      shiftKey: false,
      selector: undefined,
      key: 'f1',
    });
  });

  it('lowercases the key', () => {
    expect(createShortcut({ key: 'K' }).key).toBe('k');
    expect(createShortcut({ key: 'F1' }).key).toBe('f1');
    expect(createShortcut({ key: 'Enter' }).key).toBe('enter');
  });
});
