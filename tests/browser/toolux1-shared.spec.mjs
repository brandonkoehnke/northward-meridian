import {test,expect} from '@playwright/test';
const remote='/guides/how-much-is-working-from-home-worth',commute='/guides/compare-commute-costs';
const btn=(t,name)=>t.getByRole('button',{name,exact:true});
const ready=t=>t.locator('[data-nm-result="ready"]');
async function open(page,path,anchor){expect((await page.goto(path)).status()).toBe(200);const t=page.locator(`#${anchor}`);await expect(t).toBeVisible();return t;}
async function metric(t,label,expected){const p=t.getByText(label,{exact:true});await expect(p.locator('..').locator('p').nth(1)).toHaveText(expected);}
async function associatedError(page,input,text){await expect(input).toHaveAttribute('aria-invalid','true');const ids=(await input.getAttribute('aria-describedby')).split(' ');let found=false;for(const id of ids){const loc=page.locator(`[id="${id}"]`);if((await loc.textContent())===text)found=true;}expect(found).toBe(true);}

test('toolux1 shared: remote presets, method, invalid state and reset',async({page})=>{
 const t=await open(page,remote,'remote-work-value-calculator');await expect(ready(t)).toHaveCount(1);
 await metric(t,'Annual cash savings','$2,400');
 await btn(t,'Hybrid: 3 office days').click();await metric(t,'Annual cash savings','$600');await metric(t,'Commute hours recovered','96 hours');await expect(t.locator('[data-nm-preset-notice]')).toContainText('Proposed office days per week');
 await t.getByText('How this is calculated',{exact:true}).click();await expect(t.getByText('96 × 12.5 − 600 ≈ $600 annual cash savings.',{exact:true})).toBeVisible();
 await btn(t,'Remote: $4,000 pay cut').click();await metric(t,'Net annual advantage after pay cut','-$600');await expect(t.getByText(/modeled net annual disadvantage/)).toBeVisible();
 const days=t.getByRole('spinbutton',{name:'Proposed office days per week',exact:true});await days.fill('6');await associatedError(page,days,'Proposed office days cannot exceed current office days.');await expect(ready(t)).toHaveCount(0);await expect(btn(t,'Copy summary')).toHaveCount(0);
 await days.fill('8');await associatedError(page,days,'Enter 7 or less.');await days.fill('');await associatedError(page,days,'Enter a value.');
 await btn(t,'Reset example').click();await expect(days).toHaveValue('0');await metric(t,'Annual cash savings','$2,400');await metric(t,'Net annual advantage after pay cut','$2,400');
});

test('toolux1 shared: commute comparison and deterministic scenarios',async({page})=>{
 const t=await open(page,commute,'commute-cost-calculator');await expect(t.getByText(/Annual difference: \$1,560 more/)).toBeVisible();
 await btn(t,'Longer drive: fewer office days').click();await expect(t.getByText(/Annual difference: No change/)).toBeVisible();await expect(t.getByText(/32 hours less traveling per year/)).toBeVisible();
 await expect(t.locator('[data-nm-preset-notice]')).toContainText('Proposed: Actual commute days per year');
 const days=t.getByRole('group',{name:'Proposed commute'}).getByRole('spinbutton',{name:'Actual commute days per year',exact:true});
 await days.fill('1.5');await associatedError(page,days,'Enter a whole number.');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('table')).toHaveCount(0);
 await btn(t,'Longer drive: same schedule').click();await expect(days).toHaveValue('240');await expect(t.getByText(/Annual difference: \$1,560 more/)).toBeVisible();
 await days.fill('0');await expect(t.getByRole('row',{name:/Total annual cost/}).getByRole('cell').last()).toHaveText('$0');await btn(t,'Reset example').click();await expect(days).toHaveValue('240');
});

test('toolux1 shared: copy outcomes and fixed analytics payloads',async({page})=>{
 const requests=[];page.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()??''}));
 await page.addInitScript(()=>{window.__tooluxEvents=[];window.gtag=(...args)=>window.__tooluxEvents.push(args);window.__tooluxFail=true;window.__tooluxCopied='';Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{if(window.__tooluxFail)throw Error('test');window.__tooluxCopied=v;}}});});
 const t=await open(page,remote,'remote-work-value-calculator');await expect(page.locator('html')).toHaveAttribute('data-nm-analytics-guide','how-much-is-working-from-home-worth');
 await t.getByRole('spinbutton',{name:'Annual gross salary reduction (optional)',exact:true}).fill('987654');
 await btn(t,'Copy summary').click();await expect(t.getByText('Could not copy automatically. Select and copy the visible text manually.',{exact:true})).toBeVisible();
 const events=()=>page.evaluate(()=>window.__tooluxEvents);expect((await events()).filter(a=>a[1]==='tool_export')).toEqual([]);
 await expect.poll(async()=>(await events()).filter(a=>a[1]==='tool_start').length).toBe(1);
 await expect.poll(async()=>(await events()).filter(a=>a[1]==='tool_result').length).toBe(1);
 await page.evaluate(()=>{window.__tooluxFail=false;});await btn(t,'Copy summary').click();await expect(t.getByText('Copied.',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>window.__tooluxCopied)).toMatch(/Net annual advantage/);
 await expect.poll(async()=>(await events()).filter(a=>a[1]==='tool_export').length).toBe(1);
 await t.getByText('How this is calculated',{exact:true}).click();await btn(t,'Copy formula').click();
 await expect.poll(()=>page.evaluate(()=>window.__tooluxCopied)).toMatch(/Avoided days =/);expect(await page.evaluate(()=>window.__tooluxCopied)).not.toMatch(/987654|987,654/);
 await btn(t,'Reset example').click();await expect(t.getByRole('spinbutton',{name:'Annual gross salary reduction (optional)',exact:true})).toHaveValue('0');
 await expect.poll(async()=>(await events()).filter(a=>a[1]==='tool_reset').length).toBe(1);
 const payload={guide_slug:'how-much-is-working-from-home-worth',guide_language:'en',tool_type:'calculator'};
 for(const event of await events()){expect(['tool_start','tool_result','tool_export','tool_reset']).toContain(event[1]);expect(event).toEqual(['event',event[1],payload]);}
 expect(JSON.stringify(requests)).not.toMatch(/987654|987%2C654|987,654/);expect(requests.every(r=>['GET','HEAD'].includes(r.method)&&!r.body)).toBe(true);
});

for(const [path,anchor] of [[remote,'remote-work-value-calculator'],[commute,'commute-cost-calculator']])test(`toolux1 shared: keyboard and narrow viewport ${anchor}`,async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,path,anchor);
 for(const width of [320,390]){
   await page.setViewportSize({width,height:844});await page.evaluate(()=>document.fonts.ready);
   const pageWidth=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(pageWidth.s).toBeLessThanOrEqual(pageWidth.w+1);
 }
 const first=t.getByRole('spinbutton').first();await expect(first).toBeEnabled();await first.focus();await expect(first).toBeFocused();
 await page.keyboard.press('Tab');await expect(t.getByRole('spinbutton').nth(1)).toBeFocused();
 const reset=btn(t,'Reset example');await expect(reset).toBeEnabled();await reset.focus();await expect(reset).toBeFocused();await page.keyboard.press('Enter');await expect(ready(t)).toHaveCount(1);
});
