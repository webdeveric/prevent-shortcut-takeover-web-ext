import type { isShortcut } from '@utils/type-predicate.js';

import type { InferPredicateReturnType } from '@webdeveric/utils/types/functions';
import type { Pretty } from '@webdeveric/utils/types/utils';

export type Shortcut = Pretty<InferPredicateReturnType<typeof isShortcut>>;
