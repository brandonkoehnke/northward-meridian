import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { catalogFromSource } from './dev2-core.mjs';

export function git(args,root=process.cwd()) {
  return execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:64*1024*1024,windowsHide:true});
}
const nul = value=>value.split('\0').filter(Boolean);
export function gitSnapshot(base='HEAD',{root=process.cwd(),release=false}={}) {
  root=path.resolve(root);
  if(path.relative(root,path.resolve(git(['rev-parse','--show-toplevel'],root).trim()))!=='')throw Error('Run from repository root');
  if(!base||base.startsWith('-'))throw Error('Expected a Git base commit/ref');
  const head=git(['rev-parse','HEAD'],root).trim();
  const baseCommit=git(['rev-parse','--verify',`${base}^{commit}`],root).trim();
  // Do not permit an unrelated or future comparison point.
  git(['merge-base','--is-ancestor',baseCommit,head],root);
  if(nul(git(['ls-files','-v','-z'],root)).some(s=>!s.startsWith('H ')))throw Error('Resolve sparse/assume-unchanged/skip-worktree or unmerged index entries first');
  if(nul(git(['ls-files','--others','--exclude-standard','-z'],root)).length)throw Error('Stage all nonignored candidate files before planning QA');
  git(['diff','--quiet','--exit-code'],root);
  const tree=git(['write-tree'],root).trim();
  const headTree=git(['rev-parse','HEAD^{tree}'],root).trim();
  const branch=git(['branch','--show-current'],root).trim();
  if(release&&(branch!=='main'||tree!==headTree||head!==git(['rev-parse','origin/main'],root).trim()))throw Error('Production release requires clean synchronized main (git fetch/pull first)');
  const entries=nul(git(['ls-tree','-r','-z',tree],root));
  if(entries.some(x=>!/^100(?:644|755) blob [a-f0-9]+\t/.test(x)))throw Error('Nonregular Git entry; use explicit manual qualification');
  const files=entries.map(x=>x.slice(x.indexOf('\t')+1));
  const diff=nul(git(['diff','--name-status','--no-renames','-z',baseCommit,tree,'--'],root));
  if(diff.length%2)throw Error('Unexpected Git diff format');
  const changes=[];
  for(let i=0;i<diff.length;i+=2)changes.push({status:diff[i],file:diff[i+1]});
  git(['diff','--check',baseCommit,tree,'--'],root);
  const cache=new Map(),oldCache=new Map();
  const readNew=file=>{if(!files.includes(file))throw Error(`File not in candidate tree: ${file}`);if(!cache.has(file))cache.set(file,readFileSync(path.join(root,file),'utf8'));return cache.get(file);};
  const readOld=file=>{if(!oldCache.has(file))oldCache.set(file,git(['show',`${baseCommit}:${file}`],root));return oldCache.get(file);};
  // Check candidate identity again after build/tests; do not use stale passes
  // if a generator or manual edit changed tracked or nonignored source.
  function recheck(){
    if(git(['rev-parse','HEAD'],root).trim()!==head||git(['branch','--show-current'],root).trim()!==branch||git(['write-tree'],root).trim()!==tree||nul(git(['ls-files','--others','--exclude-standard','-z'],root)).length||nul(git(['ls-files','-v','-z'],root)).some(s=>!s.startsWith('H ')))throw Error('Candidate changed during operation');
    git(['diff','--quiet','--exit-code'],root);
    if(release&&head!==git(['rev-parse','origin/main'],root).trim())throw Error('Remote tracking ref changed during release');
  }
  return {root,head,headTree,branch,baseCommit,tree,changes,files,readOld,readNew,recheck,
    oldGuides:catalogFromSource(readOld('lib/guides.ts')),newGuides:catalogFromSource(readNew('lib/guides.ts'))};
}
