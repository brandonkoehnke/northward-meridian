import assert from 'node:assert/strict';
import { buildCoverage } from '../support/coverage-core.mjs';
const guides=[{slug:'a',published:true,tool:{}},{slug:'b',published:true,tool:{}},{slug:'static',published:true},{slug:'draft',published:false,tool:{}}];
const inventory=['functional a','functional b','structure a','structure b','structure static','directory inventory and filtering','sitemap and unique guide metadata',
  'growth analytics: first interaction, result, clipboard success and related navigation',
  'growth analytics: invalid inputs and reset do not create result events',
  'growth analytics: local file inputs send only registered public metadata',
  'growth analytics: Spanish shared model uses the Spanish registry identity',
  'growth navigation: USPS status links, editorial method notes and locale coverage'].map(title=>({title}));
const selected=inventory.map(t=>({...t,status:'passed'}));
const report=(overrides={})=>buildCoverage({guides,inventory,selected,runStatus:'passed',requireFull:true,...overrides});
assert.equal(report().releaseGate.passed,true);
assert.equal(report().functionalPassed,2);
const partial=report({selected:[selected[0]],requireFull:false});
assert.equal(partial.functionalImplemented,2); assert.equal(partial.functionalSelected,1); assert.equal(partial.toolsDetail[1].status,'not-selected'); assert.equal(partial.releaseGate.passed,null);
for(const status of ['skipped','failed','not-run']) { const changed=selected.map(t=>t.title==='functional b'?{...t,status}:t); assert.equal(report({selected:changed}).releaseGate.passed,false); }
assert.equal(report({inventory:inventory.filter(t=>t.title!=='functional b'),selected:selected.filter(t=>t.title!=='functional b')}).toolsDetail[1].status,'not-implemented');
assert.equal(report({selected:selected.slice(0,-1)}).releaseGate.passed,false);
assert.equal(report({runStatus:'interrupted'}).releaseGate.passed,false);
assert.equal(report({inventory:[...inventory,{title:'functional wrong'}]}).releaseGate.passed,false);
assert.equal(report({inventory:[...inventory,{title:'functional a'}]}).releaseGate.passed,false);
console.log('PASS: coverage inventory, partial selection, failed/skipped/not-run, missing scenarios, missing site checks, interrupted run, unknown slugs and full release gate.');
