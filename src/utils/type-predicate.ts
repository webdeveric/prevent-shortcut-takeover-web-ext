import { allOf } from '@webdeveric/utils/predicate/factory/allOf';
import { anyOf } from '@webdeveric/utils/predicate/factory/anyOf';
import { everyItem } from '@webdeveric/utils/predicate/factory/everyItem';
import { is } from '@webdeveric/utils/predicate/factory/is';
import { literal } from '@webdeveric/utils/predicate/factory/literal';
import { matching } from '@webdeveric/utils/predicate/factory/matching';
import { optional } from '@webdeveric/utils/predicate/factory/optional';
import { shape } from '@webdeveric/utils/predicate/factory/shape';
import { isOptionalBoolean } from '@webdeveric/utils/predicate/isOptionalBoolean';
import { isOptionalString } from '@webdeveric/utils/predicate/isOptionalString';
import { isString } from '@webdeveric/utils/predicate/isString';

import type { BaseShortcut, FunctionKey, ModifierKeyName, ModifierKeys, ShortcutSelector } from '@src/types.js';

import type { TypePredicateFn } from '@webdeveric/utils/types/functions';

/**
 * Determines if a given value is a valid modifier key name.
 */
export const isModifierKeyName = is('alt', 'ctrl', 'meta', 'shift') satisfies TypePredicateFn<ModifierKeyName>;

/**
 * Determines if a given value is a valid function key (F1-F12).
 *
 * Matches F1-F12 (case-insensitive because keys are stored lowercased via
 * getShortcutFromEvent, but arrive uppercase from `KeyboardEvent.key` in the browser).
 */
export const isFunctionKey = matching<FunctionKey>(/^F([1-9]|1[0-2])$/i);

/**
 * Determines if a given value has a function key (F1-F12).
 */
export const hasFunctionKey = shape({
  key: isFunctionKey,
}) satisfies TypePredicateFn<BaseShortcut>;

/**
 * Determines if a given value has at least one modifier key (Ctrl, Alt, Shift, Meta).
 */
export const hasModifierKeys = shape<ModifierKeys>({
  altKey: isOptionalBoolean,
  ctrlKey: isOptionalBoolean,
  metaKey: isOptionalBoolean,
  shiftKey: isOptionalBoolean,
});

const isOptionalFalse = optional(literal(false));

/**
 * Determines if a given value has no modifier keys (Ctrl, Alt, Shift, Meta).
 */
export const hasNoModifierKeys = shape<Partial<Record<keyof ModifierKeys, false | undefined>>>({
  altKey: isOptionalFalse,
  ctrlKey: isOptionalFalse,
  metaKey: isOptionalFalse,
  shiftKey: isOptionalFalse,
});

/**
 * Determines if a given value is the boolean literal `true`.
 *
 * Type is widened to `boolean` instead of the narrower `true` on purpose.
 */
const isTrue = literal<boolean>(true);

/**
 * Determines if a given value has at least one modifier key (Ctrl, Alt, Shift, Meta).
 *
 * This check covers runtime validation to ensure at least one modifier key is active.
 */
export const hasActiveModifierKey = anyOf(
  shape({ altKey: isTrue }),
  shape({ ctrlKey: isTrue }),
  shape({ metaKey: isTrue }),
  shape({ shiftKey: isTrue }),
) satisfies TypePredicateFn<ModifierKeys>;

/**
 * Determines if a given value is a valid shortcut, which must have either at least
 * one modifier key (Ctrl, Alt, Shift, Meta) OR be a function key (F1-F12).
 * This prevents bare letter keys like "a" from being registered as shortcuts, which
 * would break typing on every website.
 */
export const isShortcut = allOf(
  anyOf(
    // A shortcut must have at least one modifier key.
    allOf(shape<BaseShortcut>({ key: isString }), hasModifierKeys, hasActiveModifierKey),
    // F1-12 keys are allowed without modifiers.
    allOf(hasFunctionKey, hasNoModifierKeys),
  ),
  shape<ShortcutSelector>({
    selector: isOptionalString,
  }),
);

/**
 * Determines if a given value is an array of valid shortcuts.
 */
export const isShortcutArray = everyItem(isShortcut);
