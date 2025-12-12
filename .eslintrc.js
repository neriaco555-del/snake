module.exports = {
  root: true,
  env: {
    browser: true,
    es2020: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    '@typescript-eslint/recommended',
    'prettier'
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
  },
  plugins: [
    '@typescript-eslint',
  ],
  rules: {
    // TypeScript specific rules
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-non-null-assertion': 'warn',
    
    // General JavaScript/TypeScript rules
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'prefer-const': 'error',
    'no-var': 'error',
    'object-shorthand': 'error',
    'prefer-template': 'error',
    'template-curly-spacing': 'error',
    
    // Import/export rules
    'no-duplicate-imports': 'error',
    'sort-imports': ['error', { ignoreCase: true, ignoreDeclarationSort: true }],
  },
  overrides: [
    {
      files: ['*.ts', '*.tsx'],
      rules: {
        // Allow any for external libraries
        '@typescript-eslint/no-explicit-any': 'off',
      },
    },
    {
      files: ['server/src/**/*.ts'],
      rules: {
        // Allow console.log in server for development
        'no-console': 'off',
      },
    },
  ],
};