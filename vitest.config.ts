import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    projects: [
      { test: { name: 'acceptance', include: ['acceptance/generated/**/*.test.ts'] } },
      { test: { name: 'hardening', include: ['tests/hardening/**/*.test.mjs'] } }
    ]
  }
});
