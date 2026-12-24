import { defineConfig } from '@playwright/test';

// Runs from <meal-planner>/tmp/cv-capture (see menu.sh), on a build of its own that leaves the app's dist/ alone.
export default defineConfig({
  testDir: '.',
  testMatch: /menu\.capture\.ts/,
  workers: 1,
  timeout: 400_000,
  expect: { timeout: 20_000 },
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: 'npx vite build --mode qa --outDir tmp/cv-capture/dist --emptyOutDir && npx vite preview --mode qa --outDir tmp/cv-capture/dist --host 127.0.0.1 --port 4173 --strictPort',
    cwd: '../..',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    timeout: 180_000
  }
});
