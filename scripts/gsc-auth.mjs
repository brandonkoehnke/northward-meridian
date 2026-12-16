import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { spawnSync } from 'node:child_process';
import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import path from 'node:path';

export const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN = 'https://oauth2.googleapis.com/token';
export class GscError extends Error {}
const failure = message => new GscError(message);
export function parseClient(raw) {
  let c;
  try { c = JSON.parse(raw).installed; } catch { throw failure('Invalid desktop OAuth client JSON.'); }
  if (!c || typeof c.client_id !== 'string' || !/^[a-zA-Z0-9._-]+\.apps\.googleusercontent\.com$/.test(c.client_id) || typeof c.client_secret !== 'string' || !c.client_secret || !['https://accounts.google.com/o/oauth2/auth', AUTH].includes(c.auth_uri) || c.token_uri !== TOKEN) throw failure('Unexpected desktop OAuth client configuration.');
  return { id: c.client_id, secret: c.client_secret };
}
export function createPkce() {
  const verifier = randomBytes(32).toString('base64url');
  return { verifier, challenge: createHash('sha256').update(verifier).digest('base64url'), state: randomBytes(32).toString('base64url') };
}
export function authUrl(client, pkce, redirect) {
  const url = new URL(AUTH);
  url.search = new URLSearchParams({client_id: client.id, redirect_uri: redirect, response_type: 'code', scope: SCOPE, code_challenge: pkce.challenge, code_challenge_method: 'S256', state: pkce.state, access_type: 'offline', prompt: 'consent select_account', include_granted_scopes: 'false'}).toString();
  return url.toString();
}
function equalsState(actual, expected) {
  if (typeof actual !== 'string') return false;
  const a = Buffer.from(actual), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
// Bind only IPv4 loopback, use a random OS-selected port, reject unrelated requests.
export async function receiveCode(pkce, onReady, timeoutMs = 300000) {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  }).catch(() => { throw failure('Could not bind local OAuth callback.'); });
  const host = `127.0.0.1:${server.address().port}`;
  const redirect = `http://${host}/`;
  try {
    return await new Promise((resolve, reject) => {
      let settled = false;
      const finish = (error, code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (error) reject(error); else resolve({code, redirect});
      };
      const timer = setTimeout(() => finish(failure('Authorization timed out. Rerun with --authorize.')), timeoutMs);
      const respond = (res, status, message) => {
        res.writeHead(status, {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'", 'Connection': 'close'});
        res.end(message);
      };
      server.on('request', (req, res) => {
        if (settled || req.method !== 'GET' || req.headers.host !== host || !req.url?.startsWith('/') || req.url.startsWith('//') || req.url.length > 16384) { respond(res, 400, 'Invalid callback.'); return; }
        let url;
        try { url = new URL(req.url, redirect); } catch { respond(res, 400, 'Invalid callback.'); return; }
        if (url.origin !== new URL(redirect).origin || url.pathname !== '/' || url.searchParams.getAll('state').length !== 1 || !equalsState(url.searchParams.get('state'), pkce.state)) { respond(res, 400, 'Invalid callback.'); return; }
        const codes = url.searchParams.getAll('code'), errors = url.searchParams.getAll('error');
        if (errors.length === 1 && codes.length === 0) { respond(res, 400, 'Authorization declined or unavailable. Return to PowerShell.'); finish(failure('Google authorization was declined or unavailable.')); return; }
        if (errors.length || codes.length !== 1 || !codes[0]) { respond(res, 400, 'Invalid callback.'); return; }
        respond(res, 200, 'Authorization received. Return to PowerShell to check the API result.');
        finish(null, codes[0]);
      });
      server.on('error', () => finish(failure('Local OAuth callback failed.')));
      try { onReady(redirect); } catch { finish(failure('Could not display authorization instructions.')); }
    });
  } finally {
    await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); });
  }
}
export function validateToken(data, previous = null) {
  const scope = data?.scope ?? previous?.scope;
  if (typeof scope !== 'string' || scope.trim().split(/\s+/).length !== 1 || scope.trim() !== SCOPE) throw failure('Unexpected or missing OAuth scope. Do not use this authorization.');
  if (typeof data.access_token !== 'string' || !data.access_token || typeof data.token_type !== 'string' || data.token_type.toLowerCase() !== 'bearer' || !Number.isFinite(data.expires_in) || data.expires_in <= 0) throw failure('Invalid Google token response.');
  const refresh = data.refresh_token ?? previous?.refresh;
  if (typeof refresh !== 'string' || !refresh) throw failure('No refresh token returned. Rerun with --authorize.');
  return { access: data.access_token, record: { refresh, scope: SCOPE } };
}
export async function exchangeToken(client, fields, previous = null, fetcher = fetch) {
  let response, data;
  try {
    response = await fetcher(TOKEN, {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({client_id: client.id, client_secret: client.secret, ...fields}), redirect: 'error', signal: AbortSignal.timeout(30000)});
    data = await response.json();
  } catch { throw failure('Google token endpoint unavailable or returned an invalid response.'); }
  if (!response.ok) {
    if (data?.error === 'invalid_grant') throw failure('Authorization expired, revoked, or invalid. Rerun with --authorize.');
    throw failure(`Google token request failed (HTTP ${response.status}). Check OAuth client, test user and network.`);
  }
  return validateToken(data, previous);
}
// DPAPI CurrentUser; only a fixed command is executed. Secret input is via stdin,
// never command-line arguments, environment variables or a plaintext temp file.
export function dpapi(mode, input) {
  if (process.platform !== 'win32' || !process.env.SystemRoot) throw failure('Windows DPAPI is required; no plaintext fallback.');
  if (!['protect', 'unprotect'].includes(mode)) throw failure('Invalid DPAPI mode.');
  const operation = mode === 'protect' ? 'Protect' : 'Unprotect';
  const script = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $r=[System.Security.Cryptography.ProtectedData]::${operation}($b,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Convert]::ToBase64String($r))`;
  const executable = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const result = spawnSync(executable, ['-NoLogo','-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(script,'utf16le').toString('base64')], { input: Buffer.from(input).toString('base64'), encoding: 'utf8', windowsHide: true, timeout: 15000, maxBuffer: 1024 * 1024 });
  const output = result.stdout?.trim();
  if (result.error || result.status !== 0 || !output || !/^[A-Za-z0-9+/]+={0,2}$/.test(output) || output.length % 4) throw failure('Windows DPAPI operation failed. No plaintext fallback was used.');
  return Buffer.from(output, 'base64');
}
export async function readRecord(file, clientId, protect = dpapi) {
  let raw;
  try { raw = await readFile(file); } catch { throw failure('No readable protected token. Run with --authorize.'); }
  let record;
  try { record = JSON.parse(protect('unprotect', raw).toString('utf8')); } catch { throw failure('Protected token cannot be decrypted or parsed. Run with --authorize.'); }
  if (record.version !== 1 || record.clientId !== clientId || record.scope !== SCOPE || typeof record.refresh !== 'string' || !record.refresh) throw failure('Protected token does not match this OAuth client or scope. Run with --authorize.');
  return record;
}
export async function saveRecord(file, clientId, record, protect = dpapi) {
  const encrypted = protect('protect', Buffer.from(JSON.stringify({version: 1, clientId, scope: record.scope, refresh: record.refresh})));
  const temp = `${file}.${randomBytes(8).toString('hex')}.tmp`;
  try {
    await writeFile(temp, encrypted, {flag: 'wx', mode: 0o600});
    await rename(temp, file);
  } catch { throw failure('Could not store protected token. Check the local credential directory.'); }
  finally { await rm(temp, {force: true}).catch(() => {}); }
}
