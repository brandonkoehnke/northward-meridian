import { defineConfig, devices } from '@playwright/test';
// Separate release qualification matrix. The ordinary 408-test Chromium gate is unchanged.
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/browser/toolux1-*.spec.mjs', '**/browser/locale1.spec.mjs', '**/browser/content8.spec.mjs', '**/browser/growth2.spec.mjs', '**/qualification/toolux1-h1.spec.mjs'],
  timeout: 60000, workers: 2, retries: 0, forbidOnly: true,
  reporter: [['list'], ['json', {outputFile:'qa-reports/toolux1-h1/results.json'}], ['html', {outputFolder:'qa-reports/toolux1-h1/html',open:'never'}]],
  outputDir:'qa-reports/toolux1-h1/artifacts',
  use:{baseURL:'http://127.0.0.1:3100',trace:'retain-on-failure',screenshot:'only-on-failure',serviceWorkers:'block'},
  projects:[{name:'h1-chromium',use:{...devices['Desktop Chrome']}},{name:'h1-firefox',use:{...devices['Desktop Firefox']}},{name:'h1-webkit',use:{...devices['Desktop Safari']}}],
  webServer:{command:'npm run start -- --hostname 127.0.0.1 --port 3100',url:'http://127.0.0.1:3100',reuseExistingServer:false,timeout:120000,env:{NEXT_PUBLIC_GA_MEASUREMENT_ID:'',NEXT_PUBLIC_NM_ANALYTICS_READY:'0'}},
});
