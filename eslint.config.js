// Lint rules that enforce STYLE.md. Formatting itself is Prettier's job (.prettierrc.json).
import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const restrictedEverywhere = [
  {
    selector: 'FunctionDeclaration',
    message: 'STYLE.md: write functions and components as `const name = () => {}`.',
  },
  {
    selector: 'ImportNamespaceSpecifier',
    message: 'STYLE.md: no wildcard imports. Import the names you use.',
  },
  {
    selector: 'ExportDefaultDeclaration',
    message: 'STYLE.md: use named exports.',
  },
  {
    selector: 'TSEnumDeclaration',
    message: 'STYLE.md: use a union of string literals instead of an enum.',
  },
]

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', 'data/'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  prettier,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { '@stylistic': stylistic },
    rules: {
      'no-restricted-syntax': ['error', ...restrictedEverywhere],
      // `type` for everything except component props (see the .tsx block below).
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' },
      ],
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeLike', format: ['PascalCase'] },
      ],
      // Guard clauses: `if (!x) return`, no braces around a one-line body, braces for multi-line bodies.
      curly: ['error', 'multi-or-nest', 'consistent'],
      'no-else-return': ['error', { allowElseIf: false }],
      // A blank line separates logic from the final return.
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
      ],
      // Only JSDoc `/** @todo ... */` for TODOs, never `// TODO` or `// @todo`.
      'no-warning-comments': ['error', { terms: ['todo', '@todo', 'fixme'], location: 'start' }],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'prefer-const': 'error',
    },
  },
  {
    files: ['src/client/**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Components: props are an `interface` named `<Component>Props`; everything else is a `type`.
      '@typescript-eslint/consistent-type-definitions': 'off',
      'no-restricted-syntax': [
        'error',
        ...restrictedEverywhere,
        {
          selector: 'TSInterfaceDeclaration[id.name!=/Props$/]',
          message:
            'STYLE.md: `interface` is only for component props (`<Component>Props`). Use `type`.',
        },
        {
          selector: 'TSTypeAliasDeclaration[id.name=/Props$/]',
          message: 'STYLE.md: component props are an `interface`.',
        },
      ],
    },
  },
  {
    files: ['src/client/**/*.tsx'],
    ignores: ['**/__tests__/**'],
    rules: {
      // Components stay small: split anything past ~150 lines.
      'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['*.config.{js,ts}'],
    rules: { 'no-restricted-syntax': 'off' },
  },
)
