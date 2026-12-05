import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@openshield/core': new URL('./packages/core/src/index.ts', import.meta.url).pathname,
      '@openshield/rules': new URL('./packages/rules/src/index.ts', import.meta.url).pathname,
      '@openshield/shared': new URL('./packages/shared/src/index.ts', import.meta.url).pathname,
    },
  },
  test: { include: ['tests/{unit,integration}/**/*.test.ts'] },
});
