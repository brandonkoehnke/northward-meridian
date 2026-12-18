// Every regular guide unit file is included in quick and full QA. No package
// script edits are needed for each batch. Explicit paths avoid shell glob and
// Windows command line differences.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const files=readdirSync('tests/unit',{withFileTypes:true}).filter(e=>e.isFile()&&e.name.startsWith('regular-')).map(e=>e.name).sort();
if(files.some(f=>!/^regular-[a-z0-9-]+\.test\.mjs$/.test(f)))throw Error('Regular test filenames must be regular-<batch>.test.mjs');
if(!files.length)console.log('No regular guide unit test files registered yet.');
for(let i=0;i<files.length;i+=50){
  const result=spawnSync(process.execPath,['--experimental-strip-types','--test',...files.slice(i,i+50).map(f=>'tests/unit/'+f)],{stdio:'inherit',windowsHide:true});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}
if(files.length)console.log(`PASS: ${files.length} regular guide unit test file(s).`);
