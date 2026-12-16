import assert from 'node:assert/strict';
import { guides, getRelatedGuides, getUspsStatusGuides } from '../../lib/guides.ts';
import { guideEventParams, sendGuideAction, trackEvent, trackToolAction, TOOL_ACTION_CHANNEL } from '../../lib/analytics.ts';
import { ORIGIN, sitemapCheck, pageCheck, directoryCheck } from '../../scripts/production-check-core.mjs';

const published=guides.filter(g=>g.published);
assert(published.length > 0); assert(published.some(g => g.tool));
const sample=published.find(g=>g.slug==='usps-delivered-to-parcel-locker-no-key');
const dest=published.find(g=>g.slug==='usps-delivered-to-agent-no-package');
const context={slug:sample.slug,href:sample.href,locale:sample.locale,tool:sample.tool};
const expected={guide_slug:sample.slug,guide_language:'en',tool_type:'decision-check'};
for(const name of ['tool_start','tool_result','tool_export','tool_reset']) assert.deepEqual(guideEventParams(name,context),expected);
assert.deepEqual(guideEventParams('related_tool_click',context,dest),{guide_slug:sample.slug,guide_language:'en',related_guide_slug:dest.slug,related_guide_language:'en'});
assert.equal(guideEventParams('related_tool_click',context,context),null);
assert.equal(guideEventParams('tool_start',{...context,tool:undefined}),null);
assert.equal(guideEventParams('unknown',context),null);
assert.equal(sendGuideAction('tool_start',context),false);
const calls=[],events=[];
globalThis.window={gtag:(...args)=>calls.push(args),dispatchEvent:event=>events.push(event)};
assert.equal(sendGuideAction('tool_result',context),true);
assert.deepEqual(calls,[['event','tool_result',expected]]);
trackEvent('timeshare_comparison_result_changed',{developer_total_cost:987654321,filename:'private.csv'});
trackEvent('guided_entry_selected',{scenario_title:'private circumstance',scenario_id:'private'});
trackToolAction('tool_export',sample.tool.anchor);
assert.equal(calls.length,1);assert.equal(events.length,2);assert.equal(events[0].type,TOOL_ACTION_CHANNEL);assert.equal(events[0].detail,'guided_entry_selected');assert.deepEqual(events[1].detail,{action:'tool_export',anchor:sample.tool.anchor});
window.gtag=()=>{throw new Error('blocked');};assert.equal(sendGuideAction('tool_start',context),false);delete globalThis.window;
// Verify all same-language status navigation and the prioritized bidirectional relationships.
const usps=published.filter(g=>g.slug.startsWith('usps-')&&g.clusters.includes('delivery-and-returns'));
for(const g of usps) assert.deepEqual(getUspsStatusGuides(g.slug).map(x=>x.slug),usps.filter(x=>x.locale===g.locale&&x.slug!==g.slug).map(x=>x.slug));
for(const g of published){const related=getRelatedGuides(g.slug);assert(related.length<=6);assert.equal(new Set(related.map(x=>x.slug)).size,related.length);assert(related.every(x=>x.locale===g.locale&&x.published&&x.slug!==g.slug));}
for(const [a,b] of [['why-do-my-photos-show-todays-date','photo-date-checker'],['why-do-my-photos-show-todays-date','google-takeout-json-files-not-matching-photos'],['how-much-raise-changing-jobs-worth-it','leave-job-repay-tuition-reimbursement'],['how-much-raise-changing-jobs-worth-it','sign-on-bonus-repayment-calculator'],['why-is-my-external-ssd-so-slow','usb-c-dock-only-one-monitor']]){assert(getRelatedGuides(a).some(x=>x.slug===b));assert(getRelatedGuides(b).some(x=>x.slug===a));}
// Test sitemap inventory, stale deployment, duplicate and foreign URL, dates, metadata and tool anchors.
const fixed=['','/guides','/tools','/es','/about','/contact','/privacy','/terms','/es/guias','/es/herramientas','/es/acerca-de','/es/contacto','/es/privacidad','/es/terminos'];
const entry=(u,d)=>`<url><loc>${u}</loc>${d?`<lastmod>${d}T00:00:00.000Z</lastmod>`:''}</url>`;
const fixedXml=fixed.map(p=>entry(ORIGIN+p)).join('');
const guideXml=published.map(g=>entry(ORIGIN+g.href,g.lastModified)).join('');
const xml=`<urlset>${fixedXml}${guideXml}</urlset>`;
assert.deepEqual(sitemapCheck(xml,guides),{count:published.length + fixed.length,guideCount:published.length,errors:[]});
assert(sitemapCheck(xml.replace(entry(ORIGIN+sample.href,sample.lastModified),''),guides).errors.some(e=>e.includes('Missing guide URL')));
assert(sitemapCheck(xml.replace('</urlset>',entry(ORIGIN+sample.href,sample.lastModified)+'</urlset>'),guides).errors.some(e=>e.includes('Duplicate')));
assert(sitemapCheck(xml.replace(ORIGIN+sample.href,'https://example.com'+sample.href),guides).errors.some(e=>e.includes('Noncanonical')));
assert(sitemapCheck(xml.replace(entry(ORIGIN+sample.href,sample.lastModified),entry(ORIGIN+sample.href,'2020-01-01')),guides).errors.some(e=>e.includes('Revision date mismatch')));
const enc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
const html=`<html><head><title>Sample</title><meta content="${enc(sample.description)}" name="description"><link href="${ORIGIN+sample.href}" rel="canonical"></head><body><section id="${sample.tool.anchor}"></section></body></html>`;
assert.deepEqual(pageCheck(html,sample.href,{guide:sample,strictDescription:true}),[]);
assert(pageCheck(html.replace(sample.tool.anchor,'wrong-anchor'),sample.href,{guide:sample}).some(e=>e.includes('anchor')));
assert(pageCheck(html.replace('</head>','<meta name="robots" content="noindex"></head>'),sample.href).some(e=>e.includes('robots')));
assert(pageCheck(html.replace(ORIGIN,'https://example.com'),sample.href).some(e=>e.includes('canonical')));
const englishCount=published.filter(g=>g.locale==='en').length, englishTools=published.filter(g=>g.locale==='en'&&g.tool).length, spanishCount=published.filter(g=>g.locale==='es').length;
const en=published.filter(g=>g.locale==='en'), es=published.filter(g=>g.locale==='es');
const marked=(list,marker,tool=false)=>list.filter(g=>!tool||g.tool).map(g=>`<a data-nm-directory-entry="${marker}" href="${g.href}${tool?'#'+g.tool.anchor:''}">Link</a>`).join('');
assert.deepEqual(directoryCheck(`<span>${englishCount}<!-- --> decision guides</span><p>Showing ${englishCount} of ${englishCount} guides</p>`+marked(en,'guides-en'),'/guides',guides),[]);
assert.deepEqual(directoryCheck(`<p>Showing <!-- -->${englishTools}<!-- --> of <!-- -->${englishTools}<!-- --> tools</p>`+marked(en,'tools-en',true),'/tools',guides),[]);
assert.deepEqual(directoryCheck(`<p>${spanishCount}<!-- --> <!-- -->guías de decisión</p><p>${es.filter(g=>g.tool).length} herramientas</p>`+marked(es,'guides-es')+marked(es,'tools-es',true),'/es',guides),[]);
assert(directoryCheck(`<span>${englishCount-1} decision guides</span>`,'/guides',guides).length);
assert(directoryCheck(`<span>${englishCount} decision guides</span>`,'/guides',guides).length);
console.log('PASS: growth analytics schema, legacy redaction, failure isolation, locale-safe linking, production sitemap and page checks.');
