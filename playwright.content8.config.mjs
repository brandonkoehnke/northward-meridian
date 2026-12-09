import { defineConfig, devices } from '@playwright/test';
// Focused matrix only: the existing full Chromium gate is unchanged.
export default defineConfig({
 testDir:'./tests/browser',testMatch:'content8.spec.mjs',timeout:60000,workers:2,forbidOnly:true,retries:0,
 reporter:[['list'],['json',{outputFile:'qa-reports/content8-cross-browser/results.json'}],['html',{outputFolder:'qa-reports/content8-cross-browser/html',open:'never'}]],
 outputDir:'qa-reports/content8-cross-browser/artifacts',
 use:{baseURL:'http://127.0.0.1:3100',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'content8-firefox',use:{...devices['Desktop Firefox']}},{name:'content8-webkit',use:{...devices['Desktop Safari']}}],
 webServer:{command:'npm run start -- --hostname 127.0.0.1 --port 3100',url:'http://127.0.0.1:3100',reuseExistingServer:false,timeout:120000}
});
