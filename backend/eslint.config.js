import js from '@eslint/js';
import eslintPluginImport from 'eslint-plugin-import';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['**/*.js'],
    ignores: ['uploads/**'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node
      }
    },
    plugins: {
      import: eslintPluginImport
    },
    rules: {
      'no-console': ['warn', { allow: ['error'] }],
      'import/order': ['warn', {
        alphabetize: { order: 'asc', caseInsensitive: true },
        'newlines-between': 'always'
      }]
    }
  }
];




