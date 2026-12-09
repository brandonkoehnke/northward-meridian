import assert from 'node:assert/strict';
import fs from 'node:fs';
import { inspectImage, analyzeMetadata, safePreviewDimensions } from '../../lib/utilities/images.ts';
import { planPhoto, PHOTO_DEFAULTS } from '../../lib/utilities/photo.ts';
import { analyzeSubtitles, timestampMs } from '../../lib/utilities/subtitles.ts';
import { JobController } from '../../lib/utilities/job-controller.ts';
import { createReport, serializeReport } from '../../lib/utilities/reports.ts';
const fixture=name=>fs.readFileSync(new URL('../fixtures/content8/'+name,import.meta.url));
const has=(r,c)=>r.diagnostics.some(d=>d.code===c);
let groups=0;
async function check(name,fn){await fn();groups++;console.log('PASS',name);}
await check('Pillow-generated JPEG and independent EXIF oracle',()=>{
 const expected=JSON.parse(fixture('metadata-oracle.json'));const info=inspectImage(fixture('gps-orientation.jpg'));
 assert.equal(info.width,expected.width);assert.equal(info.height,expected.height);assert.equal(info.orientation,expected.orientation);
 assert.equal(info.fields.find(f=>f.tag==='Artist').value,expected.artist);assert.equal(info.fields.find(f=>f.tag==='DateTimeOriginal').value,expected.capture);
 assert.equal(info.fields.find(f=>f.tag==='GPSCoordinates').value,'40.500000, -74.000000');assert.equal(info.gpsFound,true);
 assert.deepEqual(safePreviewDimensions(info),{width:200,height:300});
});
await check('clean JPEG PNG WebP and TIFF identify formats and dimensions',()=>{
 for(const [name,format] of [['clean.jpg','JPEG'],['clean.png','PNG'],['clean.webp','WebP'],['clean.tiff','TIFF']]){
  const info=inspectImage(fixture(name));assert.equal(info.format,format);assert.equal(info.width,300);assert.equal(info.height,200);
 }
});
await check('bad TIFF offsets, directory cycles, truncated headers and unsupported signatures',()=>{
 for(const name of ['bad-offset.tiff','cycle.tiff'])assert.throws(()=>inspectImage(fixture(name)),/IMAGE_TRUNCATED|EXIF_CYCLE/);
 for(const length of [0,1,2,10,25,50,100])assert.throws(()=>inspectImage(fixture('gps-orientation.jpg').subarray(0,length)));
 assert.throws(()=>inspectImage(Buffer.from('<svg onload="alert(1)">')),/IMAGE_UNSUPPORTED/);
 const clean=inspectImage(fixture('clean.png'));assert.throws(()=>safePreviewDimensions({...clean,width:100000,height:100000}),/PIXEL_LIMIT/);
});
await check('metadata default reports omit exact coordinates, identity and serials',async()=>{
 const r=await analyzeMetadata(new Blob([fixture('gps-orientation.jpg')]));assert.equal(r.summary.gpsObserved,true);
 for(const needle of ['PRIVATE-ARTIST','PRIVATE-SERIAL','40.500000','-74.000000']){
  for(const format of ['json','csv','txt'])assert.equal(serializeReport(createReport(r),format).includes(needle),false);
  assert.equal(serializeReport(createReport(r,'es',true),'json').includes(needle),true);
 }
 assert.ok(has(r,'META_LIMITATION'));
 const clean=await analyzeMetadata(new Blob([fixture('clean.jpg')]));assert.ok(has(clean,'META_NONE_OBSERVED'));assert.equal(clean.summary.gpsObserved,false);
});
await check('photo crop, border and centimetre math with independent expected results',()=>{
 const crop=planPhoto(PHOTO_DEFAULTS);assert.equal(crop.summary.ppi,500);assert.equal(crop.summary.cropWidth,5000);assert.equal(crop.summary.cropHeight,4000);assert.equal(crop.summary.cropX,500);assert.ok(Math.abs(crop.summary.lostPercent-100/6)<1e-9);
 const border=planPhoto({...PHOTO_DEFAULTS,mode:'border'});assert.equal(border.summary.ppi,600);assert.equal(border.summary.lostPercent,0);assert.ok(Math.abs(border.summary.borderVerticalIn-2/3)<1e-9);
 const cm=planPhoto({...PHOTO_DEFAULTS,unit:'cm',printWidth:25.4,printHeight:20.32});assert.ok(Math.abs(cm.summary.ppi-500)<1e-9);
 const edge=planPhoto({...PHOTO_DEFAULTS,x:100});assert.equal(edge.summary.cropX,1000);
 assert.throws(()=>planPhoto({...PHOTO_DEFAULTS,pixelWidth:0}),/BAD_SETTINGS/);assert.throws(()=>planPhoto({...PHOTO_DEFAULTS,printWidth:Number.MIN_VALUE,printHeight:Number.MIN_VALUE}),/BAD_SETTINGS/);assert.throws(()=>planPhoto({...PHOTO_DEFAULTS,targetPpi:Infinity}),/BAD_SETTINGS/);
});
await check('subtitle timestamp arithmetic and format boundaries',()=>{
 assert.equal(timestampMs('01:02:03,004','srt'),3723004);assert.equal(timestampMs('02:03.004','vtt'),123004);assert.equal(timestampMs('00:60.000','vtt'),null);assert.equal(timestampMs('00:00:01.000','srt'),null);assert.equal(timestampMs('-00:01.000','vtt'),null);
});
await check('subtitle valid cues, CPS and overlapping/nested timing',async()=>{
 const srt=await analyzeSubtitles(new Blob([fixture('valid.srt')]));assert.equal(srt.summary.cues,2);assert.equal(srt.summary.validCues,2);assert.equal(srt.summary.totalDurationMs,4000);assert.equal(srt.summary.maxCps,6);assert.equal(srt.counts.error,0);
 const vtt=await analyzeSubtitles(new Blob(['WEBVTT\n\n00:00.000 --> 00:10.000\nLong\n\n00:02.000 --> 00:03.000\nNested\n\n00:04.000 --> 00:05.000\nStill overlaps long cue\n']));assert.equal(vtt.diagnostics.filter(d=>d.code==='SUBTITLE_OVERLAP').length,2);
 const bad=await analyzeSubtitles(new Blob([fixture('invalid.vtt')]));assert.ok(has(bad,'SUBTITLE_DURATION'));
});
await check('subtitle missing header gap, invalid ranges and settings',async()=>{
 const r=await analyzeSubtitles(new Blob(['WEBVTT\n00:00.000 --> 00:01.000\nHello\n']));assert.ok(has(r,'VTT_HEADER_GAP'));assert.ok(has(r,'SUBTITLE_NO_CUES'));
 const invalid=await analyzeSubtitles(new Blob(['WEBVTT\n\n00:00.000 --> 00:01.000 position:101%\nHello\n']));assert.ok(has(invalid,'VTT_SETTINGS'));
 await assert.rejects(analyzeSubtitles(new Blob(['a']),{maxCps:0}),/BAD_SETTINGS/);
});
await check('controller termination suppresses late results and clears old callbacks',()=>{
 const workers=[],replies=[];
 const controller=new JobController(()=>{const w={onmessage:null,onerror:null,onmessageerror:null,request:null,terminated:false,postMessage(r){this.request=r;},terminate(){this.terminated=true;}};workers.push(w);return w;});
 const job={kind:'text',file:new Blob(['test']),encoding:'auto'};
 controller.start(job,r=>replies.push(r));const first=workers[0],late=first.onmessage;controller.cancel();assert.equal(first.terminated,true);
 late({data:{id:first.request.id,type:'result',result:{}}});assert.deepEqual(replies,[]);
 controller.start(job,r=>replies.push(r));const second=workers[1];second.onmessage({data:{id:second.request.id,type:'progress',progress:{processed:1,total:2,phase:'reading'}}});
 controller.start(job,r=>replies.push(r));assert.equal(second.terminated,true);const third=workers[2];third.onmessage({data:{id:third.request.id,type:'result',result:{complete:true}}});
 assert.equal(third.terminated,true);assert.equal(replies.length,2);assert.equal(replies[1].type,'result');controller.cancel();
});
await check('worker startup failure is explicit and recoverable',()=>{
 const replies=[];const controller=new JobController(()=>{throw Error('blocked');});controller.start({kind:'text',file:new Blob(['x']),encoding:'auto'},r=>replies.push(r));assert.equal(replies[0].code,'WORKER_UNAVAILABLE');controller.cancel();
});
console.log(`CONTENT-8 media/lifecycle: ${groups} groups passed.`);
