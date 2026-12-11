import {defineConfig,devices} from '@playwright/test';
// Eight focused cross-browser scenarios. Never replace the existing CONTENT-8 matrix or Chromium gate.
export default defineConfig({
 testDir:'./tests/browser',testMatch:'growth2.spec.mjs',grep:/growth2 cross:/,timeout:120000,workers:2,forbidOnly:true,retries:0,
 reporter:[['list'],['json',{outputFile:'qa-reports/growth2-cross-browser/results.json'}],['html',{outputFolder:'qa-reports/growth2-cross-browser/html',open:'never'}]],
 outputDir:'qa-reports/growth2-cross-browser/artifacts',
 use:{baseURL:'http://127.0.0.1:3100',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'growth2-firefox',use:{...devices['Desktop Firefox']}},{name:'growth2-webkit',use:{...devices['Desktop Safari']}}],
 webServer:{command:'npm run start -- --hostname 127.0.0.1 --port 3100',url:'http://127.0.0.1:3100',reuseExistingServer:false,timeout:120000,env:{NEXT_PUBLIC_GA_MEASUREMENT_ID:'',NEXT_PUBLIC_NM_ANALYTICS_READY:'0'}}
});
