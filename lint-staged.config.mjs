/**
 * @type {import('lint-staged').Configuration}
 */
export default {
  '*.{js,cjs,mjs,ts,cts,mts,tsx}': ['eslint --cache --fix', 'prettier --write'],
  '*.{json,md,css}': 'prettier --write',
  '*': (files) => {
    return [
      `cspell lint --no-progress --no-summary --no-must-find-files ${files.join(' ')}`,
      `sh -c 'echo "${files.join('\n')}" | cspell --show-context stdin'`, // Spell check file names.
    ];
  },
};
