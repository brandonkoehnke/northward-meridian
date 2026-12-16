import { defineConfig, devices } from '@playwright/test';

// Run the same 18 localization tests in Firefox and WebKit.
export default defineConfig({
  testDir: './tests/browser',
  testMatch: 'locale1.spec.mjs',
  timeout: 120000,
  workers: 2,
  retries: 0,
  forbidOnly: true,
  reporter: [['list'], ['json', { outputFile: 'qa-reports/locale1-cross-browser/results.json' }], ['html', { outputFolder: 'qa-reports/locale1-cross-browser/html', open: 'never' }]],
  outputDir: 'qa-reports/locale1-cross-browser/artifacts',
  use: { baseURL: 'http://127.0.0.1:3100', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: 'locale1-firefox', use: { ...devices['Desktop Firefox'] } }, { name: 'locale1-webkit', use: { ...devices['Desktop Safari'] } }],
  webServer: { command: 'npm run start -- --hostname 127.0.0.1 --port 3100', url: 'http://127.0.0.1:3100', reuseExistingServer: false, timeout: 120000, env: { NEXT_PUBLIC_GA_MEASUREMENT_ID: '', NEXT_PUBLIC_NM_ANALYTICS_READY: '0' } },
});
