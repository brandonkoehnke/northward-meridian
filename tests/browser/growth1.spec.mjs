import { test, expect } from '@playwright/test';
import { guides, getUspsStatusGuides } from '../../lib/guides.ts';

const getGuide = slug => {
  const g = guides.find(g => g.slug === slug && g.published && g.tool);
  if (!g) throw new Error(`Missing test guide: ${slug}`);
  return g;
};
const calls = page => page.evaluate(() => window.__nmEvents);
const byName = (page, name) => page.evaluate(eventName => window.__nmEvents.filter(x => x[1] === eventName), name);
const expected = (event,g) => ['event',event,{guide_slug:g.slug,guide_language:g.locale,tool_type:g.tool.type}];
async function mock(page) {
  const network=[];
  page.on('request',req=>{if(/googletagmanager\.com|google-analytics\.com/.test(req.url()))network.push(req.url());});
  await page.addInitScript(()=>{
    window.__nmEvents=[];
    window.gtag=(...args)=>window.__nmEvents.push(args);
    window.__nmClipboardFails=true;
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{if(window.__nmClipboardFails)throw new Error('test clipboard denied');}}});
  });
  return network;
}
async function visit(page,g) {
  expect((await page.goto(g.href)).status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('data-nm-analytics-guide',g.slug);
  const t=page.locator(`[id="${g.tool.anchor}"]`);
  await expect(t).toBeVisible();
  return t;
}

test('growth analytics: first interaction, result, clipboard success and related navigation',async({page})=>{
  const network=await mock(page);
  const g=getGuide('usps-delivered-to-parcel-locker-no-key');
  const t=await visit(page,g);
  expect(await calls(page)).toEqual([]); // no default-result or page-load telemetry
  const button=t.getByRole('button',{name:'Copy next steps',exact:true});
  await button.click(); // trusted interaction; mocked clipboard rejects
  await expect.poll(()=>byName(page,'tool_start')).toEqual([expected('tool_start',g)]);
  await expect.poll(()=>byName(page,'tool_result')).toEqual([expected('tool_result',g)]);
  expect(await byName(page,'tool_export')).toEqual([]);
  await page.evaluate(()=>{window.__nmClipboardFails=false;});
  await button.click();
  await expect(t.getByText('Copied to clipboard.',{exact:true})).toBeVisible();
  await expect.poll(()=>byName(page,'tool_export')).toEqual([expected('tool_export',g)]);
  await t.getByRole('combobox',{name:/What is missing or not working/}).selectOption('key');
  expect(await byName(page,'tool_start')).toHaveLength(1);
  expect(await byName(page,'tool_result')).toHaveLength(1);
  const d=getGuide('usps-delivered-to-agent-no-package');
  await page.locator('[data-nm-status-navigation]').locator(`a[href="${d.href}"]`).click();
  await expect(page).toHaveURL(new RegExp(d.href+'$'));
  await expect(page.locator('html')).toHaveAttribute('data-nm-analytics-guide',d.slug);
  // Next Link navigation is client-side. Assert the prior route event, without URL or selected scenario details.
  await expect.poll(()=>byName(page,'related_tool_click')).toEqual([['event','related_tool_click',{guide_slug:g.slug,guide_language:'en',related_guide_slug:d.slug,related_guide_language:'en'}]]);
  expect(network).toEqual([]);
});

test('growth analytics: invalid inputs and reset do not create result events',async({page})=>{
  const network=await mock(page);
  const g=getGuide('winter-tires-second-set-cost-comparison');
  const t=await visit(page,g);
  const reset=t.getByRole('button',{name:'Reset',exact:true});
  const evaluate=t.getByRole('button',{name:'Evaluate example or inputs',exact:true});
  await reset.click();expect(await calls(page)).toEqual([]);
  await t.getByRole('textbox',{name:'Ownership comparison years',exact:true}).fill('0');
  await evaluate.click();await expect(t.getByRole('alert')).toBeVisible();
  await expect.poll(()=>byName(page,'tool_start')).toEqual([expected('tool_start',g)]);
  expect(await byName(page,'tool_result')).toEqual([]);
  await reset.click();await expect.poll(()=>byName(page,'tool_reset')).toEqual([expected('tool_reset',g)]);
  await evaluate.click();await expect(t.getByRole('heading',{name:'Scenario results',exact:true})).toBeVisible();
  await expect.poll(()=>byName(page,'tool_result')).toEqual([expected('tool_result',g)]);
  await reset.click();await evaluate.click();
  expect(await byName(page,'tool_start')).toHaveLength(1);expect(await byName(page,'tool_result')).toHaveLength(1);
  expect(await byName(page,'tool_reset')).toHaveLength(2);
  expect(network).toEqual([]);
});

test('growth analytics: local file inputs send only registered public metadata',async({page})=>{
  const network=await mock(page);
  const g=getGuide('cloud-backup-upload-time-calculator');
  const t=await visit(page,g);
  await t.getByLabel('Select local files (sizes only)',{exact:true}).setInputFiles({name:'PRIVATE-CLIENT-NAME.txt',mimeType:'text/plain',buffer:Buffer.from('private input contents')});
  await t.getByRole('button',{name:'Evaluate example or inputs',exact:true}).click();
  await expect(t.getByRole('heading',{name:'Scenario results',exact:true})).toBeVisible();
  await expect.poll(()=>calls(page)).toEqual([expected('tool_start',g),expected('tool_result',g)]);
  expect(network).toEqual([]);
});

test('growth analytics: Spanish shared model uses the Spanish registry identity',async({page})=>{
  const network=await mock(page);
  const g=getGuide('precheck-global-entry-nexus-clear-comparacion');
  const t=await visit(page,g);
  expect(await calls(page)).toEqual([]);
  await t.getByRole('button',{name:'Comparar planes del hogar',exact:true}).click();
  await expect(t.getByRole('heading',{name:'Comparación del hogar a cinco años',exact:true})).toBeVisible();
  await expect.poll(()=>calls(page)).toEqual([expected('tool_start',g),expected('tool_result',g)]);
  await t.getByRole('button',{name:'Restablecer',exact:true}).click();
  await expect.poll(()=>byName(page,'tool_reset')).toEqual([expected('tool_reset',g)]);
  expect(network).toEqual([]);
});

test('growth navigation: USPS status links, editorial method notes and locale coverage',async({page})=>{
  test.setTimeout(120000);
  const statusGuides=guides.filter(g=>g.published&&g.slug.startsWith('usps-')&&g.clusters.includes('delivery-and-returns'));
  for(const g of statusGuides){
    await page.goto(g.href);
    const nav=page.locator('[data-nm-status-navigation]');
    await expect(nav).toHaveCount(1);
    const links=await nav.locator('a[href]').evaluateAll(as=>as.map(a=>a.getAttribute('href')));
    expect(links.sort()).toEqual(getUspsStatusGuides(g.slug).map(x=>x.href).sort());
  }
  const optimized=['usps-delivered-to-parcel-locker-no-key','why-do-my-photos-show-todays-date','idle-or-turn-car-off-fuel-efficiency','how-much-raise-changing-jobs-worth-it','engine-braking-automatic-transmission','why-is-my-external-ssd-so-slow'];
  for(const slug of optimized){
    const g=getGuide(slug);await page.goto(g.href);
    const note=page.getByRole('complementary',{name:'Method and next steps'});await expect(note).toBeVisible();
    await expect(note.locator('a[href="/about#methodology"]')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',g.description);
  }
  await expect(page.locator('a[href="/about#founder"]')).toBeVisible();
  await page.goto('/about');await expect(page.locator('#methodology')).toBeVisible();
  const founder=page.locator('#founder');
  await expect(founder).toContainText('Brandon Koehnke');
  await expect(founder).toContainText('MBA in Organizational Leadership from Eastern University');
  await expect(founder).toContainText('I started Northward Meridian');
  await expect(founder).not.toContainText('Organizational Management');
  await expect(founder).not.toContainText(/employer|endorsement|endorsed/i);
  await expect(page.locator('#methodology').locator('a[href="/terms"]')).toBeVisible();
  const identity=await page.locator('script[type="application/ld+json"]').allTextContents();
  const graph=identity.map(JSON.parse).find(x=>Array.isArray(x['@graph']))['@graph'];
  const person=graph.find(x=>x['@type']==='Person');
  expect(person.name).toBe('Brandon Koehnke');
  expect(person.description).toContain('MBA in Organizational Leadership from Eastern University');
  expect(person.description).not.toContain('Organizational Management');
  expect(person.alumniOf.map(x=>x.name)).toEqual(['Messiah University','Eastern University']);
  expect(graph.find(x=>x['@type']==='Organization').founder['@id']).toBe('https://www.northwardmeridian.com/about#founder');
});
