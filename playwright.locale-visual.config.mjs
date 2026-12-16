import { defineConfig } from '@playwright/test';

// Standalone screenshots: never write the full-release coverage report.
export default defineConfig({
  testDir: './tests/visual',
  testMatch: 'locale1.spec.mjs',
  timeout: 120000,
  workers: 1,
  retries: 0,
  forbidOnly: true,
  reporter: [['list'], ['html', { outputFolder: 'qa-reports/locale1-visual/html', open: 'never' }]],
  outputDir: 'qa-reports/locale1-visual/artifacts',
  use: { baseURL: 'http://127.0.0.1:3100', browserName: 'chromium', serviceWorkers: 'block', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'npm run start -- --hostname 127.0.0.1 --port 3100', url: 'http://127.0.0.1:3100', reuseExistingServer: false, timeout: 120000, env: { NEXT_PUBLIC_GA_MEASUREMENT_ID: '', NEXT_PUBLIC_NM_ANALYTICS_READY: '0' } },
});
