import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const field = (t, role, label, index) => {
  const loc = t.getByRole(role, { name: new RegExp('^' + esc(label), 'i') });
  return index === undefined ? loc : loc.nth(index);
};
const n = (label, value, index) => ['fill', label, value, index];
const s = (label, value) => ['select', label, value];
const c = label => ['check', label];
const text = value => ['text', value];
const metric = (label, value) => ['metric', label, value];
const m = (value, digits=0, locale='en-US') => new Intl.NumberFormat(locale,{style:'currency',currency:'USD',minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);

// Explicit scenario oracles: expected values derived from simple arithmetic or the
// stated decision conditions, never imported from production functions.
const cases = [
 ['usps-available-for-pickup-no-notice', [s('What does USPS tracking say?', 'access'), text(/A No Access status is not the same as Available for Pickup/), s('What does USPS tracking say?', 'pickup'), s('Who will collect the package?', 'other'), text(/confirm the required written authorization and identification/)]],
 ['usps-delivered-to-parcel-locker-no-key', [s('What is missing or not working?', 'key'), text(/do not force the lock/), s('Has more than one postal business day passed', 'more'), text(/USPS advises submitting a service request/)]],
 ['which-google-takeout-files-can-i-delete', [s('What kind of file is it?', 'json'), text('Preserve this metadata sidecar'), s('What kind of file is it?', 'edited'), text('Preserve the edited version and original')]],
 ['why-do-my-photos-show-todays-date', [s('Which date looks incorrect?', 'modified'), text("You may be seeing the file's download or copy date"), s('Have you checked the embedded capture date?', 'correct'), text('The original capture date appears to be preserved')]],
 ['portable-power-station-shuts-off-with-battery-left', [s('What warning appeared?', 'overload'), text('Investigate an overload or startup-surge condition'), s('What warning appeared?', 'fault'), text('Stop use and follow the fault guidance for your model')]],
 ['ethernet-stuck-at-100-mbps', [s('What connection speed does your computer show', '1000'), text('Your Ethernet link already negotiated at 1 Gbps or higher'), s('What connection speed does your computer show', '100'), s('Do both endpoint Ethernet ports support', 'fast'), text('A 100 Mbps-rated port limits this path')]],
 ['why-is-my-external-ssd-so-slow', [s('Computer port data rating','0.48'), text('A documented interface limit is below the advertised speed'), text(/raw signaling ceiling is 60 MB\/s/), ['capture'], n('Observed speed (MB/s)','0'), text('Enter valid positive speeds')]],
 ['usb-c-monitor-not-working', [s('Does the source USB-C port explicitly support','no'), text('Native USB-C video output is not supported'), s('Monitor input being used','hdmi'), text('Selected monitor input does not match the connection')]],
 ['keep-downsize-or-empty-storage-unit', [n('Compare the next (months)','12'), metric('Keep',m(12*(180+15))), metric('Downsize',m(250+12*(85+10))), metric('Empty',m(350+1500-600)), ['capture'], n('Compare the next (months)','0'), text(/Enter nonnegative finite costs/)]],
 ['what-happens-to-files-when-you-cancel-cloud-storage', [s('Storage provider','google'), n('Storage currently used (GB)','20'), text('5 GB over the new allowance'), n('Storage currently used (GB)','15'), text('Within the entered allowance'), ['capture'], n('Storage currently used (GB)','-1'), text('Enter valid nonnegative storage amounts.')]],
 ['can-i-use-ai-for-my-college-assignment', [s('What does the assignment policy say?', 'prohibited'), text('Do not use AI under the stated prohibition'), s('What does the assignment policy say?', 'allowed'), text('Potentially permitted within the stated policy')]],
 ['can-this-op-amp-work-with-my-supply-voltage', [n('Positive rail V+ (V)','6'), text("Supply voltage is outside this device's listed operating range"), ['capture'], n('Positive rail V+ (V)','0'), text(/Check your entries: all fields must contain finite numbers/)]],
 ['premium-credit-card-annual-fee', [n('Premium card annual fee','500'), n('Alternative card annual fee','100'), metric('Annual fee difference',m(400,2)), metric('Usable statement credits',m(200*.75+120*.75,2)), metric('Incremental rewards',m(30000*.01,2)), metric('Estimated net annual value',m(240+300+300-400,2))]],
 ['repair-or-replace-water-heater', [s('Primary problem','confirmed-tank-leak'), text('Lean strongly toward replacement'), c('There may be a gas, combustion'), text('Arrange immediate professional evaluation')]],
 ['is-service-line-coverage-worth-it', [s('Do you already have service-line coverage?', 'yes'), text('Review your existing coverage first')]],
 ['should-i-buy-a-timeshare-resale', [n('Expected ownership period','10'), n('Expected nights used each year','5'), n('Comparable hotel / rental cost','200'), n('Financing APR','0'), n('Expected annual maintenance increase','0'), metric('Developer',m(30000+10*1500)), metric('Resale',m(5000+800+10*1500)), metric('Hotel comparison',m(10*5*200))]],
 ['replace-roof-before-selling-house', [s('Current roof condition','major'), c('There is an active leak'), text('Replacement deserves serious consideration.'), n('Replacement quote','15000'), n('Repair quote','3000'), metric('Difference',m(12000))]],
 ['septic-inspection-before-selling-house', [c('Sewage has backed up into the home'), text('Have the possible septic problem evaluated.')]],
 ['replace-galvanized-plumbing-before-selling-house', [s('How much galvanized supply plumbing remains?', 'substantial'), s('Water flow at multiple fixtures','poor'), c('The plumbing has had repeated leaks'), text('A full repipe deserves serious consideration.'), n('Full repipe quote','10000'), n('Localized repair quote','1000'), metric('Difference',m(9000))]],
 ['remove-underground-oil-tank-before-selling-house', [c('There is evidence suggesting the tank may have leaked'), text('Address the possible environmental issue first.')]],
 ['zero-percent-financing-vs-cash', [n('Cash price','1200'), n('Financed purchase price','1200'), n('Financing fees','0'), n('Down payment','0'), n('Promotional period','12'), n('Annual return on retained cash','0'), metric('Cash economic cost',m(1200,2)), metric('Financing economic cost',m(1200,2)), metric('Monthly payment',m(100,2))]],
 ['is-gap-insurance-worth-it', [n('Current loan payoff','20000'), n('Estimated vehicle value today','18000'), metric('Loan-value gap today',m(2000)), n('Estimated vehicle value today','20000'), metric('Loan-value gap today',m(0))]],
 ['should-i-buy-a-nas-or-use-cloud-storage', [n('Cloud storage cost','0'), n('Comparison period','2'), n('Average NAS power draw','0'), metric('2-year cloud cost',m(0)), metric('2-year NAS cost',m(300+2*150+2*25)), metric('NAS + off-site backup',m(650+2*12*7)), metric('NAS-only break-even','No break-even')]],
 ['do-i-need-cloud-backup-if-i-use-onedrive-icloud-google-drive', [['all-no'], text('Your current setup has meaningful backup gaps'), ['all-yes'], text('You have multiple meaningful recovery protections')]],
 ['is-an-extended-warranty-worth-it', [n('Estimated chance of a covered failure','0'), metric('Expected claim benefit',m(0)), metric('Expected net value',m(-150))]],
 ['home-inspection-before-selling-house', [s('Known unresolved problems','minor'), s('Where is most of your uncertainty?', 'targeted'), text('A targeted evaluation may fit your situation better')]],
 ['is-travel-insurance-worth-it', [n('Total prepaid trip cost','4000'), n('Amount you could recover without insurance','1000'), n('Existing trip cancellation/interruption coverage','500'), metric('Remaining trip-cost exposure',m(2500))]],
 ['is-gigabit-internet-worth-it', [n('Monthly price','50',0), n('Monthly price','70',1), metric('Monthly upgrade cost difference',m(20)), metric('Annual upgrade cost difference',m(240))]],
 ['que-pasa-si-debo-mas-de-lo-que-vale-mi-carro', [n('Saldo para liquidar el préstamo','25000'), n('Valor de canje','20000'), n('Precio negociado','30000'), n('Pago inicial','3000'), metric('Monto financiado con el canje',m(32000))]],
 ['tengo-que-comprar-extras-concesionario', [n('Precio total de los extras','1200'), n('APR','0'), n('Plazo','12'), metric('Monto adicional financiado',m(1200,0,'es-US')), metric('Costo adicional por mes',m(100,2,'es-US'))]],
 ['vale-la-pena-comprar-gap-para-mi-carro', [n('Precio de GAP','600'), n('APR del préstamo','0'), n('Plazo restante','12'), metric('Pago mensual atribuible a GAP',m(50,2)), metric('Total pagado por GAP',m(600))]],
];

for (const [slug, steps] of cases) test(`functional ${slug}`, async ({page}) => {
  const g = guides.find(g => g.published && g.slug === slug && g.tool);
  expect(g, slug).toBeTruthy();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(g.href);
  const t = page.locator(`[id="${g.tool.anchor}"]`);
  const snapshot = () => t.locator('input:not([type=file]):not([readonly]),select,textarea:not([readonly]),button[aria-pressed]').evaluateAll(els => els.map(el => ({
    tag: el.tagName, type: el.getAttribute('type'),
    value: el.tagName === 'BUTTON' ? el.getAttribute('aria-pressed') : el.value,
    checked: ['checkbox','radio'].includes(el.type) ? el.checked : null,
  })));
  const defaults = await snapshot();
  expect(defaults.length).toBeGreaterThan(0);
  let captured = false;
  for (const [action, label, value, index] of steps) {
    if (action === 'capture') {
      await capturePopulated(page,t,slug);
      captured = true;
    } else if (action === 'text') {
      await expect(t.getByText(label, {exact: typeof label === 'string'}).and(t.locator('h1,h2,h3,h4,p,li,span,strong,div[role=alert]'))).toBeVisible();
    } else if (action === 'metric') {
      const card = t.locator('p').filter({hasText: new RegExp('^' + esc(label) + '$')}).locator('..');
      await expect(card.locator('p').nth(1)).toHaveText(value);
    } else if (action === 'all-no' || action === 'all-yes') {
      const name = action === 'all-no' ? 'No' : 'Yes';
      const buttons = t.getByRole('button',{name,exact:true});
      await expect(buttons).toHaveCount(6);
      for (const b of await buttons.all()) { await b.click(); await expect(b).toHaveAttribute('aria-pressed','true'); }
    } else {
      const role = {fill:'spinbutton',select:'combobox',check:'checkbox'}[action];
      const f = field(t,role,label,index);
      if (action === 'fill') { await f.fill(value); await f.press('Tab'); }
      else if (action === 'select') await f.selectOption(value);
      else await f.check();
    }
  }
  if (!captured) await capturePopulated(page,t,slug);
  await page.reload();
  await expect.poll(snapshot).toEqual(defaults);
  expect(errors).toEqual([]);
});
