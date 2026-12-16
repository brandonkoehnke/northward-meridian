import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { SCOPE, parseClient, createPkce, authUrl, receiveCode, validateToken, exchangeToken, dpapi, saveRecord, readRecord } from '../../scripts/gsc-auth.mjs';
import { PROPERTY, dateWindow, checkConnection } from '../../scripts/gsc-connect.mjs';

const raw = JSON.stringify({installed:{client_id:'synthetic.apps.googleusercontent.com',client_secret:'synthetic-secret',auth_uri:'https://accounts.google.com/o/oauth2/auth',token_uri:'https://oauth2.googleapis.com/token'}});
const client = parseClient(raw);
const token = {access_token:'synthetic-access',refresh_token:'synthetic-refresh',scope:SCOPE,token_type:'Bearer',expires_in:3600};
const response = (obj,status=200) => new Response(JSON.stringify(obj),{status});

test('desktop client accepts expected endpoints only', () => {
  assert.equal(client.id,'synthetic.apps.googleusercontent.com');
  assert.throws(()=>parseClient(raw.replace('oauth2.googleapis.com','example.org')));
  assert.throws(()=>parseClient(raw.replace('installed','web')));
  assert.throws(()=>parseClient('{'));
});
test('PKCE uses random verifier and state, S256 challenge and read-only scope', () => {
  const p=createPkce();
  assert.equal(p.verifier.length,43);
  assert.equal(p.challenge,createHash('sha256').update(p.verifier).digest('base64url'));
  assert.notEqual(p.state,createPkce().state);
  const url=new URL(authUrl(client,p,'http://127.0.0.1:12345/'));
  assert.equal(url.origin,'https://accounts.google.com');
  assert.equal(url.searchParams.get('scope'),SCOPE);
  assert.equal(url.searchParams.get('code_challenge_method'),'S256');
  assert.equal(url.searchParams.get('state'),p.state);
  assert.equal(url.searchParams.get('access_type'),'offline');
  assert.equal(url.searchParams.get('include_granted_scopes'),'false');
  assert.ok(!url.toString().includes(client.secret));
  assert.ok(!url.toString().includes(p.verifier));
});
test('loopback rejects wrong state, duplicate state/code, unrelated path and accepts valid callback', async () => {
  const pkce=createPkce();
  let exercise;
  const received=await receiveCode(pkce,redirect=>{
    exercise=(async()=>{
      assert.equal(new URL(redirect).hostname,'127.0.0.1');
      for(const suffix of ['?state=wrong&code=bad',`?state=${pkce.state}&state=${pkce.state}&code=bad`,`?state=${pkce.state}&code=a&code=b`,`other?state=${pkce.state}&code=bad`]) {
        const r=await fetch(redirect+suffix);assert.equal(r.status,400);await r.text();
      }
      const r=await fetch(redirect+`?state=${pkce.state}&code=synthetic-code`);
      assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
      assert.ok(!(await r.text()).includes('synthetic-code'));
    })();
  },5000);
  await exercise;
  assert.equal(received.code,'synthetic-code');
});
test('loopback fails on timeout', async()=>{await assert.rejects(receiveCode(createPkce(),()=>{},30),/timed out/);});
test('loopback handles explicit denial without exposing response content', async()=>{
  const p=createPkce();let request;
  await assert.rejects(receiveCode(p,url=>{request=fetch(url+`?state=${p.state}&error=access_denied`);},5000),/declined/);
  assert.equal((await request).status,400);
});
test('token validation rejects missing, broad and unexpected scopes and invalid tokens',()=>{
  assert.equal(validateToken(token).record.refresh,token.refresh_token);
  for(const scope of [undefined,'https://www.googleapis.com/auth/webmasters',SCOPE+' openid','']) assert.throws(()=>validateToken({...token,scope}));
  assert.throws(()=>validateToken({...token,token_type:'other'}));
  assert.throws(()=>validateToken({...token,expires_in:0}));
  assert.throws(()=>validateToken({...token,refresh_token:undefined}));
});
test('refresh may omit unchanged scope and refresh token',()=>{
  const previous={scope:SCOPE,refresh:'old'};
  assert.deepEqual(validateToken({...token,scope:undefined,refresh_token:undefined},previous).record,previous);
  assert.equal(validateToken({...token,refresh_token:'rotated'},previous).record.refresh,'rotated');
});
test('token exchange posts to fixed HTTPS endpoint and does not follow redirects',async()=>{
  const result=await exchangeToken(client,{grant_type:'authorization_code',code:'mock',code_verifier:'mock-verifier',redirect_uri:'http://127.0.0.1:12345/'},null,async(url,init)=>{
    assert.equal(url,'https://oauth2.googleapis.com/token');assert.equal(init.redirect,'error');assert.equal(init.method,'POST');assert.equal(init.body.get('code_verifier'),'mock-verifier');assert.equal(init.body.get('client_secret'),client.secret);return response(token);
  });assert.equal(result.access,token.access_token);
});
test('token errors are sanitized, expired grants give reauthorization guidance',async()=>{
  await assert.rejects(exchangeToken(client,{},null,async()=>response({error:'invalid_grant',error_description:'PRIVATE'},400)),/Rerun with --authorize/);
  await assert.rejects(exchangeToken(client,{},null,async()=>{throw Error('PRIVATE');}),e=>!e.message.includes('PRIVATE'));
});
test('protected record is client-bound, scope-bound and no plaintext fallback',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'nm-gsc-test-'));const file=path.join(dir,'token.dpapi');
  // Synthetic reversible mock, not encryption; Windows DPAPI gets a separate real test.
  const mock=(mode,buf)=>mode==='protect'?Buffer.from(buf.toString('base64')):Buffer.from(buf.toString(),'base64');
  try {
    await saveRecord(file,client.id,{scope:SCOPE,refresh:'synthetic-refresh'},mock);
    assert.ok(!(await readFile(file,'utf8')).includes('synthetic-refresh'));
    assert.equal((await readRecord(file,client.id,mock)).refresh,'synthetic-refresh');
    await assert.rejects(readRecord(file,'different-client',mock),/does not match/);
    await assert.rejects(saveRecord(file,client.id,{scope:SCOPE,refresh:'new'},()=>{throw Error('mock failure');}));
    assert.equal((await readRecord(file,client.id,mock)).refresh,'synthetic-refresh');
    await saveRecord(file,client.id,{scope:'invalid',refresh:'synthetic-refresh'},mock);
    await assert.rejects(readRecord(file,client.id,mock),/does not match/);
  } finally {await rm(dir,{recursive:true,force:true});}
});
test('actual Windows DPAPI round trip, no fallback elsewhere',{skip:process.platform!=='win32'},()=>{
  const input=Buffer.from('synthetic');const encrypted=dpapi('protect',input);assert.ok(!encrypted.equals(input));assert.deepEqual(dpapi('unprotect',encrypted),input);
});
test('non-Windows DPAPI fails closed',{skip:process.platform==='win32'},()=>{assert.throws(()=>dpapi('protect',Buffer.from('synthetic')),/no plaintext fallback/);});
test('date window uses Pacific calendar and 28 inclusive days',()=>{
  assert.deepEqual(dateWindow(new Date('2026-12-16T07:59:00Z')),{startDate:'2026-11-15',endDate:'2026-12-12'});
  assert.deepEqual(dateWindow(new Date('2026-12-16T08:01:00Z')),{startDate:'2026-11-16',endDate:'2026-12-13'});
});
const expected=[
  ['https://www.googleapis.com/webmasters/v3/sites','GET',{siteEntry:[{siteUrl:PROPERTY,permissionLevel:'siteOwner'}]}],
  [`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(PROPERTY)}/searchAnalytics/query`,'POST',{rows:[{clicks:21,impressions:3213}]}],
  [`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(PROPERTY)}/sitemaps`,'GET',{sitemap:[{path:'https://www.northwardmeridian.com/sitemap.xml'}]}],
  ['https://searchconsole.googleapis.com/v1/urlInspection/index:inspect','POST',{inspectionResult:{indexStatusResult:{verdict:'NEUTRAL',coverageState:'Not indexed'}}}]
];
test('connectivity calls only four read-only endpoints, correctly encoded property and explicit query',async()=>{
  let i=0;const logs=[];
  await checkConnection('synthetic-access',s=>logs.push(s),async(url,init)=>{
    const [expectedUrl,method,data]=expected[i++];assert.equal(url,expectedUrl);assert.equal(init.method,method);assert.equal(init.redirect,'error');assert.equal(init.headers.Authorization,'Bearer synthetic-access');
    if(i===2)assert.deepEqual(JSON.parse(init.body),{startDate:'2026-11-16',endDate:'2026-12-13',type:'web',dataState:'final',rowLimit:1});
    if(i===4)assert.deepEqual(JSON.parse(init.body),{inspectionUrl:'https://www.northwardmeridian.com/guides/exif-gps-privacy-checker',siteUrl:PROPERTY,languageCode:'en-US'});
    return response(data);
  },new Date('2026-12-16T12:00:00Z'));
  assert.equal(i,4);assert.ok(logs.at(-1).includes('4/4'));assert.ok(logs.join(' ').includes('NEUTRAL'));assert.ok(!logs.join(' ').includes('synthetic-access'));
});
test('wrong property fails before subsequent requests',async()=>{
  let n=0;await assert.rejects(checkConnection('synthetic',()=>{},async()=>{n++;return response({siteEntry:[]});}),/not accessible/);assert.equal(n,1);
});
test('HTTP errors do not leak tokens or error bodies',async()=>{
  await assert.rejects(checkConnection('synthetic',()=>{},async()=>response({error:'PRIVATE'},403)),e=>e.message.includes('403')&&!e.message.includes('PRIVATE'));
});
