// Synthetic canonical-origin harness, no live GA request. The modules are compiled
// from the same production TypeScript files, not a reimplementation of the gate.
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {guides} from '../../lib/guides.ts';
const origin='https://www.northwardmeridian.com';
const modules=Object.fromEntries(['analytics','analytics-transport','analytics-consent','public-presets'].map(name=>[name+'.ts',ts.transpileModule(readFileSync(new URL(`../../lib/${name}.ts`,import.meta.url),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText]));
const routes=guides.filter(g=>g.published).map(({href,title,locale,category})=>({href,title,locale,category}));
export async function mountTransport(page,{start='/guides',approved=true,site=origin,preference=false,consent="accepted",storageFailure=false,failTag=false}={}){
 const requests=[];
 await page.addInitScript(({preference,consent,storageFailure})=>{if(consent!==null)localStorage.setItem('nm:analytics-consent:v1',consent);if(preference)localStorage.setItem('nm:analytics-opt-out','1');if(storageFailure)Object.defineProperty(window,'localStorage',{get(){throw Error('test storage denied');}});},{preference,consent,storageFailure});
 await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  requests.push({url:req.url(),method:req.method(),headers:await req.allHeaders(),body:req.postData()??''});
  if(u.origin==='https://www.googletagmanager.com'&&u.pathname==='/gtag/js'){
   if(failTag)return route.abort('failed');
   return route.fulfill({contentType:'application/javascript',body:'window.__nmStubLoaded = (window.__nmStubLoaded || 0) + 1;'});
  }
  if(u.origin===site&&u.pathname.startsWith('/__nm-qa/')){
   const name=u.pathname.split('/').at(-1);if(modules[name])return route.fulfill({contentType:'application/javascript',body:modules[name]});
  }
  if(u.origin===site&&req.resourceType()==='document')return route.fulfill({contentType:'text/html',headers:{'Referrer-Policy':'strict-origin'},body:`<!doctype html><html><head><title>UNTRUSTED-PRIVATE-TITLE</title></head><body><main>Test transport</main><script type="module">import {createAnalyticsTransport} from '/__nm-qa/analytics-transport.ts'; import {sendGuideAction} from '/__nm-qa/analytics.ts'; import {saveAnalyticsPreference} from '/__nm-qa/analytics-consent.ts'; const controller=createAnalyticsTransport(window,document,'G-TESTONLY',${JSON.stringify(routes).replace(/</g,'\\u003c')},${JSON.stringify(approved)}); window.__nmAnalyticsGate=controller.sync; window.__nmTransportReady=controller.sync(); window.__nmTransportMounted=true; window.__nmNavigate=path=>{history.pushState(null,'',path);return controller.sync();}; window.__nmSend=sendGuideAction; window.__nmChoose=choice=>{saveAnalyticsPreference(window.localStorage,choice);return controller.sync();}; window.addEventListener('popstate',controller.sync); window.addEventListener('hashchange',controller.sync); window.addEventListener('storage',controller.sync);</script></body></html>`});
  return route.abort('blockedbyclient');
 });
 await page.goto(site+start,{referer:'https://example.test/PRIVATE-REFERRER?canary=PRIVATE-REFERRER#PRIVATE-REFERRER'});
 await page.waitForFunction(()=>window.__nmTransportMounted===true);
 return requests;
}
export const transportQueue=page=>page.evaluate(()=>Array.from(window.dataLayer??[],a=>Array.from(a)));
