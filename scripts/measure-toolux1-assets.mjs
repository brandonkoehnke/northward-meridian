// Compare deterministic local-build asset weights, not real network compression or Core Web Vitals.
// Run the same script against baseline and candidate using locked Chromium. All external requests are blocked.
import {createRequire} from 'node:module';
import {spawn,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createServer} from 'node:net';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,join,resolve,relative} from 'node:path';
import {gzipSync} from 'node:zlib';

const routes=['/','/tools','/es/herramientas','/guides/how-much-raise-changing-jobs-worth-it','/es/guides/cuanto-aumento-sueldo-cambiar-trabajo','/guides/zero-percent-financing-vs-cash','/guides/is-a-heat-pump-water-heater-worth-it','/guides/i2c-pull-up-resistor-range-checker','/guides/photo-date-checker','/guides/csv-import-preflight-checker','/guides/exif-gps-privacy-checker','/guides/verify-sha256-checksum'];
const args=process.argv.slice(2);
const output=(file,value)=>{mkdirSync(dirname(resolve(file)),{recursive:true});writeFileSync(file,JSON.stringify(value,null,2)+'\n');};
const sum=(assets)=>({bytes:assets.reduce((n,x)=>n+x.bytes,0),gzipBytes:assets.reduce((n,x)=>n+x.gzipBytes,0),count:assets.length});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function availablePort(){const s=createServer();await new Promise((res,rej)=>s.once('error',rej).listen(0,'127.0.0.1',res));const port=s.address().port;await new Promise((res,rej)=>s.close(e=>e?rej(e):res()));return port;}

async function measure(repo,commit){
  const actual=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
  if(!actual.startsWith(commit)||commit.length<7)throw Error('Unexpected repository revision: '+actual);
  const lockSha256=createHash('sha256').update(readFileSync(join(repo,'package-lock.json'))).digest('hex');
  const require=createRequire(join(repo,'package.json'));
  const {chromium}=require('@playwright/test');
  const port=await availablePort(), origin=`http://127.0.0.1:${port}`;
  const server=spawn(process.execPath,[join(repo,'node_modules/next/dist/bin/next'),'start','--hostname','127.0.0.1','--port',String(port)],{cwd:repo,env:{...process.env,NEXT_PUBLIC_GA_MEASUREMENT_ID:'',NEXT_PUBLIC_NM_ANALYTICS_READY:'0'},stdio:['ignore','pipe','pipe'],windowsHide:true});
  let serverLog='',browser;
  const append=chunk=>{serverLog=(serverLog+chunk.toString()).slice(-8000);};
  server.stdout.on('data',append);server.stderr.on('data',append);server.on('error',append);
  try {
    let ready=false;
    for(let i=0;i<120;i++){if(server.exitCode!==null)break;try{const res=await fetch(origin,{signal:AbortSignal.timeout(1500)});await res.body?.cancel();if(res.ok){ready=true;break;}}catch{/* startup */}await delay(500);}
    if(!ready)throw Error('Local production server unavailable: '+serverLog);
    browser=await chromium.launch();const rows=[];
    for(const route of routes){
      const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:'block'});
      try {
        const received=new Map(),workerUrls=new Set();
        await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
        const page=await context.newPage();
        page.on('worker',worker=>workerUrls.add(worker.url()));
        context.on('response',res=>{
          const u=new URL(res.url());if(u.origin!==origin||!u.pathname.startsWith('/_next/static/')||! /\.(?:js|mjs|css|ts)$/.test(u.pathname))return;
          if(!res.ok())return;
          let workerInitiated=false;try{res.request().frame();}catch{workerInitiated=true;}
          received.set(u.pathname,{workerInitiated});
        });
        const sizes=(paths)=>paths.map(path=>{
          const sub=decodeURIComponent(path.slice('/_next/static/'.length)),root=join(repo,'.next','static'),file=resolve(root,sub);
          if(relative(root,file).startsWith('..'))throw Error('Unexpected asset path');
          const b=readFileSync(file);return {path,bytes:b.length,gzipBytes:gzipSync(b).length,workerCandidate:received.get(path)?.workerInitiated===true||[...workerUrls].some(u=>new URL(u,origin).pathname===path)};
        }).sort((a,b)=>a.path.localeCompare(b.path));
        const nav=await page.goto(origin+route,{waitUntil:'load',timeout:60000});if(!nav?.ok())throw Error(`Navigation failed: ${route}`);
        await page.waitForLoadState('networkidle',{timeout:30000});
        const initialPaths=[...received.keys()];if(!initialPaths.length)throw Error(`No JS/CSS captured: ${route}`);
        const initial=sizes(initialPaths);let action=null, actionMs=null;
        if(route.endsWith('/photo-date-checker')){
          await page.locator('#photo-date-jpeg').setInputFiles(join(repo,'tests/fixtures/content8/gps-orientation.jpg'));
          const started=performance.now();await page.getByRole('button',{name:'Check photo dates',exact:true}).click();
          await page.getByText('Detected date information',{exact:true}).waitFor({timeout:30000});action='synthetic JPEG date inspection';actionMs=performance.now()-started;
        }else if(route.endsWith('/csv-import-preflight-checker')||route.endsWith('/exif-gps-privacy-checker')){
          const file=route.endsWith('/csv-import-preflight-checker')?{name:'demo.csv',mimeType:'text/csv',buffer:Buffer.from('name,count\nExample,2\nSample,3\n')}:join(repo,'tests/fixtures/content8/gps-orientation.jpg');
          await page.getByLabel('Choose a local file',{exact:true}).setInputFiles(file);
          const started=performance.now();await page.getByRole('button',{name:'Analyze file',exact:true}).click();
          await page.locator('[data-nm-result="ready"]').first().waitFor({timeout:30000});action='synthetic local file analysis';actionMs=performance.now()-started;
        }else if(route.endsWith('/verify-sha256-checksum')){
          const bytes=Buffer.alloc(8*1024*1024,0x61),digest=createHash('sha256').update(bytes).digest('hex');
          await page.getByLabel('Choose file to hash',{exact:true}).setInputFiles({name:'synthetic-8mib.txt',mimeType:'text/plain',buffer:bytes});
          const started=performance.now();await page.getByRole('button',{name:'Calculate SHA-256',exact:true}).click();
          await page.getByText(digest,{exact:true}).waitFor({timeout:30000});action='8 MiB SHA-256';actionMs=performance.now()-started;
        }
        if(action)await page.waitForLoadState('networkidle',{timeout:30000});
        const extra=sizes([...received.keys()].filter(p=>!initialPaths.includes(p)));
        rows.push({route,action,actionMs,initial:{...sum(initial),assets:initial},onDemand:{...sum(extra),assets:extra},workerCandidates:extra.filter(a=>a.workerCandidate).map(a=>a.path)});
      }finally{await context.close();}
    }
    const sharedPaths=rows[0].initial.assets.filter(a=>rows.every(r=>r.initial.assets.some(b=>b.path===a.path)));
    return {commit:actual,lockSha256,node:process.version,browser:browser.version(),scope:'Distinct same-origin successful static JS/CSS requests in a fresh context from navigation through network idle, then synthetic action through network idle. Gzip is deterministic local file compression, not bytes on wire. Includes any prefetch in that window. Worker candidate is an observed URL or frameless request, not a complete worker dependency graph.',routes:rows,sharedInitial:{...sum(sharedPaths),assets:sharedPaths}};
  }finally{if(browser)await browser.close();server.kill();}
}
function compare(before,after){
  if(before.commit===after.commit||before.lockSha256!==after.lockSha256||before.node!==after.node||before.browser!==after.browser)throw Error('Expected distinct commits and identical lockfile, runtime and browser.');
  const rows=routes.map(route=>{const b=before.routes.find(r=>r.route===route),a=after.routes.find(r=>r.route===route);if(!b||!a||a.action!==b.action)throw Error('Mismatched route or action: '+route);const delta=a.initial.gzipBytes-b.initial.gzipBytes;return {route,beforeInitialGzip:b.initial.gzipBytes,afterInitialGzip:a.initial.gzipBytes,deltaInitialGzip:delta,reviewBudgetExceeded:delta>20*1024,beforeActionMs:b.actionMs,afterActionMs:a.actionMs,beforeOnDemandGzip:b.onDemand.gzipBytes,afterOnDemandGzip:a.onDemand.gzipBytes,beforeWorkerCandidates:b.workerCandidates,afterWorkerCandidates:a.workerCandidates};});
  return {beforeCommit:before.commit,afterCommit:after.commit,scope:after.scope,beforeSharedInitialGzip:before.sharedInitial.gzipBytes,afterSharedInitialGzip:after.sharedInitial.gzipBytes,rows,reviewRequired:rows.some(r=>r.reviewBudgetExceeded)};
}
try{
  if(args[0]==='measure'&&args.length===4){const report=await measure(resolve(args[1]),args[3]);output(args[2],report);console.log('Measured '+routes.length+' routes; action timings are exploratory single observations.');}
  else if(args[0]==='compare'&&args.length===4){const report=compare(JSON.parse(readFileSync(args[1],'utf8')),JSON.parse(readFileSync(args[2],'utf8')));output(args[3],report);console.log(JSON.stringify(report,null,2));}
  else throw Error('Usage: node measure-toolux1-assets.mjs measure REPO OUT EXPECTED_COMMIT | compare BEFORE AFTER OUT');
}catch(error){console.error('Route asset measurement failed:',error.message);process.exitCode=1;}
