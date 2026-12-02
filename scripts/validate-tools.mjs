import assert from 'node:assert/strict';
import fs from 'node:fs';
import { guides } from '../lib/guides.ts';
const published=guides.filter(g=>g.published);
for(const g of published.filter(g=>g.tool)){
  assert.ok(['calculator','decision-check','utility'].includes(g.tool.type),g.slug);
  assert.ok(g.tool.name.trim() && /^[a-z0-9-]+$/.test(g.tool.anchor),g.slug);
  const dir='app'+g.href;
  const source=fs.readdirSync(dir).filter(f=>f.endsWith('.tsx')).map(f=>fs.readFileSync(`${dir}/${f}`,'utf8')).join('\n');
  assert.ok(source.includes(`id="${g.tool.anchor}"`) || source.includes(`id='${g.tool.anchor}'`),`Missing literal tool anchor: ${g.slug}`);
}
console.log(`PASS: ${published.length} published guides; ${published.filter(g=>g.locale==='en'&&g.tool).length} English tools; ${published.filter(g=>g.tool).length} total tool anchors checked in source.`);
console.log('Rendered anchors and behavior require browser QA.');
