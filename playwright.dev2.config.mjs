// Only the guarded local runner uses this configuration. Never use this
// configuration for the full release gate or GitHub Actions.
import { defineConfig, devices } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import base from './playwright.config.mjs';
if(process.env.CI)throw Error('DEV-2 selected QA is local only; CI runs npm run qa');
const mode=process.env.NM_DEV2_MODE;
if(!['chromium','cross','screenshots'].includes(mode)||!process.env.NM_DEV2_SELECTION||!process.env.NM_DEV2_REPORT_DIR)throw Error('Use npm run qa:affected');
const selection=JSON.parse(readFileSync(process.env.NM_DEV2_SELECTION,'utf8'));
const report=path.resolve(process.env.NM_DEV2_REPORT_DIR);
if(!selection[mode]?.length||typeof selection[mode+'Grep']!=='string')throw Error('Empty DEV-2 selection');
const names=mode==='cross'?['firefox','webkit']:['chromium'];
const devicesByName={chromium:'Desktop Chrome',firefox:'Desktop Firefox',webkit:'Desktop Safari'};
export default defineConfig({...base,
  grep:new RegExp(selection[mode+'Grep']),
  // Retain the established 8/4/1 budget; only isolated guide and normal
  // browser tests run in parallel. Do not override full-gate scheduling.
  workers:mode==='screenshots'?1:mode==='chromium'?Math.min(base.workers,4):base.workers,
  retries:0,forbidOnly:true,
  reporter:[['list'],['json',{outputFile:path.join(report,`${mode}-results.json`)}],['html',{outputFolder:path.join(report,`${mode}-html`),open:'never'}]],
  outputDir:path.join(report,`${mode}-artifacts`),
  projects:names.map(name=>({name:`dev2-${name}`,use:name==='chromium'?{browserName:'chromium'}:{...devices[devicesByName[name]]}})),
});
