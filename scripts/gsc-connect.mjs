import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { GscError, parseClient, createPkce, authUrl, receiveCode, exchangeToken, dpapi, readRecord, saveRecord } from './gsc-auth.mjs';

export const PROPERTY = 'sc-domain:northwardmeridian.com';
const CANONICAL = 'https://www.northwardmeridian.com';
const SITEMAP = `${CANONICAL}/sitemap.xml`;
const GUIDE = `${CANONICAL}/guides/exif-gps-privacy-checker`;
const API = 'https://www.googleapis.com/webmasters/v3';
const SITE = `${API}/sites/${encodeURIComponent(PROPERTY)}`;
const INSPECT = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';

export function dateWindow(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric'}).formatToParts(now).map(p => [p.type,p.value]));
  const day = Date.UTC(+parts.year, +parts.month-1, +parts.day);
  const iso = offset => new Date(day - offset*86400000).toISOString().slice(0,10);
  return {startDate: iso(30), endDate: iso(3)}; // 28 inclusive days; conservative lag, not proof of completeness.
}
export async function request(label, url, token, body, fetcher = fetch) {
  let res;
  try { res = await fetcher(url, {method: body ? 'POST' : 'GET', headers: {Authorization: `Bearer ${token}`, ...(body ? {'Content-Type':'application/json'} : {})}, ...(body ? {body: JSON.stringify(body)} : {}), redirect: 'error', signal: AbortSignal.timeout(30000)}); }
  catch { throw new GscError(`${label}: network request failed.`); }
  if (!res.ok) throw new GscError(`${label}: HTTP ${res.status}. ${res.status === 403 ? 'Check property access and enabled API.' : res.status === 429 ? 'Quota or rate limit; retry later.' : res.status === 401 ? 'Rerun with --authorize.' : 'Review configuration.'}`);
  try { return await res.json(); } catch { throw new GscError(`${label}: invalid API response.`); }
}
export async function checkConnection(token, log = console.log, fetcher = fetch, now = new Date()) {
  const sites = await request('Sites list', `${API}/sites`, token, null, fetcher);
  const entry = sites.siteEntry?.find(s => s.siteUrl === PROPERTY);
  if (!entry || !['siteOwner','siteFullUser','siteRestrictedUser'].includes(entry.permissionLevel)) throw new GscError('Expected Northward Meridian domain property is not accessible. Select the correct Google account.');
  log(`PASS Sites: ${PROPERTY} (${entry.permissionLevel})`);
  const window = dateWindow(now);
  const data = await request('Search Analytics', `${SITE}/searchAnalytics/query`, token, {...window, type:'web', dataState:'final', rowLimit:1}, fetcher);
  if (data.rows !== undefined && !Array.isArray(data.rows)) throw new GscError('Search Analytics: unexpected response.');
  const row = data.rows?.[0];
  if (row && (!Number.isFinite(row.clicks) || !Number.isFinite(row.impressions))) throw new GscError('Search Analytics: invalid totals.');
  log(`PASS Search Analytics: ${window.startDate} to ${window.endDate} (PT, final data requested); ${row ? `${row.clicks} clicks, ${row.impressions} impressions` : 'no rows returned (not evidence of zero traffic)'}`);
  const maps = await request('Sitemaps', `${SITE}/sitemaps`, token, null, fetcher);
  const map = maps.sitemap?.find(s => s.path === SITEMAP);
  if (!map) throw new GscError('Expected canonical sitemap not found in property.');
  log(`PASS Sitemaps: ${SITEMAP}; last downloaded ${map.lastDownloaded ?? 'not reported'}; pending ${map.isPending ?? 'not reported'}; errors ${map.errors ?? 'not reported'}`);
  const result = await request('URL Inspection', INSPECT, token, {inspectionUrl: GUIDE, siteUrl: PROPERTY, languageCode:'en-US'}, fetcher);
  const index = result.inspectionResult?.indexStatusResult;
  if (!index || typeof index.verdict !== 'string') throw new GscError('URL Inspection: no index status returned.');
  log(`PASS URL Inspection: ${GUIDE}; verdict ${index.verdict}; coverage ${index.coverageState ?? 'not reported'}`);
  log('GSC-1 CONNECTIVITY PASSED (4/4 endpoints; read-only). Index verdict is not a live page test.');
}
export async function credentialDirectory() {
  if (process.platform !== 'win32' || !process.env.LOCALAPPDATA) throw new GscError('This checkpoint requires Windows and LOCALAPPDATA.');
  const dir = await realpath(path.join(process.env.LOCALAPPDATA,'NorthwardMeridian','GSC')).catch(() => { throw new GscError('Local GSC credential directory not found.'); });
  const repo = await realpath(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
  // The current working directory is also checked (run from repository root).
  for (const root of [repo, await realpath(process.cwd())]) {
    const rel = path.relative(root, dir);
    if (!rel || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`))) throw new GscError('Credential directory must be outside the repository.');
  }
  return dir;
}
async function main() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length && !['--authorize','--dpapi-self-test'].includes(args[0]))) throw new GscError('Usage: node scripts/gsc-connect.mjs [--authorize|--dpapi-self-test]');
  if (args[0] === '--dpapi-self-test') {
    const synthetic = Buffer.from('NM GSC synthetic DPAPI check');
    const sealed = dpapi('protect', synthetic);
    if (sealed.equals(synthetic) || !dpapi('unprotect', sealed).equals(synthetic)) throw new GscError('DPAPI round trip failed.');
    console.log('PASS Windows DPAPI CurrentUser synthetic round trip.'); return;
  }
  const dir = await credentialDirectory();
  const client = parseClient(await readFile(path.join(dir,'oauth-client.json'),'utf8').catch(() => { throw new GscError('Desktop OAuth client file missing or unreadable.'); }));
  const tokenFile = path.join(dir,'refresh-token.dpapi');
  let tokens;
  if (args[0] === '--authorize') {
    const pkce = createPkce();
    const {code, redirect} = await receiveCode(pkce, url => {
      console.log('Open the following Google authorization URL in your browser (do not share it). Select your Search Console account and grant read-only access. Return to this terminal after the callback.');
      console.log(authUrl(client, pkce, url));
    });
    tokens = await exchangeToken(client, {grant_type:'authorization_code', code, code_verifier:pkce.verifier, redirect_uri:redirect});
  } else {
    const record = await readRecord(tokenFile, client.id);
    tokens = await exchangeToken(client, {grant_type:'refresh_token', refresh_token:record.refresh}, record);
  }
  // Save only after the expected property and all read-only endpoints succeed.
  await checkConnection(tokens.access);
  await saveRecord(tokenFile, client.id, tokens.record);
  console.log('PASS Protected refresh token saved outside repository.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => { console.error(`GSC-1 FAILED: ${error instanceof GscError ? error.message : 'Unexpected local failure; check configuration without sharing credentials.'}`); process.exitCode = 1; });
}
