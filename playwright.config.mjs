import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser', timeout: 60000, workers: 2, forbidOnly: true,
  reporter: [['list'], ['html', { outputFolder: 'qa-reports/html', open: 'never' }], ['./tests/support/coverage-reporter.mjs']],
  outputDir: 'qa-reports/results',
  use: { baseURL: 'http://127.0.0.1:3100', browserName: 'chromium', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'npm run start -- --hostname 127.0.0.1 --port 3100', url: 'http://127.0.0.1:3100', reuseExistingServer: false, timeout: 120000 },
});
