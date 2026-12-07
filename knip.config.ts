import type { KnipConfig } from 'knip';

const config: KnipConfig = {
  workspaces: {
    '.': {
      entry: ['*.config.{js,mjs,cjs,ts}', 'scripts/*.mjs'],
      project: ['*.{js,mjs,cjs,ts}', 'scripts/*.mjs'],
      // The coverage tool resolves Vitest from the selected workspace.
      // minimatch is the local legacy API adapter referenced by npm overrides.
      // The hoisted alert plugin's declarations resolve unified from this root.
      ignoreDependencies: ['vitest', 'minimatch', 'unified'],
    },
    'packages/website': {
      entry: [
        'src/components/ui/**/*.{ts,tsx}',
        'playwright.*.config.ts',
        'vitest.mutation.config.ts',
        'lighthouse.config.mjs',
        'tests/load/website.js',
      ],
      project: [
        'src/**/*.{ts,tsx,css,mdx}',
        '*.{ts,mjs,cjs}',
        'e2e/**/*.ts',
        'scripts/**/*.{ts,mjs}',
        'tests/load/*.js',
      ],
      ignoreDependencies: [
        // k6 imports are provided by its executable, not npm.
        'k6',
        // Required peer of @sentry/bundler-plugins, resolved by the build integration.
        'webpack',
      ],
    },
    'packages/yrsa-website': {
      // The E2E build and server load the calendar preload through NODE_OPTIONS.
      entry: ['scripts/*.{ts,mjs}', 'e2e/calendar-preload.mjs'],
      project: [
        'app/**/*.{ts,tsx,css}',
        'components/**/*.{ts,tsx}',
        'lib/**/*.{ts,tsx}',
        'scripts/**/*.{ts,mjs}',
        'e2e/**/*.{ts,mjs}',
        '*.{ts,mjs}',
      ],
      // The local HTTP/2 proxy for measurements creates its certificate with the system openssl.
      ignoreBinaries: ['openssl'],
    },
    'packages/eslint-config': {
      project: ['**/*.js'],
    },
    'packages/minimatch-compat': {
      entry: ['test/*.test.cjs'],
      project: ['**/*.cjs'],
    },
    'packages/prettier-config': {
      project: ['**/*.js'],
    },
    'packages/stylelint-config': {
      project: ['**/*.js'],
    },
    'packages/lighthouse-config': {
      project: ['**/*.{js,cjs}'],
    },
    'packages/typescript-config': {
      entry: ['*.json'],
    },
  },
  ignoreDependencies: [
    // Loaded through shared configuration rather than direct application imports.
    'eslint-import-resolver-typescript',
    'prettier-plugin-tailwindcss',
    'stylelint-config-recess-order',
    'stylelint-config-standard',
    'stylelint-config-standard-scss',
    'stylelint-order',
  ],
  ignoreExportsUsedInFile: true,
  // Public TypeScript contracts remain available to callers.
  exclude: ['types'],
};

export default config;
