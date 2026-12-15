// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const local = require('./tools/eslint/attributes-per-line');

const selectors = (prefix) => ({
  '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix, style: 'camelCase' }],
  '@angular-eslint/component-selector': ['error', { type: ['element', 'attribute'], prefix, style: 'kebab-case' }],
});

module.exports = defineConfig([
  { ignores: ['dist/**', 'projects/ui/src/lib/icons/set/**', '**/*.cjs', '**/*.mjs', '**/*.js'] },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: __dirname } },
    processor: angular.processInlineTemplates,
    rules: {
      // The library's API rules from AGENTS.md: signals, OnPush, inject().
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-output-emitter-ref': 'error',
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-inject': 'error',
      '@angular-eslint/no-uncalled-signals': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }],
      // No-op callbacks are the default for ControlValueAccessor hooks.
      '@typescript-eslint/no-empty-function': ['error', { allow: ['arrowFunctions'] }],
      // Storage and matchMedia can throw in private modes and SSR; those catches are meant to be empty.
      'no-empty': ['error', { allowEmptyCatch: true }],
      // Aliases are public API: `aria-label` on icon buttons, and inputs named after their directive.
      '@angular-eslint/no-input-rename': 'off',
      '@angular-eslint/no-output-rename': 'off',
    },
  },
  {
    files: ['projects/ui/**/*.ts'],
    rules: {
      ...selectors('ruby'),
      // Components use both element selectors (ruby-select) and attribute selectors on native
      // elements (button[rubyButton]), which one selector style cannot describe.
      '@angular-eslint/component-selector': 'off',
    },
  },
  { files: ['projects/showcase/**/*.ts'], rules: selectors('sc') },
  // Blocks that readers copy into their own app use Angular's default `app` prefix, so the
  // snippets never show a showcase-only `sc-` tag (docs:check enforces that).
  { files: ['projects/showcase/src/app/pages/blocks/**/*.ts'], rules: selectors(['sc', 'app']) },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    plugins: { local },
    rules: {
      // Up to three attributes read fine on one line; past that, one per line.
      'local/attributes-per-line': ['error', { max: 3 }],
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      // ruby-form-field links rubyLabel to its control at runtime (ng-primitives form field).
      '@angular-eslint/template/label-has-associated-control': 'off',
      // These render their own icon and accessible name.
      '@angular-eslint/template/elements-content': [
        'error',
        { allowList: ['rubySearchClear', 'rubyPasswordToggle', 'rubyThemeToggle', 'rubySidebarItem', 'ngpColorSwatchPickerItem'] },
      ],
    },
  },
]);
