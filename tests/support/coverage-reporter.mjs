import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { guides } from '../../lib/guides.ts';
import { buildCoverage } from './coverage-core.mjs';

// A separate discovery-only invocation is independent of filters and never starts
// a browser/server. Override the reporter to avoid recursion. Use a distinct
// output directory so discovery cannot disturb the actual run's artifacts.
function discover() {
  const env={...process.env};
  delete env.PLAYWRIGHT_JSON_OUTPUT_FILE;
  delete env.PLAYWRIGHT_JSON_OUTPUT_NAME;
  delete env.PLAYWRIGHT_JSON_OUTPUT_DIR;
  const r=spawnSync(process.execPath,[resolve('node_modules/@playwright/test/cli.js'),'test','--list','--reporter=json','--forbid-only','--output',resolve('qa-reports/discovery')],{encoding:'utf8',env,timeout:60000,maxBuffer:16*1024*1024,windowsHide:true});
  if(r.error||r.status!==0) throw new Error(`Test discovery failed: ${r.error?.message??r.stderr??r.status}`);
  const data=JSON.parse(r.stdout);
  if(data.errors?.length) throw new Error('Playwright discovery returned errors');
  const inventory=[];
  function visit(suite) {
    for(const spec of suite.specs??[]) for(const unused of spec.tests??[]) { void unused; inventory.push({title:spec.title}); }
    for(const child of suite.suites??[]) visit(child);
  }
  for(const suite of data.suites??[]) visit(suite);
  if(!inventory.length) throw new Error('No tests discovered');
  return inventory;
}
export default class CoverageReporter {
  onBegin(config,suite) { this.tests=suite.allTests(); }
  onEnd(result) {
    const requireFull=process.env.NM_REQUIRE_FULL_COVERAGE==='1';
    try {
      const inventory=discover();
      const selected=(this.tests??[]).map(t=>({title:t.title,status:t.expectedStatus==='passed'&&t.outcome()==='expected'&&t.results.length===1&&t.results[0].status==='passed'?'passed':t.results.length&&t.results.every(r=>r.status==='skipped')?'skipped':t.results.length?'failed':'not-run'}));
      const summary=buildCoverage({guides,inventory,selected,runStatus:result.status,requireFull});
      fs.mkdirSync('qa-reports',{recursive:true});
      fs.writeFileSync('qa-reports/coverage.json',JSON.stringify(summary,null,2)+'\n');
      console.log(`\nQA COVERAGE (${requireFull?'full release gate':'selected run; gate not evaluated'})\nStructural implemented: ${summary.structuralImplemented}/${summary.guides}\nStructural passed: ${summary.structuralPassed}/${summary.guides}\nFunctional implemented: ${summary.functionalImplemented}/${summary.tools}\nFunctional selected: ${summary.functionalSelected}/${summary.tools}\nFunctional passed: ${summary.functionalPassed}/${summary.tools} (${(100*summary.functionalPassed/summary.tools).toFixed(1)}%)\nReport: qa-reports/coverage.json. Not exhaustive input coverage.`);
      if(requireFull&&!summary.releaseGate.passed) {console.error('RELEASE COVERAGE GATE FAILED: '+summary.releaseGate.reasons.join('; ')); return {status:'failed'};}
      if(requireFull) console.log('RELEASE COVERAGE GATE PASSED');
    } catch(error) {
      console.error('Coverage reporting failed:',error);
      return {status:'failed'};
    }
  }
}
