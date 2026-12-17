import {test} from 'node:test';
import assert from 'node:assert/strict';
import {guides} from '../../lib/guides.ts';
import {LIBRARY_KEY,RECENT_LIMIT,emptyLibrary,parseLibrary,changeLibrary,writeLibrary,matchesToolSearch} from '../../lib/tool-library.ts';
const tools=guides.filter(g=>g.published&&g.tool),known=new Set(tools.map(g=>g.slug));
const [a,b]=tools.map(g=>g.slug);
function memory(initial=null){let raw=initial,writes=0;return {getItem:k=>{assert.equal(k,LIBRARY_KEY);return raw;},setItem:(k,v)=>{assert.equal(k,LIBRARY_KEY);raw=v;writes++;},get raw(){return raw;},get writes(){return writes;}};}
test('library: exact registered tool IDs, invalid schema and unknown values fail closed',()=>{
 for(const raw of ['','{}','[]','null','invalid',JSON.stringify({...emptyLibrary(),extra:'PRIVATE'}),JSON.stringify({...emptyLibrary(),version:2}),JSON.stringify({...emptyLibrary(),recentEnabled:'true'}),'x'.repeat(32769)])assert.deepEqual(parseLibrary(raw,known),emptyLibrary());
 const raw=JSON.stringify({version:1,favorites:[a,a,'SECRET','/guides/'+b,b,42],recentEnabled:true,recent:[b,'?private=SECRET',b,a]});assert.deepEqual(parseLibrary(raw,known),{version:1,favorites:[a,b],recentEnabled:true,recent:[b,a]});
 assert.deepEqual(parseLibrary(JSON.stringify({...emptyLibrary(),recent:[a]}),known).recent,[]);
 assert.equal(known.size,tools.length);
});
test('library: visits with no opt-in never create or rewrite a record',()=>{
 for(const initial of [null,'malformed',JSON.stringify(emptyLibrary())]){const s=memory(initial);assert(writeLibrary(s,{type:'visit',slug:a},known));assert.equal(s.raw,initial);assert.equal(s.writes,0);}
});
test('library: explicit favorites toggle, preserve recent preference and never accept private slugs',()=>{
 const s=memory();assert(writeLibrary(s,{type:'favorite',slug:a},known));assert.deepEqual(parseLibrary(s.raw,known),{...emptyLibrary(),favorites:[a]});
 assert.equal(writeLibrary(s,{type:'favorite',slug:'private=salary'},known),false);assert(!s.raw.includes('salary'));
 assert(writeLibrary(s,{type:'recent-enabled',enabled:true},known));assert(writeLibrary(s,{type:'visit',slug:b},known));assert(writeLibrary(s,{type:'favorite',slug:a},known));assert.deepEqual(parseLibrary(s.raw,known),{...emptyLibrary(),recentEnabled:true,recent:[b]});
});
test('library: recent order is deduplicated and capped across locales',()=>{
 let state=changeLibrary(emptyLibrary(),{type:'recent-enabled',enabled:true},known);const sequence=tools.slice(0,RECENT_LIMIT+4).map(g=>g.slug);for(const slug of sequence)state=changeLibrary(state,{type:'visit',slug},known);assert.deepEqual(state.recent,sequence.slice(-RECENT_LIMIT).reverse());state=changeLibrary(state,{type:'visit',slug:sequence[sequence.length-3]},known);assert.equal(state.recent[0],sequence[sequence.length-3]);assert.equal(new Set(state.recent).size,RECENT_LIMIT);assert.deepEqual(changeLibrary(state,{type:'visit',slug:'PRIVATE'},known),state);
});
test('library: clearing and disabling history are independent of favorites and analytics',()=>{
 const s=memory(JSON.stringify({version:1,favorites:[a],recentEnabled:true,recent:[b]}));writeLibrary(s,{type:'clear-recent'},known);assert.deepEqual(parseLibrary(s.raw,known),{...emptyLibrary(),favorites:[a],recentEnabled:true});writeLibrary(s,{type:'visit',slug:b},known);writeLibrary(s,{type:'recent-enabled',enabled:false},known);assert.deepEqual(parseLibrary(s.raw,known),{...emptyLibrary(),favorites:[a]});writeLibrary(s,{type:'visit',slug:b},known);assert.deepEqual(parseLibrary(s.raw,known).recent,[]);writeLibrary(s,{type:'clear-favorites'},known);assert.deepEqual(parseLibrary(s.raw,known),emptyLibrary());
 const corrupt=memory(JSON.stringify({...emptyLibrary(),recent:['PRIVATE']}));writeLibrary(corrupt,{type:'clear-recent'},known);assert(!corrupt.raw.includes('PRIVATE'));
});
test('library: storage errors do not falsely report successful mutations',()=>{
 for(const storage of [{getItem(){throw Error('blocked');},setItem(){assert.fail();}},{getItem(){return null;},setItem(){throw Error('quota');}},{getItem(){return null;},setItem(){/* ignored */}}])assert.equal(writeLibrary(storage,{type:'favorite',slug:a},known),false);
});
test('library: accent-insensitive multiword search matches public catalog text only',()=>{
 assert(matchesToolSearch('  TECNOLOGIA   csv  ','Revisor CSV Tecnología'));assert(matchesToolSearch('privacidad foto','Foto: revisor de privacidad EXIF'));assert(!matchesToolSearch('csv private','Revisor CSV Tecnología'));assert(matchesToolSearch('','any tool'));assert(matchesToolSearch('cafe','café'));
});
