import {readFileSync} from 'node:fs';
import {guides} from '../lib/guides.ts';
import {maintenanceReport} from './maintenance-core.mjs';
const args=process.argv.slice(2);
let asOf=new Date().toISOString().slice(0,10),json=false;
try {
  for(let i=0;i<args.length;i++) {
    if(args[i]==='--as-of'&&i+1<args.length){asOf=args[++i];}
    else if(args[i]==='--json') json=true;
    else throw new Error('Usage: npm run maintenance:report -- [--as-of YYYY-MM-DD] [--json]');
  }
  const ledger=JSON.parse(readFileSync(new URL('../maintenance/guide-reviews.json',import.meta.url),'utf8'));
  const result=maintenanceReport(ledger,guides,asOf);
  if(json) console.log(JSON.stringify(result,null,2));
  else {
    console.log(`MAINTENANCE QUEUE — ${result.asOf} — ${result.total} guides`);
    console.log('By risk:',result.byTier);console.log('By status:',result.byStatus);
    for(const row of result.rows) {
      console.log(`${row.tier.padEnd(10)} ${row.status.padEnd(14)} ${row.nextDue??'not reviewed'} ${row.href}`);
      for(const finding of row.followUps) console.log(`  FOLLOW UP (${finding.reviewedOn}): ${finding.topic}: ${finding.note}`);
    }
    console.log('Read-only planning queue. Unreviewed/due rows are not a claim of factual error; a source link returning 200 is not factual verification.');
  }
} catch(error){console.error(error.message);process.exitCode=1;}
