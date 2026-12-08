import assert from 'node:assert/strict';
import { evaluate as address } from '../../app/guides/usps-insufficient-address-no-such-number/model.ts';
import { evaluate as agent } from '../../app/es/guides/usps-entregado-a-agente-no-recibi-paquete/model.ts';
import { calculate as match, defaults as matchDefaults } from '../../app/guides/401k-max-out-early-miss-employer-match/model.ts';
import { calculate as refi, defaults as refiDefaults } from '../../app/guides/auto-loan-refinance-longer-term-cost/model.ts';
import { calculate as insurance, defaults as insuranceDefaults } from '../../app/guides/car-insurance-pay-in-full-vs-monthly/model.ts';
import { calculate as zip, defaults as zipDefaults, parseSizes as zipSizes } from '../../app/guides/zip-extraction-disk-space-needed/model.ts';
import { calculate as mime, defaults as mimeDefaults, parseSizes as mimeSizes } from '../../app/guides/email-attachment-smaller-than-message-size-limit/model.ts';
import { evaluate as android } from '../../app/guides/android-phone-charges-but-no-usb-file-transfer/model.ts';
import { calculate as tou, defaults as touDefaults } from '../../app/guides/time-of-use-electricity-rate-plan-comparison/model.ts';
import { calculate as dash, defaults as dashDefaults } from '../../app/guides/dash-cam-sd-card-recording-time/model.ts';
import { inspectZip } from '../../app/guides/extract-multiple-google-takeout-zip-files/archiveInventory.ts';
import { zipDirectory, entry } from '../fixtures/file-qa.mjs';
const near=(actual,expected,epsilon=1e-7)=>assert.ok(Math.abs(actual-expected)<=epsilon,`${actual} != ${expected}`);
const result=(value)=>{assert.ok(value.result,value.error);return value.result;};
let decisions=0;
for(const status of ['address','forwarded','other'])for(const role of ['recipient','sender'])for(const returned of ['no','yes','unknown']){
  const r=address({status,role,returned});decisions++;assert.ok(r.steps.length&&r.message);
  assert.equal(r.title,status==='other'?'Follow the latest tracking status':status==='forwarded'?'Monitor the forwarding status':returned==='yes'?'Coordinate a corrected shipment':role==='sender'?'Monitor the return and verify the address':'Contact the sender about the address exception');
}
for(const place of ['managed','home','forwarder','unknown'])for(const received of ['unknown','yes','no'])for(const elapsed of ['unknown','recent','past']){
  const r=agent({place,received,elapsed});decisions++;assert.ok(r.steps.length&&r.message.startsWith('Hello,'));
  assert.equal(r.title,received==='yes'?'Coordine la recogida':received==='no'&&elapsed==='past'?'Solicite ayuda a USPS si corresponde':received==='no'?'Contacte a la oficina postal':'Confirme quién recibió el paquete');
}
for(const mode of ['locked','charge','missing','transfer','working'])for(const cable of ['unknown','no','yes'])for(const other of ['unknown','yes','no']){
  const r=android({mode,cable,other});decisions++;assert.ok(r.steps.length&&r.message);
  assert.equal(r.title,mode==='working'?'USB data connection is working':['locked','charge'].includes(mode)?'Unlock and select File transfer':cable!=='yes'?'Test a known data-capable USB cable':other==='yes'?'Investigate the original computer connection':other==='no'?'Investigate the phone or shared connection':'Compare with another trusted computer');
}
assert.equal(decisions,99);
// $5,000 gross/check, 5% cap = $250; 10 versus 20 matched checks.
let r=result(match(matchDefaults));assert.deepEqual(r,{frontPer:2000,evenPer:1000,frontMatch:2500,even:5000,annual:5000,gap:2500,frontTrueUp:2500,evenTrueUp:0});
r=result(match({...matchDefaults,front:'20'}));assert.equal(r.gap,0);assert.equal(r.frontTrueUp,0);
r=result(match({...matchDefaults,target:'1000',match:'50'}));assert.equal(r.frontMatch,500);assert.equal(r.even,500);assert.equal(r.annual,500);
r=result(match({...matchDefaults,target:'0'}));assert.equal(r.gap,0);assert.equal(r.annual,0);
assert.ok(match({...matchDefaults,target:'100000'}).error);assert.ok(match({...matchDefaults,front:'21'}).error);assert.ok(match({...matchDefaults,cap:'101'}).error);
// Independently computed with high precision amortization and month-by-month balance recurrence.
r=result(refi(refiDefaults));near(r.oldPayment,597.8575766313);near(r.newPayment,364.9750971914);near(r.oldTotal,21522.8727587276);near(r.newTotal,22198.5058314868);near(r.totalSaving,-675.6330727592);near(r.oldBalance,12700.5200252861);near(r.newBalance,14950.0781629482);near(r.exitSaving,245.0316156164);
r=result(refi({...refiDefaults,oldRate:'0',newRate:'0',oldMonths:'36',newMonths:'60',financedFee:'600',cashFee:'100'}));near(r.oldPayment,500);near(r.newPayment,310);near(r.oldBalance,12000);near(r.newBalance,14880);near(r.totalSaving,-700);near(r.exitSaving,-700);
r=result(refi({...refiDefaults,exit:'0',financedFee:'600'}));near(r.exitSaving,-900);near(r.oldBalance,18000);near(r.newBalance,18600);
r=result(refi({...refiDefaults,exit:'120'}));assert.equal(r.oldBalance,0);assert.equal(r.newBalance,0);near(r.exitSaving,r.totalSaving);
assert.ok(refi({...refiDefaults,newMonths:'0'}).error);assert.ok(refi({...refiDefaults,newRate:'-1'}).error);
r=result(insurance(insuranceDefaults));near(r.total,970);near(r.extraCost,70);near(r.initialDifference,700);near(r.fullAverage,150);near(r.installmentAverage,970/6);near(r.breakEven,136);
r=result(insurance({...insuranceDefaults,extra:'30'}));near(r.total,1000);near(r.initialDifference,670);near(r.breakEven,130);
r=result(insurance({...insuranceDefaults,laterCount:'0',initial:'850'}));assert.equal(r.total,850);assert.equal(r.extraCost,-50);assert.equal(r.breakEven,null);
assert.ok(insurance({...insuranceDefaults,laterCount:'1.5'}).error);assert.ok(insurance({...insuranceDefaults,fee:'-1'}).error);
// Exact per-file allocation, zero-byte file and additional archive copy counted once.
r=result(zip(zipDefaults,[1,4096,4097]));assert.deepEqual(r,{count:3,logical:8194,allocated:16384,archive:2000,reserve:10000,required:28384,margin:1616,shortfall:0});
r=result(zip({...zipDefaults,free:'26383',archive:'0'},[1,4096,4097,0]));assert.equal(r.count,4);assert.equal(r.required,26384);assert.equal(r.shortfall,1);
r=result(zip({...zipDefaults,unit:'1',archive:'0',reserve:'0',free:'8194'},[1,4096,4097]));assert.equal(r.margin,0);assert.equal(r.allocated,8194);
assert.deepEqual(zipSizes('0\n1\r\n4096'),[0,1,4096]);assert.equal(zipSizes('3.5'),null);assert.equal(zipSizes('9007199254740992'),null);assert.ok(zip({...zipDefaults,unit:'0'},[1]).error);assert.ok(zip({...zipDefaults,unit:'4096'},[Number.MAX_SAFE_INTEGER]).error);
const records=[entry('same.txt',1),entry('folder/'),entry('same.txt',4096),entry('over.txt',4097)];
for(const zip64 of [false,true]){const entries=await inspectZip(new Blob([zipDirectory(records,zip64)]));assert.equal(entries.length,3);assert.equal(result(zip(zipDefaults,entries.map(e=>e.size))).logical,8194);}
await assert.rejects(()=>inspectZip(new Blob(['bad'])));
// Actual independent Base64 encode and CRLF wrapping for every length through 512 bytes.
for(let i=0;i<=512;i++){const raw=Buffer.alloc(i);const b64=raw.toString('base64');const wrapped=(b64.match(/.{1,76}/g)??[]).map(x=>x+'\r\n').join('');const m=result(mime({...mimeDefaults,reserve:'0',limit:'10000'},[i]));assert.equal(m.encoded,b64.length);assert.equal(m.total,Buffer.byteLength(wrapped));}
r=result(mime(mimeDefaults,[57,58]));assert.deepEqual(r,{count:2,raw:115,encoded:156,crlf:6,reserve:20,total:182,margin:18,shortfall:0});
r=result(mime({...mimeDefaults,limit:'181'},[57,58]));assert.equal(r.shortfall,1);assert.deepEqual(mimeSizes('1\n0'),[1,0]);assert.equal(mimeSizes('abc'),null);assert.ok(mime(mimeDefaults,[Number.MAX_SAFE_INTEGER]).error);assert.ok(mime({...mimeDefaults,limit:'0'},[1]).error);
// TOU: 105 + 40 + 50 + 15 = 210; shift 100 kWh × $0.25 = $25.
r=result(tou(touDefaults));near(r.total,1000);near(r.flatCost,210);near(r.tou,210);near(r.after,185);near(r.shiftSaving,25);near(r.needed,0);
r=result(tou({...touDefaults,touFee:'40'}));near(r.tou,235);near(r.needed,100);near(r.afterSaving,0);
r=result(tou({...touDefaults,touFee:'100'}));assert.equal(r.needed,null);
r=result(tou({...touDefaults,mid:'0',midRate:'0',shift:'0'}));near(r.total,800);near(r.tou,170);
r=result(tou({...touDefaults,peakRate:'0.10',midRate:'0.10',flat:'0.05'}));assert.equal(r.needed,null);
assert.ok(tou({...touDefaults,shift:'301'}).error);assert.ok(tou({...touDefaults,peakRate:'0.05'}).error);
// Dash cam: 450 MB in 3 minutes; 9 GB per recorded hour.
r=result(dash(dashDefaults));near(r.mbPerMin,150);near(r.gbHour,9);near(r.hoursA,100/9);near(r.hoursB,200/9);near(r.required,108);near(r.extra,8);
r=result(dash({...dashDefaults,other:'0'}));near(r.gbHour,6);near(r.required,72);near(r.extra,0);
r=result(dash({...dashDefaults,a:'0',target:'0'}));near(r.hoursA,0);near(r.required,0);
assert.ok(dash({...dashDefaults,minutes:'0'}).error);assert.ok(dash({...dashDefaults,front:'0',other:'0'}).error);
console.log('PASS: 99 decision combinations; per-paycheck match, auto amortization and payoff, installment fees, exact ZIP allocation, 513 independently encoded Base64 boundary cases, TOU shift and measured dash cam retention.');
