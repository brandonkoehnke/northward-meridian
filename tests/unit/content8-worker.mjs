import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Worker } from 'node:worker_threads';
import { JobController } from '../../lib/utilities/job-controller.ts';
import { CSV_DEFAULTS } from '../../lib/utilities/csv.ts';
import { PATH_DEFAULTS } from '../../lib/utilities/filenames.ts';
import { SUBTITLE_DEFAULTS } from '../../lib/utilities/subtitles.ts';
import { createReport, serializeReport } from '../../lib/utilities/reports.ts';
const fixture=name=>new Blob([fs.readFileSync(new URL('../fixtures/content8/'+name,import.meta.url))]);
function controller(){return new JobController(()=>{
 const native=new Worker(new URL('../support/content8-node-worker.mjs',import.meta.url),{execArgv:['--experimental-strip-types'],stderr:true});
 const adapter={onmessage:null,onerror:null,onmessageerror:null,postMessage:m=>native.postMessage(m),terminate:()=>void native.terminate()};
 native.on('message',data=>adapter.onmessage?.({data}));native.on('error',e=>adapter.onerror?.(e));native.on('messageerror',e=>adapter.onmessageerror?.(e));return adapter;
});}
async function run(job){const c=controller();const progress=[];return new Promise((resolve,reject)=>c.start(job,reply=>{
 if(reply.type==='progress')progress.push(reply.progress);else if(reply.type==='result')resolve({result:reply.result,progress});else reject(new Error(reply.code));
}));}
let groups=0;async function check(name,fn){await fn();groups++;console.log('PASS',name);}
await check('real-thread CSV structured cloning and localized settings use the production worker',async()=>{
 const a=await run({kind:'csv',file:new Blob(['id,note\r\n001,"PRIVATE-CONTENT\nline"\r\n002,ok\r\n']),options:CSV_DEFAULTS});assert.equal(a.result.summary.dataRows,2);assert.equal(a.result.summary.columns,2);assert.ok(a.progress.length>0);assert.ok(a.result.diagnostics.some(d=>d.code==='CSV_LEADING_ZERO'));
 const es=await run({kind:'csv',file:fixture('spanish.csv'),options:{...CSV_DEFAULTS,decimal:','}});assert.equal(es.result.summary.delimiter,';');assert.ok(!serializeReport(createReport(a.result),'json').includes('PRIVATE-CONTENT'));
});
await check('real-thread text, filename and subtitle jobs dispatch independently',async()=>{
 const a=await run({kind:'text',file:new Blob(['a\r\nb\nc\r']),encoding:'auto'});for(const k of ['crlf','lf','cr'])assert.equal(a.result.summary[k],1);
 const b=await run({kind:'filenames',paths:'Photo.JPG\nphoto.jpg\ncaf\u00e9.jpg\ncafe\u0301.jpg',options:PATH_DEFAULTS});assert.equal(b.result.summary.collidingPaths,2);
 const c=await run({kind:'subtitles',file:fixture('valid.srt'),options:SUBTITLE_DEFAULTS});assert.equal(c.result.summary.validCues,2);assert.equal(c.result.summary.maxCps,6);
});
await check('real-thread image metadata/dimensions and sanitized malformed-file error contract',async()=>{
 const a=await run({kind:'metadata',file:fixture('gps-orientation.jpg')});assert.equal(a.result.summary.gpsObserved,true);assert.ok(a.result.diagnostics.some(d=>d.evidence?.value==='40.500000, -74.000000'));assert.ok(!JSON.stringify(createReport(a.result)).includes('40.500000'));
 const b=await run({kind:'photo-dimensions',file:fixture('gps-orientation.jpg')});assert.equal(b.result.summary.width,200);assert.equal(b.result.summary.height,300);
 await assert.rejects(run({kind:'metadata',file:fixture('bad-offset.tiff')}),/^Error: IMAGE_TRUNCATED$/);
});
await check('real-thread oversized field produces incomplete diagnostic report rather than completion success',async()=>{
 const a=await run({kind:'csv',file:new Blob(['header\n'+'x'.repeat(262145)]),options:CSV_DEFAULTS});assert.equal(a.result.complete,false);assert.ok(a.result.diagnostics.some(d=>d.code==='CSV_FIELD_LIMIT'));assert.equal(createReport(a.result).complete,false);
});
await check('real-thread cancellation on first progress suppresses late results and permits same-controller recovery',async()=>{
 const c=controller();let final=0,processed=-1;
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{c.cancel();reject(new Error('Cancellation timed out'));},5000);
  c.start({kind:'text',file:new Blob([new Uint8Array(32*1024*1024).fill(97)]),encoding:'auto'},reply=>{
   if(reply.type==='progress'){processed=reply.progress.processed;c.cancel();clearTimeout(timer);resolve();}
   else{final++;clearTimeout(timer);reject(new Error('Expected progress before completion'));}
  });
 });
 await new Promise(r=>setTimeout(r,100));assert.equal(final,0);assert.ok(processed<32*1024*1024);
 const recovered=await new Promise((resolve,reject)=>c.start({kind:'text',file:new Blob(['ok\n']),encoding:'auto'},reply=>{if(reply.type==='result')resolve(reply.result);else if(reply.type==='error')reject(new Error(reply.code));}));assert.equal(recovered.summary.lf,1);
});
await check('representative 8 MiB streaming job finishes with exact line count and responsive main event loop',async()=>{
 let ticks=0;const timer=setInterval(()=>ticks++,5);const start=performance.now();
 try{const a=await run({kind:'text',file:new Blob(['a,b\n'.repeat(2*1024*1024)]),encoding:'auto'});assert.equal(a.result.summary.lf,2*1024*1024);assert.ok(a.progress.length>0);assert.ok(ticks>0);console.log('MEASURED',JSON.stringify({scope:'Node worker_threads, not browser',bytes:8*1024*1024,milliseconds:Math.round(performance.now()-start),eventLoopTicks:ticks,progressMessages:a.progress.length}));}finally{clearInterval(timer);}
});
console.log(`CONTENT-8 real-thread worker checkpoint: ${groups} groups passed. Browser worker integration remains a separate gate.`);
