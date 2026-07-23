import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    testTimeout: 20000,
    alias: {
      'src/': 'src/',
    },
  },
  resolve: {
    alias: {
      'src/': 'src/',
    },
  },
});
