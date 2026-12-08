import assert from 'node:assert/strict';
import { evaluateScan, scanDefaults } from '../../app/guides/usps-awaiting-delivery-scan/scanModel.ts';
import { compareVesting, vestingDefaults } from '../../app/guides/401k-employer-match-vesting-leaving-job/vestingModel.ts';
import { compareAllocation, parseSizes, allocationDefaults, allocationUnits } from '../../app/guides/size-on-disk-larger-than-file-size/allocationModel.ts';
import { comparePaths, parsePaths, pathDefaults } from '../../app/guides/windows-zip-destination-path-too-long/pathModel.ts';
import { inspectZip } from '../../app/guides/extract-multiple-google-takeout-zip-files/archiveInventory.ts';
import { compareCharging, chargingDefaults } from '../../app/guides/ev-charging-per-minute-vs-kwh/chargingModel.ts';
import { zipDirectory, entry } from '../fixtures/file-qa.mjs';

// USPS: all 27 combinations; possession and a changed status take precedence.
let scanCases=0;
for(const status of ['awaiting','not-updated','other']) for(const received of ['yes','no','unknown']) for(const elapsed of ['recent','late','unknown']){
  const r=evaluateScan({status,received,elapsed});
  assert.ok(r.title && r.steps.length>=2);
  if(received==='yes') assert.equal(r.title,'Package received; no missing-package request needed');
  else if(status==='other') assert.equal(r.title,'Follow the latest tracking status');
  else if(received==='unknown') assert.equal(r.title,'Confirm whether the package has arrived');
  else if(elapsed==='late') assert.equal(r.title,'Submit a service request if eligible');
  else if(elapsed==='recent') assert.equal(r.title,'Monitor tracking through the next postal business day');
  else assert.equal(r.title,'Confirm how much postal business time has passed');
  scanCases++;
}
assert.equal(scanCases,27);
assert.match(evaluateScan(scanDefaults).steps.join(' '),/not the date the label was created/);

// Vesting uses cents; two employer sources, independently calculated expected amounts.
const v=compareVesting(vestingDefaults).result;
assert.deepEqual(v,{total:4300000,now:3130000,later:3520000,aNow:480000,aLater:720000,bNow:150000,bLater:300000,unvestedNow:1170000,unvestedLater:780000,gain:390000});
const penny=compareVesting({own:'0.01',aBalance:'0.03',aNow:'50',aLater:'100',bBalance:'0.01',bNow:'0',bLater:'100'}).result;
assert.equal(penny.now,3); assert.equal(penny.later,5); assert.equal(penny.gain,2);
assert.equal(compareVesting({...vestingDefaults,aNow:'100',aLater:'100',bNow:'100',bLater:'100'}).result.unvestedNow,0);
assert.equal(compareVesting({...vestingDefaults,aBalance:'0',bBalance:'0'}).result.gain,0);
for(const patch of [{aLater:'39.99'},{bNow:'101'},{own:'-1'},{aBalance:''},{bBalance:'0.001'},{aBalance:'100000001'},{aNow:'NaN'}]) assert.ok(compareVesting({...vestingDefaults,...patch}).error);

// Individual cluster rounding, not rounding the sum. Boundaries and reversed comparison.
assert.deepEqual(parseSizes(allocationDefaults),[1,4096,4097,0]);
const a=compareAllocation([1,4096,4097,0],4096,131072).result;
assert.deepEqual(a,{count:4,logical:8194,allocatedA:16384,allocatedB:393216,slackA:8190,slackB:385022,difference:376832,zeroCount:1});
for(const n of allocationUnits){
  const r=compareAllocation([0,1,n-1,n,n+1],n,n).result;
  assert.equal(r.allocatedA,5*n); assert.equal(r.allocatedB,5*n); assert.equal(r.difference,0);
}
assert.equal(compareAllocation([1,4096,4097,0],131072,4096).result.difference,-376832);
assert.equal(compareAllocation([0,0],4096,512).result.logical,0);
assert.ok(compareAllocation([Number.MAX_SAFE_INTEGER],4096,512).error);
assert.ok(compareAllocation([1],3,512).error); assert.ok(compareAllocation(Array(5001).fill(1),4096,512).error);
for(const invalid of ['', '-1','1.2','1e3','9007199254740992','abc']) assert.equal(parseSizes(invalid),null);
assert.deepEqual(parseSizes('0\r\n 10\r\n\r\n20 '),[0,10,20]);

// Path screen exact visible boundary, surrogate pairs, unsupported roots and paths.
const files=['a'.repeat(254),'b'.repeat(255),'c'.repeat(256),'x😀.jpg','../outside.txt','CON.txt','nested/file.txt'];
const p=comparePaths(files,'C:\\A','C:\\').result;
assert.equal(p.count,7); assert.equal(p.screened,5); assert.equal(p.overA,2); assert.equal(p.overB,0); assert.equal(p.component,1); assert.equal(p.invalid,2); assert.equal(p.longestA,261); assert.equal(p.longestB,259);
assert.equal(comparePaths(['😀.jpg'],'C:/A','C:/').result.longestA,11);
assert.equal(comparePaths(['a'.repeat(254)],'C:\\A','C:\\').result.overA,0);
assert.equal(comparePaths(['a'.repeat(255)],'C:\\A','C:\\').result.overA,1);
assert.equal(comparePaths(['folder\\file.txt'],'C:\\A\\','C:/').result.longestA,20);
for(const root of ['C:','relative','\\\\server\\share','C:\\A\\..','C:\\CON','C:\\bad.']) assert.ok(comparePaths(['a'],root,'C:\\').error);
assert.equal(comparePaths(['C:/root.txt','/root.txt','x/../f','x//f','LPT1.txt','a.','x\u0001.txt'],'C:\\A','C:\\').result.invalid,7);
assert.ok(comparePaths(['f'],'C:\\'+'z'.repeat(256),'C:\\').error);
assert.equal(parsePaths(''),null); assert.equal(parsePaths(Array(5001).fill('a').join('\n')),null);
const defaultPaths=comparePaths(parsePaths(pathDefaults.text),pathDefaults.rootA,pathDefaults.rootB).result;
assert.equal(defaultPaths.overA,1); assert.equal(defaultPaths.overB,0);
const inventory=await inspectZip(new Blob([zipDirectory([entry('a'.repeat(255)),entry('folder/'),entry('../bad.txt')],true)]));
assert.equal(inventory.length,2); assert.equal(comparePaths(inventory.map(e=>e.path),'C:\\A','C:\\').result.invalid,1);
await assert.rejects(inspectZip(new Blob(['bad'])),/ZIP end record not found/);

// Tariffs: independent worked example with unequal fees, sign reversal and no-crossover cases.
const c=compareCharging(chargingDefaults).result;
assert.equal(c.minutes,30); assert.equal(c.energyCost,20); assert.equal(c.timeCost,19); assert.equal(c.difference,1);
assert.equal(c.effectiveEnergy,0.5); assert.equal(c.effectiveTime,0.475); assert.equal(c.breakMinutes,32); assert.equal(c.breakKw,75);
assert.equal(compareCharging({...chargingDefaults,averageKw:'40'}).result.difference,-14);
assert.equal(compareCharging({...chargingDefaults,averageKw:'75'}).result.difference,0);
assert.equal(compareCharging({...chargingDefaults,feeMin:'20'}).result.breakKw,null);
assert.equal(compareCharging({...chargingDefaults,rateMin:'0'}).result.timeCost,4);
assert.equal(compareCharging({...chargingDefaults,rateMin:'0'}).result.breakMinutes,null);
for(const patch of [{averageKw:'0'},{energy:'0'},{energy:''},{rateKwh:'-1'},{feeMin:'NaN'},{rateMin:'1e2'}]) assert.ok(compareCharging({...chargingDefaults,...patch}).error);
console.log('PASS: 27 USPS decision combinations; source-specific vesting and cent boundaries; allocation units and safe-integer limits; ZIP/ZIP64 path screening, Unicode and exact boundaries; EV fee-sensitive tariff crossover and validation.');
