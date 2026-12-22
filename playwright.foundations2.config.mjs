import { defineConfig, devices } from '@playwright/test';
// Focused new-product matrix; does not replace the full portfolio release gate.
const localWorkers = process.env.NM_QA_WORKERS ?? '8';

if (!process.env.CI && !/^(?:[1-9]|[12][0-9]|3[0-2])$/.test(localWorkers)) {
  throw new Error('NM_QA_WORKERS must be an integer from 1 through 32.');
}

const workers = process.env.CI ? 2 : Number(localWorkers);

export default defineConfig({
  testDir: './tests/browser', testMatch: 'regular-foundations2-*.spec.mjs',
  timeout: 60000, workers, fullyParallel: true, retries: 0, forbidOnly: true,
  reporter: [['list'], ['json', { outputFile: 'qa-reports/foundations2/results.json' }], ['html', { outputFolder: 'qa-reports/foundations2/html', open: 'never' }]],
  outputDir: 'qa-reports/foundations2/artifacts',
  use: { baseURL: 'http://127.0.0.1:3100', trace: 'retain-on-failure', screenshot: 'only-on-failure', serviceWorkers: 'block' },
  projects: [
    { name: 'foundations2-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'foundations2-firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'foundations2-webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: { command: 'npm run start -- --hostname 127.0.0.1 --port 3100', url: 'http://127.0.0.1:3100', reuseExistingServer: false, timeout: 120000,
    env: { NEXT_PUBLIC_GA_MEASUREMENT_ID: '', NEXT_PUBLIC_NM_ANALYTICS_READY: '0' } },
});
