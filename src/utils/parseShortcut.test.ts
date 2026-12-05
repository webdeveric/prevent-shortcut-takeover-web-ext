import { describe, expect, it } from 'vitest';

import { createShortcut } from '@utils/createShortcut.js';
import { formatShortcut } from '@utils/formatShortcut.js';
import { shortcutsEqual } from '@utils/shortcutsEqual.js';

import { parseShortcut } from './parseShortcut.js';

describe('parseShortcut', () => {
  it('returns undefined for empty string', () => {
    expect(parseShortcut('')).toBeUndefined();
    expect(parseShortcut('   ')).toBeUndefined();
  });

  it('parses a simple key', () => {
    expect(parseShortcut('A')).toStrictEqual(createShortcut({ key: 'A' }));
    expect(parseShortcut('Enter')).toStrictEqual(createShortcut({ key: 'Enter' }));
  });

  it('parses a function key', () => {
    expect(parseShortcut('f1')).toStrictEqual(createShortcut({ key: 'f1' }));
    expect(parseShortcut('F1')).toStrictEqual(createShortcut({ key: 'f1' }));
    expect(parseShortcut('F12')).toStrictEqual(createShortcut({ key: 'f12' }));
  });

  it('parses a key with single modifier', () => {
    expect(parseShortcut('Ctrl + A')).toStrictEqual(createShortcut({ key: 'A', ctrlKey: true }));
    expect(parseShortcut('Alt + B')).toStrictEqual(createShortcut({ key: 'B', altKey: true }));
    expect(parseShortcut('Shift + C')).toStrictEqual(createShortcut({ key: 'C', shiftKey: true }));
    expect(parseShortcut('Meta + D')).toStrictEqual(createShortcut({ key: 'D', metaKey: true }));
  });

  it('parses a key with multiple modifiers', () => {
    expect(parseShortcut('Ctrl + Alt + A')).toStrictEqual(createShortcut({ key: 'A', ctrlKey: true, altKey: true }));
    expect(parseShortcut('Ctrl + Shift + Alt + Meta + F1')).toStrictEqual(
      createShortcut({
        key: 'f1',
        ctrlKey: true,
        shiftKey: true,
        altKey: true,
        metaKey: true,
      }),
    );
  });

  it('parses with selector', () => {
    expect(parseShortcut('Ctrl + A on .selector')).toStrictEqual(
      createShortcut({ key: 'A', ctrlKey: true, selector: '.selector' }),
    );
    expect(parseShortcut('F1 on #id')).toStrictEqual(createShortcut({ key: 'f1', selector: '#id' }));
  });

  it('handles case insensitive modifiers', () => {
    expect(parseShortcut('CTRL + a')).toStrictEqual(createShortcut({ key: 'a', ctrlKey: true }));
    expect(parseShortcut('ctrl + alt + SHIFT + Enter')).toStrictEqual(
      createShortcut({
        key: 'Enter',
        ctrlKey: true,
        altKey: true,
        shiftKey: true,
      }),
    );
  });

  it('handles extra spaces', () => {
    expect(parseShortcut('  Ctrl   +   A  ')).toStrictEqual(createShortcut({ key: 'A', ctrlKey: true }));
    expect(parseShortcut('Foo + Ctrl + A   on   .selector   ')).toStrictEqual(
      createShortcut({ key: 'A', ctrlKey: true, selector: '.selector' }),
    );
  });

  it('formats back to the same string', () => {
    const shortcut = createShortcut({
      key: 'k',
      altKey: false,
      ctrlKey: true,
      metaKey: false,
      shiftKey: undefined,
      selector: 'body',
    });

    const otherShortcut = parseShortcut(formatShortcut(shortcut));

    expect(shortcutsEqual(shortcut, otherShortcut!)).toBeTruthy();
  });
});
