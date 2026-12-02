import fs from 'node:fs';
import { guides } from '../../lib/guides.ts';
const existing = [
 ['checksum browser worker','verify-sha256-checksum'], ['duplicate browser worker','find-duplicate-files-different-names'], ['USPS branches','usps-delivered-to-agent-no-package'], ['charger ratings','higher-wattage-usb-c-laptop-charger'], ['commute arithmetic','compare-commute-costs'], ['Takeout archive inventory','extract-multiple-google-takeout-zip-files'], ['folder backup inventory','compare-two-folders-backup-checker'], ['photo EXIF','photo-date-checker']
];
export default class CoverageReporter {
 onBegin(config,suite){this.tests=suite.allTests();}
 onEnd(){
  const published=guides.filter(g=>g.published), tools=published.filter(g=>g.tool);
  const rows=tools.map(g=>{
   const matching=this.tests.filter(t=>t.title===`functional ${g.slug}`||existing.some(([prefix,slug])=>slug===g.slug&&t.title.startsWith(prefix)));
   const passed=matching.length>0&&matching.every(t=>t.outcome()==='expected'&&t.results.some(r=>r.status==='passed'));
   return {slug:g.slug,implemented:matching.length>0,passed};
  });
  const structural=published.filter(g=>this.tests.some(t=>t.title===`structure ${g.slug}`&&t.outcome()==='expected'&&t.results.some(r=>r.status==='passed'))).length;
  const passed=rows.filter(r=>r.passed).length, implemented=rows.filter(r=>r.implemented).length;
  const summary={guides:published.length,tools:tools.length,structuralPassed:structural,functionalImplemented:implemented,functionalPassed:passed,toolsDetail:rows};
  fs.mkdirSync('qa-reports',{recursive:true}); fs.writeFileSync('qa-reports/coverage.json',JSON.stringify(summary,null,2)+'\n');
  console.log(`\nQA COVERAGE (selected run only)\nStructural: ${structural}/${published.length}\nFunctional tests selected: ${implemented}/${tools.length}\nFunctional tests passed: ${passed}/${tools.length} (${(100*passed/tools.length).toFixed(1)}%)\nSee qa-reports/coverage.json for tool-level results. Not exhaustive input coverage.`);
 }
}
