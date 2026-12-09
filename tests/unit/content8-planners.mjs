import assert from 'node:assert/strict';
import { optimizeShipping, orientations, SHIPPING_DEFAULTS } from '../../lib/utilities/shipping.ts';
import { planFilament, completeJobs, importInventory, exportInventory, INVENTORY_DEFAULTS } from '../../lib/utilities/filament.ts';
let groups=0;function check(name,fn){fn();groups++;console.log('PASS',name);}
const clone=v=>JSON.parse(JSON.stringify(v));
check('six orientations, upright and exact padded boundary',()=>{
 const decimal={...SHIPPING_DEFAULTS,item:[0.1,0.1,0.1],padding:0.1,packedWeight:0.1,divisor:0.027,roundDimensions:false,boxes:[{name:'decimal',inside:[0.3,0.3,0.3],outside:[0.3,0.3,0.3],packagingCost:0}]};
 assert.equal(optimizeShipping(decimal).summary.feasible,1);assert.equal(optimizeShipping(decimal).summary.bestBillablePounds,1);
 assert.equal(optimizeShipping({...decimal,dimThreshold:0.027}).summary.bestBillablePounds,1);
 assert.throws(()=>optimizeShipping({...decimal,divisor:Number.MIN_VALUE}),/BAD_SETTINGS/);assert.throws(()=>optimizeShipping({...decimal,item:[Number.MIN_VALUE,1,1]}),/BAD_SETTINGS/);
 assert.equal(orientations([1,2,3],'all').length,6);assert.equal(orientations([1,1,1],'all').length,1);
 const base={...SHIPPING_DEFAULTS,item:[10,8,4],padding:1,boxes:[{name:'Boundary',inside:[12,10,6],outside:[12,10,6],packagingCost:0}]};
 assert.equal(optimizeShipping(base).summary.feasible,1);assert.equal(optimizeShipping({...base,padding:1.00001}).summary.feasible,0);
 const rotate={...base,padding:0,item:[4,12,10]};assert.equal(optimizeShipping(rotate).summary.feasible,1);assert.equal(optimizeShipping({...rotate,rotations:'none'}).summary.feasible,0);
});
check('external dimensions determine DIM; ceiling and threshold are explicit',()=>{
 const r=optimizeShipping(SHIPPING_DEFAULTS);assert.equal(r.summary.bestBoxNumber,1);assert.equal(r.summary.bestBillablePounds,8);
 const o={...SHIPPING_DEFAULTS,boxes:[{name:'Exact cube',inside:[12,12,12],outside:[12,12,12],packagingCost:0}],dimThreshold:1728};
 assert.equal(optimizeShipping(o).summary.bestBillablePounds,3);
 assert.equal(optimizeShipping({...o,dimThreshold:1727}).summary.bestBillablePounds,13);
 assert.throws(()=>optimizeShipping({...o,divisor:0}),/BAD_SETTINGS/);
 assert.throws(()=>optimizeShipping({...o,boxes:[{...o.boxes[0],outside:[11,12,12]}]}),/BAD_BOX/);
});
check('cost ranking can differ from billable-weight ranking',()=>{
 const o={...SHIPPING_DEFAULTS,ratePerPound:1,boxes:[{name:'A',inside:[12,10,6],outside:[12,10,6],packagingCost:100},{name:'B',inside:[14,12,8],outside:[14,12,8],packagingCost:0}]};
 assert.equal(optimizeShipping(o).summary.bestBoxNumber,2);assert.equal(optimizeShipping({...o,ratePerPound:0}).summary.bestBoxNumber,1);
});
check('filament weighing, reserves, costing and explicit completion',()=>{
 const r=planFilament(INVENTORY_DEFAULTS);assert.equal(r.summary.remainingGrams,500);assert.equal(r.summary.plannedGrams,264);assert.equal(r.summary.estimatedMaterialCost,6.6);
 const fractional=clone(INVENTORY_DEFAULTS);fractional.spools[0].gross=0.3;fractional.spools[0].tare=0.1;fractional.jobs[0].grams=0.2;fractional.jobs[0].copies=1;fractional.jobs[0].reservePercent=0;assert.equal(planFilament(fractional).summary.allJobsFit,true);assert.equal(completeJobs(fractional).spools[0].gross,0.1);
 const next=completeJobs(INVENTORY_DEFAULTS);assert.equal(next.spools[0].gross,486);assert.equal(next.jobs.length,0);assert.equal(completeJobs(next).spools[0].gross,486);assert.equal(INVENTORY_DEFAULTS.spools[0].gross,750);
});
check('multiple jobs aggregate; insufficient, invalid and duplicate ids rejected',()=>{
 const o=clone(INVENTORY_DEFAULTS);o.jobs.push({...o.jobs[0],id:'job-2'});assert.equal(planFilament(o).summary.allJobsFit,false);assert.throws(()=>completeJobs(o),/FILAMENT_SHORT/);
 const invalid=clone(o);invalid.spools[0].tare=800;assert.throws(()=>planFilament(invalid),/INVENTORY_INVALID/);
 o.spools.push({...o.spools[0]});assert.throws(()=>planFilament(o),/INVENTORY_INVALID/);
});
check('inventory roundtrip preserves Unicode; rejects schema and oversized input',()=>{
 const o=clone(INVENTORY_DEFAULTS);o.spools[0].name='=PRIVATE, "Jos\u00e9"';assert.deepEqual(importInventory(exportInventory(o)),o);
 assert.throws(()=>importInventory('{'),/INVENTORY_INVALID/);assert.throws(()=>importInventory('{"schema":"wrong"}'),/INVENTORY_INVALID/);
 assert.throws(()=>importInventory(' '.repeat(262145)),/FILE_TOO_LARGE/);
 const unsafe=JSON.parse(exportInventory(o));unsafe.__proto__={polluted:true};assert.equal(Object.hasOwn(importInventory(JSON.stringify(unsafe)),'__proto__'),false);
});
check('1000 seeded orientation and inventory conservation properties',()=>{
 let seed=19;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 for(let i=0;i<1000;i++){
  const dims=[1+rand()*20,1+rand()*20,1+rand()*20];for(const p of orientations(dims,'all'))assert.deepEqual([...p].sort(),[...dims].sort());
  const o=clone(INVENTORY_DEFAULTS);o.jobs[0].grams=1+rand()*100;o.jobs[0].copies=1;
  const before=planFilament(o),after=planFilament(completeJobs(o));assert.ok(Math.abs(after.summary.remainingGrams-(before.summary.remainingGrams-before.summary.plannedGrams))<1e-9);
 }
});
console.log(`CONTENT-8 planners: ${groups} groups passed.`);
