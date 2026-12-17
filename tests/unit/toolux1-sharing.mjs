import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guides} from '../../lib/guides.ts';
import {publicPresets,publicPresetId,publicPresetLink,publicPresetOrigin as origin} from '../../lib/public-presets.ts';
import {safePageContext,createAnalyticsTransport} from '../../lib/analytics-transport.ts';
import {sendGuideAction,guideEventParams} from '../../lib/analytics.ts';
import {CONSENT_KEY} from '../../lib/analytics-consent.ts';
import {calculateRaise,raisePresets} from '../../app/guides/how-much-raise-changing-jobs-worth-it/raiseModel.ts';
import {calculateRaise as calculateSpanishRaise,publicRaiseExamples} from '../../app/es/guides/cuanto-aumento-sueldo-cambiar-trabajo/raiseModel.ts';
import {calculateFinancing,financingPresets} from '../../app/guides/zero-percent-financing-vs-cash/financingModel.ts';
const routes=guides.filter(g=>g.published),[en,es,fin]=Object.keys(publicPresets);
const ctx=path=>safePageContext(origin+path,'https://example.test/private?SECRET=1',routes);
const invalid=['?preset=SECRET','?preset=','?preset=higher-costs&salary=987654','?preset=higher-costs&preset=higher-costs','?Preset=higher-costs','?preset=higher%2Dcosts','?preset=higher-costs&','?preset=lower-costs%00','?preset=__proto__','?preset=constructor'];
test('public sharing inventory is exactly registered and backed by valid examples',()=>{
 for(const [path,examples] of [[en,raisePresets],[es,publicRaiseExamples],[fin,financingPresets]]){
  const g=routes.find(g=>g.href===path);assert.equal(g.tool.anchor,publicPresets[path].anchor);assert.deepEqual(publicPresets[path].ids,examples.map(p=>p.id));
  for(const {id} of examples){const u=new URL(publicPresetLink(path,id));assert.equal(u.origin,origin);assert.equal(u.pathname,path);assert.equal(u.search,`?preset=${id}`);assert.equal(u.hash,`#${g.tool.anchor}`);assert.equal(publicPresetId(path,u.search),id);}
 }
 assert.equal(Math.round(calculateRaise(raisePresets[0].draft).salary),100333);assert.equal(Math.round(calculateRaise(raisePresets[1].draft).salary),86533);
 assert.equal(calculateSpanishRaise(publicRaiseExamples[0].draft).result.breakEven,64400);assert.equal(calculateSpanishRaise(publicRaiseExamples[1].draft).result.breakEven,57200);
 assert.equal(Math.round(calculateFinancing(financingPresets[1].draft,'true-zero-apr').netAdvantage*100),-19902);
});
test('exact query allowlist rejects unknown, malformed, duplicate and cross-route identifiers',()=>{
 for(const q of invalid){assert.equal(publicPresetId(en,q),null,q);assert.equal(ctx(en+q),null,q);}
 for(const p of ['__proto__','constructor','/tools','/guides/photo-date-checker',origin+en,en+'/']){assert.equal(publicPresetId(p,'?preset=higher-costs'),null);assert.equal(publicPresetLink(p,'higher-costs'),null);}
 assert.equal(publicPresetLink(en,'same-price'),null);assert.equal(ctx(fin+'?preset=lower-costs'),null);assert.equal(ctx('/guides?category=Technology').page_location,origin+'/guides');
});
test('approved preset page context contains only canonical route metadata',()=>{
 for(const [path,{ids}] of Object.entries(publicPresets))for(const id of ids){const c=ctx(path+'?preset='+id+'#PRIVATE');assert.deepEqual(c,{page_location:origin+path,page_title:routes.find(g=>g.href===path).title,page_referrer:'https://example.test'});assert.doesNotMatch(JSON.stringify(c),/preset=|PRIVATE|SECRET/);}
});
test('production custom events explicitly carry current sanitized metadata and fail closed',()=>{
 const calls=[],tags=[];const w={location:new URL(origin+'/'),localStorage:{getItem:k=>k===CONSENT_KEY?'accepted':null}};
 const doc={referrer:'https://example.test/PRIVATE',getElementById:()=>null,createElement:()=>({addEventListener:()=>{}}),head:{appendChild:t=>tags.push(t)}};
 const c=createAnalyticsTransport(w,doc,'G-TESTONLY',routes,true);w.__nmAnalyticsGate=c.sync;
 globalThis.window=w;try{
 assert.equal(c.sync(),true);w.gtag=(...args)=>calls.push(args);const g=routes.find(g=>g.href===en);
 w.location=new URL(origin+en+'?preset=lower-costs#PRIVATE');assert.equal(sendGuideAction('tool_export',g),true);
 const expected={...guideEventParams('tool_export',g),page_location:origin+en,page_title:g.title,page_referrer:origin+'/'};assert.deepEqual(calls.at(-1),['event','tool_export',expected]);
 w.location=new URL(origin+en+'?preset=higher-costs');assert.equal(sendGuideAction('tool_result',g),true);assert.equal(calls.at(-1)[2].page_referrer,origin+'/');assert.equal(calls.filter(x=>x[1]==='page_view').length,1);
 w.location=new URL(origin+en+'?preset=higher-costs&salary=SECRET');assert.equal(sendGuideAction('tool_start',g),false);assert.equal(w.__nmAnalyticsPageContext,undefined);assert.equal(w['ga-disable-G-TESTONLY'],true);w.location=new URL(origin+en);assert.equal(sendGuideAction('tool_start',g),false);assert.doesNotMatch(JSON.stringify(calls),/SECRET|PRIVATE|preset=/);
 }finally{delete globalThis.window;}
});
