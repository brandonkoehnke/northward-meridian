import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';
import { cases } from '../fixtures/batch92-111.mjs';
const fmt=(value,metric)=>{
  if(value===null)return 'No positive crossover';
  if(typeof value==='string')return value;
  if(['money','moneyOrStr'].includes(metric.fmt))return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Math.abs(value)<0.005?0:value)+metric.suffix;
  const digits=metric.fmt==='prec8'?8:metric.fmt==='prec'?4:2;
  return new Intl.NumberFormat('en-US',{maximumFractionDigits:digits}).format(Math.abs(value)<0.5*10**(-digits)?0:value)+metric.suffix;
};
async function metric(t,m,value){const card=t.locator(`[data-metric=${JSON.stringify(m.label)}]`);await expect(card).toHaveCount(1);await expect(card.locator('p').last()).toHaveText(fmt(value,m));}
async function apply(t,c,patch){for(const [key,value] of Object.entries(patch)){const f=c.fields[key];const control=t.getByRole(f.select?'combobox':'textbox',{name:f.label,exact:true});if(f.select)await control.selectOption(String(value));else await control.fill(String(value));}}
async function checkMobile(page,t){const original=page.viewportSize();try{await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.fonts.ready);const w=await page.evaluate(()=>({client:document.documentElement.clientWidth,actual:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(w.actual,'populated page overflow').toBeLessThanOrEqual(w.client+1);expect(await t.evaluate(el=>el.scrollWidth>el.clientWidth+1),'populated tool overflow').toBe(false);}finally{if(original)await page.setViewportSize(original);}}
for(const c of cases)test(`functional ${c.slug}`,async({page})=>{
  const g=guides.find(g=>g.slug===c.slug&&g.published&&g.tool);expect(g,c.slug).toBeTruthy();const errors=[];page.on('pageerror',e=>errors.push(e.message));const response=await page.goto(g.href);expect(response.status()).toBe(200);const t=page.locator(`[id="${g.tool.anchor}"]`);await expect(t).toBeVisible();
  const calculate=t.getByRole('button',{name:'Evaluate example or inputs',exact:true}),reset=t.getByRole('button',{name:'Reset',exact:true});
  await calculate.click();await expect(t.getByRole('heading',{name:'Scenario results',exact:true})).toBeVisible();
  for(const m of c.metrics)await metric(t,m,m.expected);
  await checkMobile(page,t);await capturePopulated(page,t,c.slug);
  for(const v of c.changes){await reset.click();await apply(t,c,v.patch);await calculate.click();await metric(t,c.metrics.find(m=>m.key===v.key),v.expected);}
  for(const [patch,key,expected] of c.extra){await reset.click();await apply(t,c,patch);await calculate.click();await metric(t,c.metrics.find(m=>m.key===key),expected);}
  if(c.files){await reset.click();await t.getByLabel('Select local files (sizes only)',{exact:true}).setInputFiles([{name:'one.bin',mimeType:'application/octet-stream',buffer:Buffer.alloc(11)},{name:'two.bin',mimeType:'application/octet-stream',buffer:Buffer.alloc(13)}]);await expect(t.getByRole('status')).toHaveText('2 selected files; sizes only.');await expect(t.getByRole('textbox',{name:'Total file bytes',exact:true})).toHaveValue('24');}
  await reset.click();await apply(t,c,c.invalid);await calculate.click();await expect(t.getByRole('alert')).toBeVisible();await reset.click();await expect(t.getByRole('heading',{name:'Scenario results',exact:true})).toHaveCount(0);for(const [key,value] of Object.entries(c.defaults)){const f=c.fields[key];await expect(t.getByRole(f.select?'combobox':'textbox',{name:f.label,exact:true})).toHaveValue(String(value));}expect(errors).toEqual([]);
});
