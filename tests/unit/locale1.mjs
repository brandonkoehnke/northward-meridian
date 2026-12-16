import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { guides } from '../../lib/guides.ts';
import { SITE_PAIRS, GUIDE_PAIRS, SITE_PATHS, SITE_ORIGIN, localeForPath, languageDestination, localeAlternates, translationPair } from '../../lib/locales.ts';
import { localizedMetadata } from '../../lib/locale-metadata.ts';
import { STATIC_ROUTES, safePageContext } from '../../lib/analytics-transport.ts';
import { sitemapCheck, directoryInventory, localePageCheck } from '../../scripts/production-check-core.mjs';

const published = guides.filter(g => g.published);
const spanish = published.filter(g => g.locale === 'es');
const inventory = published.map(({href,title,category,locale})=>({href,title,category,locale}));

test('all static pairs and published guide translations exist, are distinct and reciprocal',()=>{
  const all = [...SITE_PAIRS,...GUIDE_PAIRS].flat();
  assert.equal(new Set(all).size, all.length);
  for(const pair of [...SITE_PAIRS,...GUIDE_PAIRS]) {
    for(const [index,path] of pair.entries()) {
      assert(existsSync(new URL('../../app'+(path==='/'?'':path)+'/page.tsx',import.meta.url)),path);
      assert.equal(localeForPath(path),index?'es':'en');
      assert.equal(languageDestination(path).href,pair[1-index]);
      const a=localeAlternates(path);
      assert.equal(a.canonical,SITE_ORIGIN+path);
      assert.equal(a.languages.en,SITE_ORIGIN+pair[0]);assert.equal(a.languages.es,SITE_ORIGIN+pair[1]);
    }
  }
  for(const pair of GUIDE_PAIRS) for(const [i,path] of pair.entries()) assert(published.some(g=>g.href===path&&g.locale===(i?'es':'en')));
});
test('untranslated guides link to a clearly named directory, not a false alternate',()=>{
  assert.equal(localeForPath('/espana'),'en');
  for(const g of published.filter(g=>!translationPair(g.href))) {
    const other=languageDestination(g.href);
    assert.equal(other.href,g.locale==='es'?'/guides':'/es/guias');
    assert.equal(other.label,g.locale==='es'?'English guides':'Guías en español');
    assert.equal(localeAlternates(g.href).languages,undefined);
  }
});
test('locale page metadata is self canonical, localized and reciprocal',()=>{
  for(const path of SITE_PATHS) {
    const meta=localizedMetadata(path,'Title','Description');
    assert.equal(meta.alternates.canonical,SITE_ORIGIN+path);
    assert.equal(meta.openGraph.locale,localeForPath(path)==='es'?'es_US':'en_US');
    const links=Object.entries(meta.alternates.languages).map(([lang,href])=>`<link rel="alternate" hreflang="${lang}" href="${href}">`).join('');
    const html=`<html lang="${localeForPath(path)}"><head>${links}</head><body></body></html>`;
    assert.deepEqual(localePageCheck(html,path),[]);
    assert(localePageCheck(html.replace('lang="'+localeForPath(path)+'"','lang="xx"'),path).length);
    assert(localePageCheck(html.replace(links,''),path).length);
  }
  assert(localePageCheck('<html lang="en"><head><link rel="alternate" hreflang="es" href="https://example.com/"></head></html>','/guides/not-translated').length);
});
test('localized directories reconcile exact registered membership and anchors',()=>{
  for(const [path,marker,entries,tools] of [['/es/guias','guides-es',spanish,false],['/es/herramientas','tools-es',spanish.filter(g=>g.tool),true]]) {
    const anchors=entries.map(g=>`<a data-nm-directory-entry="${marker}" href="${g.href}${tools?'#'+g.tool.anchor:''}">Abrir</a>`).join('');
    const html=`<p>${entries.length} ${tools?'herramientas':'guías de decisión'}</p>${anchors}`;
    assert.deepEqual(directoryInventory(html,path,guides).errors,[]);
    assert(directoryInventory(html+anchors,path,guides).errors.length);
    assert(directoryInventory(html.replace(anchors,''),path,guides).errors.length);
  }
});
test('sitemap includes all supporting routes without changing published guide dates',()=>{
  const entry=(url,date)=>`<url><loc>${url}</loc>${date?`<lastmod>${date}</lastmod>`:''}</url>`;
  const fixed=SITE_PATHS.map(path=>entry(SITE_ORIGIN+(path==='/'?'':path))).join('');
  const guideRows=published.map(g=>entry(SITE_ORIGIN+g.href,g.lastModified)).join('');
  const xml=`<urlset>${fixed}${guideRows}</urlset>`;
  assert.deepEqual(sitemapCheck(xml,guides),{count:published.length+SITE_PATHS.length,guideCount:published.length,errors:[]});
  assert(sitemapCheck(xml.replace(entry(SITE_ORIGIN+'/es/privacidad'),''),guides).errors.some(e=>e.includes('/es/privacidad')));
});
test('localized analytics routes accept only known paths and strip fragments',()=>{
  assert.deepEqual([...STATIC_ROUTES.map(r=>r.href)].sort(),[...SITE_PATHS].sort());
  for(const path of SITE_PATHS) {
    const context=safePageContext(SITE_ORIGIN+path+'#PRIVATE','',inventory);
    assert.equal(context.page_location,SITE_ORIGIN+path);
    assert.equal(safePageContext(SITE_ORIGIN+path+'?private=SECRET','',inventory),null);
  }
  assert.equal(safePageContext(SITE_ORIGIN+'/es/private','',inventory),null);
});
