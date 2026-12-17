// Owner-only controlled diagnostic. Never run against an actual production page.
// Allows only the exact Google tag loader GET; all collector/other external
// requests are intercepted and aborted, and full synthetic request data is logged.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { guides } from '../lib/guides.ts';

const id = process.env.NM_TEST_GA_ID;
if (process.argv.length !== 3 || process.argv[2] !== '--allow-google-script' || !/^G-[A-Z0-9]+$/.test(id ?? '')) {
  throw Error('Owner approval required: set NM_TEST_GA_ID to the intended public measurement ID, start a local consent-enabled production build on port 3100, then pass --allow-google-script.');
}
const origin = 'https://www.northwardmeridian.com';
const local = 'http://127.0.0.1:3100';
const loader = 'https://www.googletagmanager.com/gtag/js?id=' + id;
const canary = 'NM_PRIVATE_CANARY_8712';
const digest = createHash('sha256').update(canary + '_CONTENTS').digest('hex');
const result = { scope: 'Fresh synthetic Chromium context; canonical requests fulfilled from local production build; exact Google loader GET allowed; all other external HTTP requests blocked. No collector delivery or ingestion certified.', requests: [], websocketAttempts: [], checks: [], error: null };
let phase = 'setup';
let browser;
const check = (name, condition) => { result.checks.push({ name, passed: Boolean(condition) }); assert.ok(condition, name); };
const external = name => result.requests.filter(r => r.phase === name);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const waitFor = async (predicate, timeout = 15000) => {
  const end = Date.now() + timeout;
  do { if (await predicate()) return true; await pause(100); } while (Date.now() < end);
  return false;
};
try {
  const server = await fetch(local, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
  check('local production server reachable', server.ok); await server.body?.cancel();
  browser = await chromium.launch();
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 900 } });
  await context.routeWebSocket('**/*', ws => { result.websocketAttempts.push({ phase, url: ws.url() }); ws.close(); });
  await context.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    try {
      if (url.origin === origin && ['GET', 'HEAD'].includes(req.method())) {
        const response = await route.fetch({ url: local + url.pathname + url.search, maxRedirects: 0 });
        return await route.fulfill({ response });
      }
      const record = { phase, url: req.url(), method: req.method(), headers: await req.allHeaders(), body: req.postData() ?? '', action: 'blocked' };
      result.requests.push(record);
      if (record.url === loader && req.method() === 'GET' && !record.body && !JSON.stringify(record).includes(canary) && ['accepted', 'tool', 'withdrawal-setup'].includes(phase)) {
        // Do not follow a remote redirect; only the reviewed loader URL may leave the browser.
        const response = await route.fetch({ maxRedirects: 0, timeout: 15000 });
        if (!response.ok()) throw Error('Google loader not reachable or redirected: ' + response.status());
        record.action = 'loader GET allowed';
        return await route.fulfill({ response });
      }
      return await route.abort('blockedbyclient');
    } catch (error) { result.error ??= 'Interception error: ' + error.message; await route.abort().catch(() => {}); }
  });
  const page = await context.newPage();
  const notice = page.locator('[data-nm-consent="notice"]');
  const preference = page.locator('[data-nm-consent="en"]');
  const nav = async path => { const response = await page.goto(origin + path); assert.ok(response?.ok(), 'Local replay failed for ' + path); };
  phase = 'undecided'; await nav('/guides/verify-sha256-checksum#' + canary + '_FRAGMENT');
  await notice.waitFor(); await pause(1000);
  check('undecided: no provider or external requests', await page.locator('#nm-ga-tag').count() === 0 && external(phase).length === 0);
  phase = 'declined'; await notice.getByRole('button', { name: 'Decline analytics', exact: true }).click(); await page.reload();
  await page.locator('html[data-nm-analytics-guide="verify-sha256-checksum"]').waitFor();
  // Resolve actual tool controls by their unique accessible labels, not input values.
  const scan = async () => {
    const bytes = Buffer.from(canary + '_CONTENTS');
    const hash = digest;
    await page.getByLabel('Choose file to hash').setInputFiles({ name: canary + '_FILE.txt', mimeType: 'text/plain', buffer: bytes });
    await page.getByRole('button', { name: 'Calculate SHA-256', exact: true }).click();
    await page.getByText(hash, { exact: true }).waitFor();
  };
  await scan(); await pause(1000);
  check('declined: checksum works with no provider or external requests', await page.locator('#nm-ga-tag').count() === 0 && external(phase).length === 0);
  await nav('/privacy'); await preference.waitFor();
  phase = 'accepted'; await preference.getByRole('button', { name: 'Accept analytics', exact: true }).click();
  check('accepted: exact loader request observed', await waitFor(() => external('accepted').some(r => r.action === 'loader GET allowed')));
  phase = 'tool'; await nav('/tools');
  check('accepted: provider loader observed on directory', await waitFor(() => external('tool').some(r => r.action === 'loader GET allowed')));
  const guide = guides.find(g => g.slug === 'verify-sha256-checksum');
  await page.evaluate(() => { window.__nmH1Document = 'same-document'; });
  await page.locator(`a[data-nm-directory-entry="tools-en"][href="${guide.href}#${guide.tool.anchor}"]`).click();
  await page.waitForURL(origin + guide.href + "#" + guide.tool.anchor);
  check('real client navigation retained document', await page.evaluate(() => window.__nmH1Document) === 'same-document');
  await page.locator('html[data-nm-analytics-guide="verify-sha256-checksum"]').waitFor();
  await scan();
  // Deterministic clipboard success only; the real tag and collector payload are not mocked.
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText:async()=>{}}}));
  await page.getByRole('button',{name:'Copy checksum',exact:true}).click();
  await page.getByText('Checksum copied.',{exact:true}).waitFor();
  const records = () => external('tool').filter(r => r.action==='blocked' && /\/collect(?:[/?]|$)/.test(r.url)).flatMap(r => {
    const query = new URL(r.url).searchParams;
    return (r.body ? r.body.split(/\r?\n/).filter(Boolean) : ['']).map(line => {
      const params = new URLSearchParams(query);
      for(const [k,v] of new URLSearchParams(line))params.set(k,v);
      return Object.fromEntries(params);
    });
  });
  check('real collector attempts contain result and export after client navigation', await waitFor(() => ['tool_result','tool_export'].every(name=>records().some(e=>e.en===name))));
  const events=records().filter(e=>['tool_result','tool_export'].includes(e.en));
  check('custom collector page location is current canonical guide',events.every(e=>e.dl===origin+guide.href));
  check('custom collector page title is current registered guide',events.every(e=>e.dt===guide.title));
  check('custom collector slug is current guide',events.every(e=>e['ep.guide_slug']===guide.slug));
  result.clientNavigationEvents=events.map(e=>({event:e.en,pageLocation:e.dl,pageTitle:e.dt,guideSlug:e['ep.guide_slug']}));
  await pause(1000);
  // Unknown query on a fresh document must not start the tag despite saved consent.
  phase = 'unsupported-query'; await nav('/guides?' + canary + '=secret'); await pause(1000);
  check('unsupported query: no provider or external requests', await page.locator('#nm-ga-tag').count() === 0 && external(phase).length === 0);
  phase = 'withdrawal-setup'; await nav('/privacy'); await preference.waitFor();
  check('withdrawal setup: tag loaded', await waitFor(() => external(phase).some(r => r.action === 'loader GET allowed')));
  phase = 'withdrawing'; await preference.getByRole('button', { name: 'Withdraw analytics consent', exact: true }).click();
  check('withdrawal: fresh document with denied preference and no tag', await waitFor(async () => await page.locator('#nm-ga-tag').count() === 0 && await page.evaluate(() => localStorage.getItem('nm:analytics-consent:v1')) === 'declined'));
  phase = 'withdrawn'; await nav('/guides/verify-sha256-checksum'); await scan(); await pause(1000);
  check('after withdrawal: no external requests', external(phase).length === 0);
  check('synthetic private canaries absent from external request attempts', !JSON.stringify(result.requests).includes(canary) && !JSON.stringify(result.requests).includes(digest));
  check('no websocket attempts', result.websocketAttempts.length === 0);
  check('no interceptor error', result.error === null);
  const collectors = result.requests.filter(r => r.action === 'blocked' && /\/collect(?:[/?]|$)/.test(r.url));
  check('real collector attempts observed (blocked, not transmitted)', collectors.length > 0);
  console.log('Controlled synthetic probe checks passed. Manually inspect all blocked requests, event payloads and consent fields before approving production activation. No ingestion tested.');
} catch (error) {
  result.error ??= error.message;
  console.error('Probe failed or inconclusive:', result.error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  mkdirSync('qa-reports/toolux1-h1', { recursive: true });
  writeFileSync('qa-reports/toolux1-h1/real-tag-navigation-probe.json', JSON.stringify(result, null, 2) + '\n');
  console.log('Local synthetic request record: qa-reports/toolux1-h1/real-tag-navigation-probe.json (do not commit).');
}
