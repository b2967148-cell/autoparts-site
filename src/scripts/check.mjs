#!/usr/bin/env node
/*
 * check.mjs — the gate that runs before every build.
 *
 * Two passes over src/, both failing the run:
 *   1. tsc --noEmit      catches undefined identifiers, wrong arity, bad types.
 *                        This is the pass that would have caught the `add` crash
 *                        on the home page: "Cannot find name 'add'".
 *   2. eslint            catches unreachable code, duplicate keys, hook misuse
 *                        and unused imports.
 *
 * The type packages are not vendored, so point AUTOPARTS_DEPS at a node_modules
 * that has them:
 *
 *     npm i -D typescript @types/react @types/react-dom eslint \
 *              @typescript-eslint/parser @typescript-eslint/eslint-plugin \
 *              eslint-plugin-react-hooks globals
 *     AUTOPARTS_DEPS=./node_modules node src/scripts/check.mjs
 */
import { spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', '..');
const deps = resolve(root, process.env.AUTOPARTS_DEPS || 'node_modules');
const has = (p) => existsSync(resolve(deps, p));

if (!has('typescript') && !existsSync('/usr/lib/node_modules/typescript')) {
    console.error('check: no typescript found. Set AUTOPARTS_DEPS to a node_modules that has it.');
    process.exit(2);
}

const tscBin = has('typescript')
    ? resolve(deps, 'typescript/bin/tsc')
    : '/usr/lib/node_modules/typescript/bin/tsc';

function run(label, bin, args, env) {
    const r = spawnSync(bin, args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
    const out = (r.stdout || '') + (r.stderr || '');
    const errors = (out.match(/error TS/g) || []).length + (out.match(/^\s+\d+:\d+\s+error/gm) || []).length;
    console.log('\n== ' + label + ' ==');
    console.log(out.trim() || '(clean)');
    console.log('-- ' + label + ': ' + (r.status === 0 ? 'pass' : 'FAIL'));
    return r.status === 0;
}

let ok = run('tsc --noEmit', process.execPath, [tscBin, '--noEmit', '-p', 'tsconfig.json']);

if (has('eslint')) {
    const cfg = resolve(deps, '.autoparts-eslint.config.mjs');
    writeFileSync(cfg, `
import tsParser from '${deps}/@typescript-eslint/parser/dist/index.js';
import tsPlugin from '${deps}/@typescript-eslint/eslint-plugin/dist/index.js';
import reactHooks from '${deps}/eslint-plugin-react-hooks/index.js';
import globals from '${deps}/globals/index.js';
export default [
  { ignores: ['src/vendor/**', 'src/automotive/**', 'src/models/**', 'src/photos/**'] },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.es2021 },
    },
    plugins: { '@typescript-eslint': tsPlugin, 'react-hooks': reactHooks },
    rules: {
      'no-dupe-keys': 'error', 'no-dupe-args': 'error', 'no-unreachable': 'error',
      'no-const-assign': 'error', 'no-self-assign': 'error', 'no-cond-assign': 'error',
      'no-fallthrough': 'error', 'no-redeclare': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { args: 'none' }],
    },
  },
];
`);
    ok = run('eslint src', resolve(deps, 'eslint/bin/eslint.js'), ['-c', cfg, 'src']) && ok;
} else {
    console.log('\n== eslint ==\n(skipped: eslint not installed in ' + deps + ')');
}

console.log('\ncheck: ' + (ok ? 'PASS' : 'FAIL'));
process.exit(ok ? 0 : 1);
