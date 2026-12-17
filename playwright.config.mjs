import { defineConfig } from '@playwright/test';

// Keep hosted QA at the established two-worker budget. Local owners can opt in
// to a measured worker count without changing the full release-gate command.
const localWorkers = process.env.NM_QA_WORKERS ?? '8';
if (!process.env.CI && !/^(?:[1-9]|[12][0-9]|3[0-2])$/.test(localWorkers)) {
  throw new Error('NM_QA_WORKERS must be an integer from 1 through 32.');
}
const workers = process.env.CI ? 2 : Number(localWorkers);
export default defineConfig({
  testDir: './tests/browser', timeout: 60000, workers, forbidOnly: true,
  reporter: [['list'], ['html', { outputFolder: 'qa-reports/html', open: 'never' }], ['./tests/support/coverage-reporter.mjs']],
  outputDir: 'qa-reports/results',
  use: { baseURL: 'http://127.0.0.1:3100', browserName: 'chromium', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'npm run start -- --hostname 127.0.0.1 --port 3100', url: 'http://127.0.0.1:3100', reuseExistingServer: false, timeout: 120000 },
});
