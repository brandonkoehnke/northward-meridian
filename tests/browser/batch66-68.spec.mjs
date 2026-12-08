import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';

async function openTool(page, slug) {
  const guide = guides.find(g => g.slug === slug && g.published && g.tool);
  expect(guide, slug).toBeTruthy();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(guide.href);
  const tool = page.locator(`[id="${guide.tool.anchor}"]`);
  await expect(tool).toBeVisible();
  return { tool, errors };
}
const amount = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
const esAmount = (n, currency='USD') => `${new Intl.NumberFormat('es-US',{maximumFractionDigits:2}).format(n)} ${currency}`;
const select = (t, label, v) => t.getByRole('combobox',{name:label,exact:true}).selectOption(v);
const fill = (t, label, v) => t.getByRole('spinbutton',{name:label,exact:true}).fill(String(v));
async function metric(t, label, value) {
  const card = t.getByText(label,{exact:true}).locator('..');
  await expect(card.getByText(value,{exact:true})).toBeVisible();
}
async function clipboardRoundTrip(page, tool, button, textarea, success, failure) {
  const summary = await tool.locator(textarea).inputValue();
  expect(summary).not.toBe('');
  // Deterministic browser mock: exercises the actual click handler and visible
  // summary in the page; does not rely on the host OS clipboard.
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText: async text => { window.__nmCopiedText = text; }}}));
  await tool.getByRole('button',{name:button,exact:true}).click();
  await expect(tool.getByText(success,{exact:true})).toBeVisible();
  expect(await page.evaluate(() => window.__nmCopiedText)).toBe(summary);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText: async () => { throw new Error('Clipboard unavailable'); }}}));
  await tool.getByRole('button',{name:button,exact:true}).click();
  await expect(tool.getByText(failure,{exact:true})).toBeVisible();
}
async function mobileCheck(page, tool) {
  const original = page.viewportSize();
  try {
    await page.setViewportSize({width:390,height:844});
    await expect(tool).toBeVisible();
    const overflow = await tool.evaluate(el => el.scrollWidth > el.clientWidth + 1);
    expect(overflow,'tool has horizontal overflow at 390 px').toBe(false);
  } finally { if (original) await page.setViewportSize(original); }
}

test('functional usps-no-access-to-delivery-location', async ({page}) => {
  const slug = 'usps-no-access-to-delivery-location';
  const {tool:t,errors} = await openTool(page,slug);
  await expect(t.getByRole('heading',{name:'Check the timestamp of the latest scan'})).toBeVisible();
  await select(t,'How long since the latest No Access scan?','within');
  await expect(t.getByRole('heading',{name:'Monitor the next-business-day retry'})).toBeVisible();
  await expect(t.getByRole('listitem').filter({hasText:/You do not normally need to schedule redelivery/})).toBeVisible();
  await select(t,'Where is the package being delivered?','apartment');
  await expect(t.getByRole('listitem').filter({hasText:/Ask building management or the mailroom/})).toBeVisible();
  await select(t,'Is there an obvious access obstruction?','yes');
  await expect(t.getByRole('listitem').filter({hasText:/Remove the access obstruction/})).toBeVisible();
  await select(t,'Has another delivery attempt also failed?','yes');
  await expect(t.getByRole('listitem').filter({hasText:/a further attempt also failed/})).toBeVisible();
  await t.getByRole('checkbox',{name:'This package is time-sensitive.'}).check();
  await expect(t.getByRole('listitem').filter({hasText:/For an urgent item/})).toBeVisible();
  await select(t,'How long since the latest No Access scan?','over');
  await expect(t.getByRole('heading',{name:'Submit a USPS service request'})).toBeVisible();
  await select(t,'Is there an obvious access obstruction?','no');
  await expect(t.getByRole('listitem').filter({hasText:/Even if nothing is blocking access now/})).toBeVisible();
  const summary = await t.locator('#no-access-summary').inputValue();
  expect(summary).toContain('More than 24 hours');
  expect(summary).toContain('Apartment or managed building');
  expect(summary).toContain('Time-sensitive: Yes');
  expect(await t.locator('input:not([type=checkbox]),textarea:not([readonly])').count()).toBe(0);
  await mobileCheck(page,t);
  await capturePopulated(page,t,slug);
  await clipboardRoundTrip(page,t,'Copy next steps','#no-access-summary','Copied to clipboard.','Copy failed. Select and copy the summary manually.');
  await t.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(t.getByRole('combobox',{name:'How long since the latest No Access scan?'})).toHaveValue('unknown');
  await expect(t.getByRole('combobox',{name:'Where is the package being delivered?'})).toHaveValue('house');
  await expect(t.getByRole('checkbox')).not.toBeChecked();
  await expect(t.getByRole('heading',{name:'Check the timestamp of the latest scan'})).toBeVisible();
  expect(errors).toEqual([]);
});

test('functional sign-on-bonus-repayment-calculator', async ({page}) => {
  const slug = 'sign-on-bonus-repayment-calculator';
  const {tool:t,errors} = await openTool(page,slug);
  const repayment = 'Estimated contractual repayment now';
  await expect(t.getByRole('heading',{name:'Enter your numbers to see the estimate.'})).toBeVisible();
  await expect(t.getByText(repayment,{exact:true})).toHaveCount(0);
  await t.getByRole('button',{name:'Calculate example'}).click();
  await metric(t,repayment,amount(5000)); // $12,000 * 5 / 12
  await metric(t,'Original gross bonus retained',amount(7000));
  await metric(t,'Advantage of waiting (negative favors leaving now)',amount(0)); // 5,000 - 5*1,000
  await select(t,'Repayment schedule in your agreement','cliff');
  await fill(t,'Original gross sign-on bonus ($)',10000);
  await fill(t,'Completed service at exit now (months)',11);
  await fill(t,'Additional monthly compensation if you switch now ($)',2000);
  await metric(t,repayment,amount(10000));
  await metric(t,'Repayment at later exit',amount(0));
  await metric(t,'Advantage of waiting (negative favors leaving now)',amount(8000));
  await fill(t,'Completed service at exit now (months)',12);
  await metric(t,repayment,amount(0));
  await fill(t,'Completed service at exit now (months)',11);
  await select(t,'Repayment schedule in your agreement','custom');
  await fill(t,'Confirmed gross repayment now ($)',3000);
  await fill(t,'Confirmed gross repayment at later exit ($)',1000);
  await fill(t,'New employer contribution toward repayment ($)',1500);
  await metric(t,repayment,amount(3000));
  await metric(t,'Remaining repayment after entered contribution',amount(1500));
  await select(t,'When would repayment happen relative to the original payment?','later');
  await expect(t.getByRole('paragraph').filter({hasText:/Later tax year: federal income-tax withholding/})).toBeVisible();
  await metric(t,repayment,amount(3000));
  await fill(t,'Confirmed gross repayment now ($)',11000);
  await expect(t.getByText(/Enter confirmed custom repayment amounts/)).toBeVisible();
  await expect(t.getByRole('button',{name:'Copy estimate'})).toBeDisabled();
  await fill(t,'Confirmed gross repayment now ($)',3000);
  await fill(t,'Completed service at exit now (months)',13);
  await expect(t.getByText(/Enter valid amounts and whole service months/)).toBeVisible();
  await fill(t,'Completed service at exit now (months)',11);
  await fill(t,'Original gross sign-on bonus ($)','');
  await expect(t.getByText(/Enter valid amounts and whole service months/)).toBeVisible();
  await fill(t,'Original gross sign-on bonus ($)',1000000000);
  await select(t,'Repayment schedule in your agreement','cliff');
  await metric(t,repayment,amount(1000000000));
  await mobileCheck(page,t);
  await fill(t,'Original gross sign-on bonus ($)',12000);
  await select(t,'Repayment schedule in your agreement','prorated');
  await fill(t,'Completed service at exit now (months)',7);
  await fill(t,'New employer contribution toward repayment ($)',2000);
  await fill(t,'Additional monthly compensation if you switch now ($)',1500);
  await metric(t,repayment,amount(5000));
  await metric(t,'Remaining repayment after entered contribution',amount(3000));
  await metric(t,'Advantage of waiting (negative favors leaving now)',amount(-2500));
  await expect(t.getByText(/Leaving now has a higher modeled gross value/)).toBeVisible();
  await capturePopulated(page,t,slug);
  await clipboardRoundTrip(page,t,'Copy estimate','#bonus-summary','Copied to clipboard.','Copy failed. Select and copy the summary manually.');
  await t.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(t.getByRole('heading',{name:'Enter your numbers to see the estimate.'})).toBeVisible();
  await expect(t.getByRole('spinbutton',{name:'Original gross sign-on bonus ($)'})).toHaveValue('12000');
  await expect(t.getByRole('combobox',{name:'Repayment schedule in your agreement'})).toHaveValue('prorated');
  expect(errors).toEqual([]);
});

test('functional cuanto-aumento-sueldo-cambiar-trabajo', async ({page}) => {
  const slug = 'cuanto-aumento-sueldo-cambiar-trabajo';
  const {tool:t,errors} = await openTool(page,slug);
  const eq = 'Sueldo anual de equilibrio';
  const delta = 'Diferencia económica anual recurrente';
  const payback = 'Recuperación económica de gastos únicos (sin valorar el tiempo)';
  await expect(t.getByRole('heading',{name:'Ingrese sus cifras para ver la estimación.'})).toBeVisible();
  await expect(t.getByText(eq,{exact:true})).toHaveCount(0);
  await t.getByRole('button',{name:'Calcular ejemplo'}).click();
  await metric(t,eq,esAmount(64400)); // 60,000 + 1,000 + 12*200 + 2,000/2
  await metric(t,'Sueldo anual objetivo',esAmount(67400)); // 64,400 + 5% * 60,000
  await metric(t,delta,esAmount(4600)); // 8,000 - 1,000 - 2,400
  await metric(t,'Balance del primer año (sin valorar el tiempo)',esAmount(2600));
  await metric(t,'Horas adicionales de traslado al año','96 h');
  await select(t,'Moneda de todas las cifras','MXN');
  await metric(t,eq,esAmount(64400,'MXN'));
  await select(t,'Base salarial de ambas cifras','net');
  await expect(t.getByText(/no vuelva a restar las deducciones/)).toBeVisible();
  await metric(t,delta,esAmount(4600,'MXN'));
  await fill(t,'Sueldo anual actual',40000);
  await fill(t,'Sueldo anual de la oferta',40000);
  await fill(t,'Diferencia anual de beneficios (nuevo menos actual)',0);
  await fill(t,'Diferencia mensual de transporte (nuevo menos actual)',0);
  await fill(t,'Otros gastos mensuales adicionales (nuevo menos actual)',0);
  await fill(t,'Gastos únicos del cambio',0);
  await fill(t,'Horas adicionales de traslado por semana',0);
  await fill(t,'Mejora económica anual deseada (% del sueldo actual)',0);
  await metric(t,eq,esAmount(40000,'MXN'));
  await metric(t,delta,esAmount(0,'MXN'));
  await fill(t,'Gastos únicos del cambio',1000);
  await metric(t,payback,'Sin recuperación');
  await fill(t,'Sueldo anual de la oferta',41200);
  await metric(t,payback,'10 meses');
  await fill(t,'Diferencia mensual de transporte (nuevo menos actual)',100);
  await metric(t,delta,esAmount(0,'MXN'));
  await fill(t,'Diferencia mensual de transporte (nuevo menos actual)',-150);
  await fill(t,'Sueldo anual de la oferta',39000);
  await metric(t,delta,esAmount(800,'MXN'));
  await fill(t,'Sueldo anual actual',0);
  await expect(t.getByText(/Revise los datos/)).toBeVisible();
  await expect(t.getByRole('button',{name:'Copiar resumen'})).toBeDisabled();
  await fill(t,'Sueldo anual actual',40000);
  await fill(t,'Años previstos en el nuevo empleo',0);
  await expect(t.getByText(/Revise los datos/)).toBeVisible();
  await fill(t,'Años previstos en el nuevo empleo',2);
  await fill(t,'Gastos únicos del cambio',0);
  await fill(t,'Horas adicionales de traslado por semana',2);
  await fill(t,'Semanas de traslado por año',50);
  await fill(t,'Valor de una hora de su tiempo (opcional)',20);
  await metric(t,'Diferencia anual ajustada por tiempo',esAmount(-1200,'MXN'));
  await metric(t,eq,esAmount(40200,'MXN'));
  await fill(t,'Sueldo anual de la oferta',1000000000000);
  await metric(t,delta,esAmount(1000000000000-40000+1800,'MXN'));
  await mobileCheck(page,t);
  await t.getByRole('button',{name:'Restablecer',exact:true}).click();
  await expect(t.getByRole('heading',{name:'Ingrese sus cifras para ver la estimación.'})).toBeVisible();
  await expect(t.getByRole('combobox',{name:'Moneda de todas las cifras'})).toHaveValue('USD');
  await expect(t.getByRole('spinbutton',{name:'Sueldo anual actual'})).toHaveValue('60000');
  await t.getByRole('button',{name:'Calcular ejemplo'}).click();
  await metric(t,eq,esAmount(64400));
  await capturePopulated(page,t,slug);
  await clipboardRoundTrip(page,t,'Copiar resumen','#resumen-cambio-trabajo','Resumen copiado.','No se pudo copiar. Seleccione el texto y cópielo manualmente.');
  const origin = 'https://www.northwardmeridian.com';
  const english = '/guides/how-much-raise-changing-jobs-worth-it';
  const spanish = `/es/guides/${slug}`;
  await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href',origin+english);
  await expect(page.locator('link[rel=alternate][hreflang=es]')).toHaveAttribute('href',origin+spanish);
  await expect(page.locator('main').locator('..')).toHaveAttribute('lang','es');
  await page.goto(english);
  await expect(page.locator('link[rel=alternate][hreflang=es]')).toHaveAttribute('href',origin+spanish);
  await expect(page.locator('link[rel=alternate][hreflang=en]')).toHaveAttribute('href',origin+english);
  expect(errors).toEqual([]);
});
