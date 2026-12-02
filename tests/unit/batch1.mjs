import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {findDuplicates,normalizeExpected,checksumStatus} from '../../lib/fileTools/scan.ts';
import {agentAdvice} from '../../app/guides/usps-delivered-to-agent-no-package/agentDelivery.ts';
import {evaluateCharger} from '../../app/guides/higher-wattage-usb-c-laptop-charger/chargerModel.ts';
import {compareCommutes,parseNumber} from '../../app/guides/compare-commute-costs/commuteModel.ts';
import {formatBytes} from '../../lib/fileTools/ui.ts';
const logicOnly = process.argv.includes('--logic-only');
const independentHash = async(file,onBytes)=>{const bytes=new Uint8Array(await file.arrayBuffer());onBytes(bytes.length);return createHash('sha256').update(bytes).digest('hex');};
const sha = logicOnly ? independentHash : (await import('../../lib/fileTools/hashFile.ts')).hashFile;
const item=(name,text)=>({file:new File([text],name),label:name});
async function main(){
let progress=[];
const files=[item('a.txt','abc'),item('renamed.txt','abc'),item('different.txt','xyz'),item('unique.txt','different length'),item('empty1',''),item('empty2','')];
let r=await findDuplicates(files,sha,p=>progress.push(p));
assert.equal(r.selected,6);assert.equal(r.candidates,5);assert.equal(r.hashed,5);assert.equal(r.uniqueSize,1);assert.equal(r.errors.length,0);assert.equal(r.groups.length,2);assert.deepEqual(r.groups[0].paths,['a.txt','renamed.txt']);assert.equal(r.groups[1].size,0);assert.equal(r.extraBytes,3);assert.equal(progress.at(-1).done,5);assert.equal(progress.at(-1).bytes,9);
r=await findDuplicates([item('a','a'),item('b','bb')],()=>{throw Error('must not hash');},()=>{});assert.equal(r.groups.length,0);assert.equal(r.uniqueSize,2);
r=await findDuplicates(files,async(f,p)=>{if(f.name==='different.txt')throw Error('unreadable');return sha(f,p);},()=>{});assert.deepEqual(r.errors,['different.txt']);assert.equal(r.hashed,4);
await assert.rejects(findDuplicates([],sha,()=>{}));await assert.rejects(findDuplicates(Array(20001).fill(files[0]),sha,()=>{}));
const digest='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';assert.equal(await sha(files[0].file,()=>{}),digest);assert.equal(normalizeExpected('  '+digest.toUpperCase()+'  '),digest);assert.equal(checksumStatus(digest,digest),'match');assert.equal(checksumStatus(digest,'0'.repeat(64)),'mismatch');assert.equal(checksumStatus(digest,'abc'),'invalid');assert.equal(checksumStatus(digest,''),'no-reference');
for(const place of ['unknown','home','managed','forwarder'])for(const c of ['unknown','yes','no'])for(const e of ['unknown','recent','past'])for(const urgent of [true,false]){const steps=agentAdvice(place,c,e,urgent);assert.ok(steps.length>=4);assert.equal(steps.some(s=>s.includes('time-sensitive item')),urgent);assert.ok(steps.some(s=>s.includes('postal business day')));assert.equal(steps.some(s=>s.includes('submit a service request')),e==='past');}
const charger={usbCharging:'yes',pd:'yes',profile:'yes',approved:'yes',laptopWatts:'45',portWatts:'65',cableWatts:'60'};
assert.match(evaluateCharger(charger).title,/meet/);assert.equal(evaluateCharger(charger).ceiling,60);assert.match(evaluateCharger({...charger,laptopWatts:'65'}).title,/below/);assert.match(evaluateCharger({...charger,portWatts:'30'}).title,/below/);assert.match(evaluateCharger({...charger,profile:'unknown'}).title,/Verify/);assert.match(evaluateCharger({...charger,profile:'no'}).title,/not met/);assert.match(evaluateCharger({...charger,usbCharging:'no'}).title,/not supported/);assert.match(evaluateCharger({...charger,cableWatts:'0'}).title,/Verify/);
const current={miles:10,minutes:20,days:240,mpg:30,fees:0};const proposed={miles:25,minutes:40,days:240,mpg:30,fees:0};const a={fuel:3.5,wear:.1,tax:25};const c=compareCommutes(current,proposed,a);assert.equal(c.miles,7200);assert.equal(c.hours,160);assert.equal(c.cash,840);assert.equal(c.cost,1560);assert.equal(c.gross,2080);const rev=compareCommutes(proposed,current,a);assert.equal(rev.cost,-1560);assert.equal(rev.gross,-2080);assert.equal(compareCommutes(current,current,a).cost,0);assert.equal(compareCommutes(current,{...proposed,days:0},a).proposed.total,0);assert.equal(compareCommutes(current,{...current,fees:5},a).cost,1200);assert.equal(parseNumber('',0,100),null);assert.equal(parseNumber('0',1,500),null);assert.equal(parseNumber('1.5',0,366,true),null);assert.equal(parseNumber('90',0,90),90);assert.equal(formatBytes(1024),'1 KiB');
const multi = new File([new Uint8Array(9*1024*1024).map((_,i)=>i%256)],'multi.bin');
let read=0;assert.equal(await sha(multi,n=>read+=n),await independentHash(multi,()=>{}));assert.equal(read,multi.size);
assert.equal(await sha(new File([],'empty'),()=>{}),createHash('sha256').digest('hex'));
console.log('PASS: duplicate grouping, size screening, empty files, unreadable files, selection limits, expected hash parsing, USPS 72 combinations, charger checks, commute arithmetic and validation.');
console.log(logicOnly?'Independent Node crypto only; noble hash implementation and browser worker not tested.':'Actual @noble/hashes implementation matches independent Node SHA-256 for test files, including multi-chunk and empty files; browser worker still requires interactive testing.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
