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
    expect(parseShortcut('a')).toStrictEqual(createShortcut({ key: 'a' }));
    expect(parseShortcut('Enter')).toStrictEqual(createShortcut({ key: 'enter' }));
  });

  it('stores keys lowercased so they match keyboard events', () => {
    expect(parseShortcut('Ctrl + K')).toStrictEqual(createShortcut({ key: 'k', ctrlKey: true }));
    // cspell:ignore arrowup
    expect(parseShortcut('ArrowUp')).toStrictEqual(createShortcut({ key: 'arrowup' }));
  });

  it('parses a function key', () => {
    expect(parseShortcut('f1')).toStrictEqual(createShortcut({ key: 'f1' }));
    expect(parseShortcut('F1')).toStrictEqual(createShortcut({ key: 'f1' }));
    expect(parseShortcut('F12')).toStrictEqual(createShortcut({ key: 'f12' }));
  });

  it('parses a key with single modifier', () => {
    expect(parseShortcut('Ctrl + A')).toStrictEqual(createShortcut({ key: 'a', ctrlKey: true }));
    expect(parseShortcut('Alt + B')).toStrictEqual(createShortcut({ key: 'b', altKey: true }));
    expect(parseShortcut('Shift + C')).toStrictEqual(createShortcut({ key: 'c', shiftKey: true }));
    expect(parseShortcut('Meta + D')).toStrictEqual(createShortcut({ key: 'd', metaKey: true }));
  });

  it('parses a key with multiple modifiers', () => {
    expect(parseShortcut('Ctrl + Alt + A')).toStrictEqual(createShortcut({ key: 'a', ctrlKey: true, altKey: true }));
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

  it('parses the space key by name', () => {
    expect(parseShortcut('Ctrl + Space')).toStrictEqual(createShortcut({ key: ' ', ctrlKey: true }));
    expect(parseShortcut('ctrl + space on body')).toStrictEqual(
      createShortcut({ key: ' ', ctrlKey: true, selector: 'body' }),
    );
  });

  it('round-trips the space key through formatShortcut', () => {
    const shortcut = createShortcut({ key: ' ', ctrlKey: true });

    expect(parseShortcut(formatShortcut(shortcut))).toStrictEqual(shortcut);
  });

  it('parses with selector', () => {
    expect(parseShortcut('Ctrl + A on .selector')).toStrictEqual(
      createShortcut({ key: 'a', ctrlKey: true, selector: '.selector' }),
    );
    expect(parseShortcut('F1 on #id')).toStrictEqual(createShortcut({ key: 'f1', selector: '#id' }));
  });

  it('keeps selectors that contain " on "', () => {
    expect(parseShortcut('Ctrl + k on [title="turn on lights"]')).toStrictEqual(
      createShortcut({ key: 'k', ctrlKey: true, selector: '[title="turn on lights"]' }),
    );
  });

  it('throws on unknown modifiers', () => {
    expect(() => parseShortcut('Cmd + k')).toThrow(new RangeError('Invalid shortcut: unknown modifier "cmd"'));
    expect(() => parseShortcut('Control + Shift + k')).toThrow(
      new RangeError('Invalid shortcut: unknown modifier "control"'),
    );
  });

  it('handles case insensitive modifiers', () => {
    expect(parseShortcut('CTRL + a')).toStrictEqual(createShortcut({ key: 'a', ctrlKey: true }));
    expect(parseShortcut('ctrl + alt + SHIFT + Enter')).toStrictEqual(
      createShortcut({
        key: 'enter',
        ctrlKey: true,
        altKey: true,
        shiftKey: true,
      }),
    );
  });

  it('handles extra spaces', () => {
    expect(parseShortcut('  Ctrl   +   A  ')).toStrictEqual(createShortcut({ key: 'a', ctrlKey: true }));
    expect(parseShortcut('Ctrl + A   on   .selector   ')).toStrictEqual(
      createShortcut({ key: 'a', ctrlKey: true, selector: '.selector' }),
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
