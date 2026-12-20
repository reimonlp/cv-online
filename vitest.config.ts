import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    projects: [
      // A whole page's contrast takes seconds, and the gates run these tests beside other work.
      { test: { name: 'acceptance', include: ['acceptance/generated/**/*.test.ts'], testTimeout: 20000, globalSetup: ['acceptance/build-once.ts'] } },
      { test: { name: 'hardening', include: ['tests/hardening/**/*.test.mjs'] } }
    ]
  }
});
