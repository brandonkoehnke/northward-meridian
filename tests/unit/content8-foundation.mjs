import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CsvScanner, analyzeCsv, guessDelimiter } from '../../lib/utilities/csv.ts';
import { analyzeText, scanText, Utf8Validator, NewlineCounter, detectEncoding } from '../../lib/utilities/text.ts';
import { analyzePaths, collisionKey } from '../../lib/utilities/filenames.ts';
import { createReport, serializeReport, csvCell } from '../../lib/utilities/reports.ts';
import { LIMITS } from '../../lib/utilities/limits.ts';
const has=(r,c)=>r.diagnostics.some(d=>d.code===c);
let checks=0;
function check(name, fn) { fn(); checks++; console.log('PASS',name); }
async function asyncCheck(name,fn) { await fn(); checks++; console.log('PASS',name); }
check('CSV quoted delimiters, escaped quotes and embedded newline',()=>{
 const rows=[],errors=[];const p=new CsvScanner(',',r=>rows.push(r),c=>errors.push(c));
 for(const c of 'id,note\r\n001,"hello, ""world""\nnext"\r\n')p.push(c);p.finish();
 assert.deepEqual(rows,[['id','note'],['001','hello, "world"\nnext']]);assert.deepEqual(errors,[]);
});
check('dialect guess does not count quoted commas',()=>assert.equal(guessDelimiter('name;amount\n"a,b,c";12,50\n').delimiter,';'));
await asyncCheck('Spanish CSV and redacted exports share the engine',async()=>{
 const r=await analyzeCsv(new Blob(['nombre;importe\r\nJos\u00e9;12,50\r\nAna;20,00\r\n']),{decimal:','});
 assert.equal(r.summary.delimiter,';');assert.equal(r.summary.dataRows,2);assert.equal(r.summary.columns,2);assert.equal(r.counts.error,0);
 const report=createReport(r,'es');assert.equal(JSON.stringify(report).includes('Jos'),false);assert.equal(report.locale,'es');
 assert.equal(JSON.stringify(createReport(r,'es',true)).includes('Jos'),true);
});
await asyncCheck('CSV hazards, independent record positions and counts',async()=>{
 const r=await analyzeCsv(new Blob(['id,id,\n001,9007199254740993,=2+2\n001,9007199254740993,=2+2\n2,x\n']));
 for(const c of ['CSV_DUPLICATE_HEADER','CSV_BLANK_HEADER','CSV_WIDTH','CSV_LONG_INTEGER','CSV_FORMULA','CSV_LEADING_ZERO','CSV_DUPLICATE_CANDIDATE'])assert.ok(has(r,c),c);
 assert.equal(r.summary.records,4);assert.equal(r.summary.dataRows,3);assert.equal(r.summary.duplicateCandidates,1);
 assert.equal(r.diagnostics.find(d=>d.code==='CSV_WIDTH').location.row,4);
});
await asyncCheck('malformed quote cannot pass preflight',async()=>{
 const r=await analyzeCsv(new Blob(['a,b\n"unfinished,2']));assert.ok(has(r,'CSV_UNCLOSED_QUOTE'));assert.ok(r.counts.error>0);
});
await asyncCheck('bounded record abort is explicitly incomplete',async()=>{
 const r=await analyzeCsv(new Blob(['a\n'+ 'x'.repeat(LIMITS.csvFieldCharacters+1)]));assert.equal(r.complete,false);assert.ok(has(r,'CSV_FIELD_LIMIT'));
});
await asyncCheck('empty and over-limit blobs reject without reading',async()=>{
 await assert.rejects(analyzeText(new Blob([])),/EMPTY_FILE/);
 await assert.rejects(analyzeText({size:LIMITS.textBytes+1}),/FILE_LIMIT/);
 await assert.rejects(analyzeCsv({size:LIMITS.csvBytes+1}),/FILE_LIMIT/);
});
await asyncCheck('UTF-8 and mixed endings across sliced reads',async()=>{
 const r=await scanText(new Blob(['\ufeffa\r\nb\nc\rd\u00e9\ud83d\ude00']),{chunkBytes:4});
 assert.equal(r.bom,'UTF-8');assert.equal(r.crlf,1);assert.equal(r.lf,1);assert.equal(r.cr,1);assert.equal(r.utf8Valid,true);
 const a=await analyzeText(new Blob(['a\r\nb\nc\r']));assert.ok(has(a,'MIXED_ENDINGS'));
});
await asyncCheck('invalid UTF-8, overlong, surrogate and incomplete sequences',async()=>{
 for(const bytes of [[0xc0,0xaf],[0xed,0xa0,0x80],[0xf4,0x90,0x80,0x80],[0xe2,0x82]]){
  const r=await analyzeText(new Blob([new Uint8Array(bytes)]));assert.ok(has(r,'INVALID_UTF8'));
  const csv=await analyzeCsv(new Blob([new Uint8Array(bytes)]));assert.equal(csv.complete,false);
 }
});
check('BOM detection including unsupported UTF-32 and conflict',()=>{
 assert.equal(detectEncoding(Uint8Array.from([0xfe,0xff,0,65])).encoding,'utf-16be');
 assert.throws(()=>detectEncoding(Uint8Array.from([0xff,0xfe,0,0])),/UTF32_UNSUPPORTED/);
 assert.throws(()=>detectEncoding(Uint8Array.from([0xff,0xfe,65,0]),'utf-8'),/BOM_CONFLICT/);
});
await asyncCheck('UTF-16LE and UTF-16BE decode without counting byte NULs as text NULs',async()=>{
 for(const bytes of [[255,254,65,0,13,0,10,0,66,0],[254,255,0,65,0,13,0,10,0,66]]){
  const s=await scanText(new Blob([Uint8Array.from(bytes)]),{chunkBytes:4});assert.equal(s.crlf,1);assert.equal(s.nul,0);assert.equal(s.characters,4);
 }
});
check('Windows names, Unicode normalization, case and file/folder collisions',()=>{
 const r=analyzePaths('CON.txt\nphoto.JPG\nPHOTO.jpg\ncaf\u00e9.jpg\ncafe\u0301.jpg\na\na/b\nname.\n../bad');
 for(const code of ['PATH_RESERVED','PATH_COLLISION','PATH_NORMALIZATION','PATH_FILE_FOLDER','PATH_TRAILING','PATH_TRAVERSAL'])assert.ok(has(r,code),code);
 const safe=createReport(r);assert.equal(JSON.stringify(safe).includes('CON.txt'),false);
 assert.equal(JSON.stringify(createReport(r,'en',true)).includes('CON.txt'),true);
});
check('path limits and UTF-16 vs byte budget are not conflated',()=>{
 const r=analyzePaths('\u00e9'.repeat(128),{pathBudget:10000});assert.ok(has(r,'PATH_COMPONENT_BYTES'));assert.equal(has(r,'PATH_COMPONENT_UTF16'),false);
 assert.throws(()=>analyzePaths(Array.from({length:LIMITS.pathCount+1},()=> 'a')),/PATH_LIMIT/);
});
check('diagnostic collection cap retains real total and error severity',()=>{
 const r=analyzePaths(Array.from({length:1000},(_,i)=>`CON.${i}`));assert.equal(r.diagnostics.length,LIMITS.diagnostics);assert.equal(r.diagnosticTotal,1000);assert.equal(r.omittedDiagnostics,800);assert.equal(r.counts.error,1000);
});
check('formula-safe CSV fields, quotes, newlines, lossless JSON and rectangular CSV',()=>{
 for(const s of ['=HYPERLINK("x")','  +cmd','-2','@x','\tunsafe','\runsafe'])assert.ok(csvCell(s).startsWith('"\''),s);
 assert.equal(csvCell('a"b'),'"a""b"');
 const r=createReport(analyzePaths('good.txt'),'en',false,new Date('2026-12-09T00:00:00Z'));
 assert.deepEqual(JSON.parse(serializeReport(r,'json')),r);
 const rows=[];const p=new CsvScanner(',',x=>rows.push(x),()=>assert.fail('report malformed'));p.push(serializeReport(r,'csv'));p.finish();assert.ok(rows.every(row=>row.length===9));assert.ok(rows.some(row=>row[1]==='tool'&&row[2]==='filenames'));
});
// Deterministic generated properties: seed and failure inputs are reproducible without a new package.
let seed=0x8132;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
check('500 seeded CSV round trips and chunk-boundary invariance',()=>{
 const alphabet=['a','b',',',';','"','\n','\r','\u00e9','\ud83d\ude00',' '];
 for(let n=0;n<500;n++){
  const rows=Array.from({length:1+random()%5},()=>Array.from({length:1+random()%4},()=>Array.from({length:random()%30},()=>alphabet[random()%alphabet.length]).join('')));
  const source=rows.map(row=>row.map(s=>'"'+s.replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const parsed=[],errors=[];const p=new CsvScanner(',',r=>parsed.push(r),e=>errors.push(e));
  for(let off=0;off<source.length;){const size=1+random()%9;p.push(source.slice(off,off+size));off+=size;}p.finish();
  assert.deepEqual(parsed,rows);assert.deepEqual(errors,[]);
 }
});
check('500 generated newline distributions and normalization idempotence',()=>{
 for(let n=0;n<500;n++){
  const tokens=Array.from({length:random()%40},()=>['a\r\nb','a\nb','a\rb'][random()%3]);const text=tokens.join('|');
  const c=new NewlineCounter();for(const ch of text)c.push(ch);c.finish();
  assert.equal(c.crlf,(text.match(/\r\n/g)||[]).length);assert.equal(c.lf,(text.replace(/\r\n/g,'').match(/\n/g)||[]).length);assert.equal(c.cr,(text.replace(/\r\n/g,'').match(/\r/g)||[]).length);
  const path='Caf\u00e9/'+text;assert.equal(collisionKey(collisionKey(path)),collisionKey(path));
 }
});
check('UTF-8 validator agrees with native fatal decoder across generated bytes',()=>{
 for(let n=0;n<1000;n++){
  const bytes=Uint8Array.from({length:random()%20},()=>random()%256);let valid=true;try{new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{valid=false;}
  const v=new Utf8Validator();for(const b of bytes)v.push(Uint8Array.of(b));v.finish();assert.equal(v.invalid===0,valid,Buffer.from(bytes).toString('hex'));
 }
});
const oraclePath=new URL('../fixtures/content8/csv-oracle.json',import.meta.url);
if(fs.existsSync(oraclePath))check('independent Python csv oracle fixtures',()=>{
 for(const fixture of JSON.parse(fs.readFileSync(oraclePath,'utf8'))){const rows=[];const p=new CsvScanner(fixture.delimiter,row=>rows.push(row),()=>assert.fail('oracle parse error'));p.push(fixture.source);p.finish();assert.deepEqual(rows,fixture.rows);}
});
console.log(`CONTENT-8 foundation: ${checks} groups passed; 2,000 seeded properties plus fixtures.`);
