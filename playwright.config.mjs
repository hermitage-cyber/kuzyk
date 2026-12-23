import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4322',
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHROME_CHANNEL || undefined,
    contextOptions: { reducedMotion: 'reduce' },
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4322 --strictPort',
    url: 'http://127.0.0.1:4322/',
    timeout: 30_000,
  },
});
