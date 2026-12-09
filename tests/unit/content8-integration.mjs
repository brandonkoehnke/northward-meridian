import assert from 'node:assert/strict';
import fs from 'node:fs';
import { guides } from '../../lib/guides.ts';
import { diagnosticMessages } from '../../lib/utilities/messages.ts';
import { CsvScanner, analyzeCsv } from '../../lib/utilities/csv.ts';
import { scanText } from '../../lib/utilities/text.ts';
import { inspectImage } from '../../lib/utilities/images.ts';
import { createReport, serializeReport } from '../../lib/utilities/reports.ts';
import { LIMITS } from '../../lib/utilities/limits.ts';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const manifest=JSON.parse(read('../fixtures/content8/registry.json'));
let groups=0;async function check(name,fn){await fn();groups++;console.log('PASS',name);}
await check('ten unique registered routes, shared localized components and literal anchors',()=>{
 assert.match(read('../../app/components/utilities/UtilityUI.tsx'),/return <div data-nm-result-scope/);
 for(const name of ['FilePreflightTool','PhotoTool','ShippingTool','FilenameTool','FilamentTool'])assert.match(read('../../app/components/utilities/'+name+'.tsx'),/data-nm-action="reset"/);
 assert.equal(new Set(manifest.map(c=>c.slug)).size,10);assert.ok(guides.filter(g=>g.published).length>=141);assert.ok(guides.filter(g=>g.published&&g.tool).length>=140);
 for(const c of manifest){const g=guides.find(g=>g.slug===c.slug);assert.ok(g?.published&&g.tool);assert.equal(g.href,c.href);assert.equal(g.locale,c.locale);assert.equal(g.tool.anchor,c.anchor);
  const page=read('../../app'+c.href+'/page.tsx'),tool=read('../../app'+c.href+'/GuideTool.tsx');assert.ok(page.includes('leadTool='));assert.ok(page.includes('alternates:'));assert.ok(tool.includes(`id="${c.anchor}"`));
  if(c.pair){assert.ok(page.includes(c.pair));assert.ok(page.includes('languages:'));assert.ok(tool.includes('FilePreflightTool'));}
 }
});
await check('every emitted constant diagnostic and worker error has a message contract',()=>{
 const names=['csv','text','filenames','images','subtitles','shipping','filament','job-controller','utility.worker'];
 const codes=new Set(['META_LOCATION','META_TIME','META_DEVICE','META_IDENTITY','META_WORKFLOW']);
 for(const name of names){const text=read('../../lib/utilities/'+name+'.ts');for(const match of text.matchAll(/(?:\.add\(|UtilityError\(|onError\(|fail\()\s*"([A-Z][A-Z0-9_]+)"/g))codes.add(match[1]);}
 for(const code of codes){assert.ok(diagnosticMessages[code],code);assert.equal(diagnosticMessages[code].length,2);assert.ok(diagnosticMessages[code].every(s=>s.length>10),code);}
});
await check('exact field, column, row and generic byte-reader boundary behavior',async()=>{
 const r=await analyzeCsv(new Blob(['x'.repeat(LIMITS.csvFieldCharacters)]),{header:false});assert.equal(r.complete,true);assert.equal(r.summary.dataRows,1);
 const columns=await analyzeCsv(new Blob([Array.from({length:LIMITS.csvColumns},(_,i)=>'h'+i).join(',')+'\n']));assert.equal(columns.complete,true);assert.equal(columns.summary.columns,LIMITS.csvColumns);
 const tooMany=await analyzeCsv(new Blob([Array.from({length:LIMITS.csvColumns+1},(_,i)=>'h'+i).join(',')+'\n']));assert.equal(tooMany.complete,false);assert.ok(tooMany.diagnostics.some(d=>d.code==='CSV_COLUMN_LIMIT'));
 const p=new CsvScanner(',',()=>{},()=>{});p.records=LIMITS.csvRows-1;p.push('a\n');assert.equal(p.records,LIMITS.csvRows);assert.throws(()=>p.push('b\n'),/CSV_ROW_LIMIT/);
 assert.equal((await scanText(new Blob(['1234']),{maxBytes:4})).bytes,4);await assert.rejects(scanText(new Blob(['12345']),{maxBytes:4}),/FILE_LIMIT/);
});
await check('bounded binary segments and metadata-entry admission',()=>{
 function tiff(entries){const bytes=Buffer.alloc(8+2+entries*12+4);bytes.write('II');bytes.writeUInt16LE(42,2);bytes.writeUInt32LE(8,4);bytes.writeUInt16LE(entries,8);for(let i=0;i<entries;i++){const o=10+i*12;bytes.writeUInt16LE(0x7000, o);bytes.writeUInt16LE(1,o+2);bytes.writeUInt32LE(1,o+4);}return bytes;}
 assert.equal(inspectImage(tiff(2048)).format,'TIFF');assert.throws(()=>inspectImage(tiff(2049)),/EXIF_LIMIT/);
 const pieces=[Buffer.from([255,216]),...Array.from({length:5000},()=>Buffer.from([255,238,0,2])),Buffer.from([255,217])];assert.throws(()=>inspectImage(Buffer.concat(pieces)),/EXIF_LIMIT/);
});
await check('report exports keep Unicode values lossless in JSON but not in default evidence',async()=>{
 const r=await analyzeCsv(new Blob(['nombre;nota\nJos\u00e9;=PRIVATE\n']),{decimal:','});
 assert.equal(JSON.stringify(createReport(r,'es')).includes('Jos'),false);
 const full=createReport(r,'es',true);assert.deepEqual(JSON.parse(serializeReport(full,'json')),full);assert.ok(JSON.stringify(full).includes('Jos'));
});
await check('local processing sources contain no transport or input-derived telemetry calls',()=>{
 for(const file of fs.readdirSync(new URL('../../lib/utilities/',import.meta.url)).filter(f=>f.endsWith('.ts'))){const text=read('../../lib/utilities/'+file);assert.doesNotMatch(text,/\bfetch\s*\(|XMLHttpRequest|sendBeacon|\bgtag\s*\(/,file);}
 for(const file of fs.readdirSync(new URL('../../app/components/utilities/',import.meta.url)).filter(f=>f.endsWith('.tsx'))){const text=read('../../app/components/utilities/'+file);assert.doesNotMatch(text,/dangerouslySetInnerHTML|\bfetch\s*\(|XMLHttpRequest|sendBeacon|\bgtag\s*\(/,file);for(const match of text.matchAll(/trackToolAction\(([^\n;]+)/g))assert.match(match[1],/^"tool_(export|reset)",anchor\)/,file);}
});
console.log(`CONTENT-8 integration: ${groups} groups passed. Static checks do not replace browser validation.`);
