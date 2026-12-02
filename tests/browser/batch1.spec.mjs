import { test, expect } from '@playwright/test';
import { capturePopulated } from '../support/populated.mjs';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
const file = (name, buffer) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(buffer) });
const digest = b => createHash('sha256').update(b).digest('hex');
function monitor(page) {
  const outbound = [];
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:3100/') && !r.url().startsWith('blob:') && !r.url().startsWith('data:')) outbound.push(r.url()); });
  return outbound;
}
test('functional verify-sha256-checksum', async ({ page }) => {
  await page.goto('/guides/verify-sha256-checksum');
  const t = page.locator('#checksum-checker'); const outbound = monitor(page);
  const bytes = Buffer.alloc(9 * 1024 * 1024, 42);
  await t.getByLabel('Choose file to hash').setInputFiles(file('nm-private-checksum.bin', bytes));
  await t.getByLabel('Expected SHA-256 (optional)').fill(digest(bytes));
  await t.getByRole('button', { name: 'Calculate SHA-256' }).click();
  await expect(t.getByText('Matches the supplied SHA-256', { exact: true })).toBeVisible();
  await expect(
    t.locator("p").filter({ hasText: digest(bytes) })
  ).toHaveText(digest(bytes)); await t.getByLabel('Expected SHA-256 (optional)').fill('0'.repeat(64));
  await expect(t.getByText('Checksum does not match', { exact: true })).toBeVisible();
  await capturePopulated(page,t,'verify-sha256-checksum');
  await t.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(t.getByText('No file selected.', { exact: true })).toBeVisible();
  expect(outbound).toEqual([]);
});
test('functional find-duplicate-files-different-names', async ({ page }) => {
  await page.goto('/guides/find-duplicate-files-different-names'); const t = page.locator('#duplicate-finder'); const outbound = monitor(page);
  await t.getByLabel('Choose files', { exact: true }).setInputFiles([file('nm-private-a.txt', 'abc'), file('nm-private-b.txt', 'abc'), file('different.txt', 'xyz')]);
  await t.getByRole('button', { name: 'Find duplicates' }).click();
  await expect(t.getByText(/1 matching groups found/)).toBeVisible();
  const pending = page.waitForEvent('download'); await t.getByRole('button', { name: /Download detailed report/ }).click(); const download = await pending;
  expect(await readFile(await download.path(), 'utf8')).toContain('nm-private-a.txt');
  await capturePopulated(page,t,'find-duplicate-files-different-names');
  await t.getByRole('button', { name: 'Reset', exact: true }).click(); await expect(t.getByText(/No files selected/)).toBeVisible(); expect(outbound).toEqual([]);
});
test('functional usps-delivered-to-agent-no-package', async ({ page }) => {
  await page.goto('/guides/usps-delivered-to-agent-no-package'); const t = page.locator('#agent-delivery-checker');
  await t.getByLabel('Where was it addressed?').selectOption('managed'); await t.getByLabel('Has the expected receiving party confirmed receipt?').selectOption('no'); await t.getByLabel('Time since delivered scan').selectOption('past');
  await expect(t.getByText(/Ask the mailroom/)).toBeVisible(); await expect(t.getByText(/submit a service request/)).toBeVisible();
  await capturePopulated(page,t,'usps-delivered-to-agent-no-package');
  await t.getByRole('button', { name: 'Reset' }).click(); await expect(t.getByLabel('Where was it addressed?')).toHaveValue('unknown');
});
test('functional higher-wattage-usb-c-laptop-charger', async ({ page }) => {
  await page.goto('/guides/higher-wattage-usb-c-laptop-charger'); const t = page.locator('#charger-compatibility-checker');
  for (const select of await t.locator('select').all()) await select.selectOption('yes');
  await t.getByLabel(/Recommended laptop adapter/).fill('45'); await t.getByLabel(/Available charger-port rating/).fill('65'); await t.getByLabel(/Documented cable rating/).fill('60');
  await expect(t.getByText('Ratings meet the entered requirements')).toBeVisible();
  await capturePopulated(page,t,'higher-wattage-usb-c-laptop-charger'); await t.getByLabel(/Recommended laptop adapter/).fill('65'); await expect(t.getByText('Rated wattage is below the laptop recommendation')).toBeVisible();
  await t.getByRole('button', { name: 'Reset' }).click(); await expect(t.getByText('Verify the missing specifications first')).toBeVisible();
});
test('functional compare-commute-costs', async ({ page }) => {
  await page.goto('/guides/compare-commute-costs'); const t = page.locator('#commute-cost-calculator');
  await expect(t.getByText(/Annual difference: \$1,560 more/)).toBeVisible(); await expect(t.getByText(/\$2,080 more per year/)).toBeVisible();
  const days = t.getByRole('group', { name: 'Proposed commute' }).getByLabel('Actual commute days per year'); await days.fill('0'); await expect(t.getByRole('row', { name: /Total annual cost/ }).getByRole('cell').last()).toHaveText('$0');
  await capturePopulated(page,t,'compare-commute-costs');
  await days.fill(''); await expect(t.getByText('Complete the valid numeric inputs to see a comparison.')).toBeVisible(); await t.getByRole('button', { name: 'Reset example' }).click(); await expect(days).toHaveValue('240');
});
