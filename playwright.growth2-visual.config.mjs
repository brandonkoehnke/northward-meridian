import {defineConfig} from '@playwright/test';
// Fresh local screenshots; not the full coverage gate. Avoid very tall directory full-page captures.
process.env.NM_GROWTH2_VISUAL='1';
export default defineConfig({
 testDir:'./tests/browser',testMatch:'growth2.spec.mjs',grep:/growth2(?:: (?:opt-out and provider|homepage shortcuts|English guide and tool|Spanish guide and tool)| cross: (?:task filters|EXIF synthetic|consent choice UI))/,timeout:120000,workers:1,forbidOnly:true,retries:0,
 reporter:[['list'],['html',{outputFolder:'qa-reports/growth2-visual/html',open:'never'}]],outputDir:'qa-reports/growth2-visual/artifacts',
 use:{baseURL:'http://127.0.0.1:3100',browserName:'chromium',trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{command:'npm run start -- --hostname 127.0.0.1 --port 3100',url:'http://127.0.0.1:3100',reuseExistingServer:false,timeout:120000,env:{NEXT_PUBLIC_GA_MEASUREMENT_ID:'',NEXT_PUBLIC_NM_ANALYTICS_READY:'0'}}
});
